import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AxiosResponse } from 'axios';
import { axiosClient } from '@/services/api/axiosClient';
import {
  mapLoginHistory,
  usersApi,
  userService,
  type CreateUserPayload,
} from '@/lib/api/users-api';

function makeAxiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as AxiosResponse['config'],
  };
}

describe('users-api mappers & HTTP calls', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exports userService as alias of usersApi', () => {
    expect(userService).toBe(usersApi);
  });

  it('maps login history items including fallback field aliases', () => {
    const mapped = mapLoginHistory({
      id: 44,
      user_id: 'u-1',
      user_name: 'Ahmad Takmir',
      user_email: 'takmir@masjid.id',
      role: 'ADMIN_MASJID',
      ip_address: '127.0.0.1',
      user_agent: 'Chrome',
      success: 0,
      login_at: '2026-03-10T10:00:00.000Z',
    });

    expect(mapped).toEqual({
      id: 44,
      user_id: 'u-1',
      name: 'Ahmad Takmir',
      email: 'takmir@masjid.id',
      role: 'ADMIN_MASJID',
      ip_address: '127.0.0.1',
      user_agent: 'Chrome',
      success: false,
      created_at: '2026-03-10T10:00:00.000Z',
    });
  });

  it('handles missing id and invalid role in mapLoginHistory', () => {
    const mapped = mapLoginHistory({
      user_id: 'u-9',
      role: 'UNKNOWN_ROLE',
      created_at: '2026-03-11T00:00:00.000Z',
    });

    expect(mapped.id).toBe('u-9-2026-03-11T00:00:00.000Z');
    expect(mapped.role).toBeUndefined();
    expect(mapped.name).toBe('-');
    expect(mapped.email).toBe('-');
    expect(mapped.success).toBe(true);
  });

  it('calls user CRUD endpoints with normalized results', async () => {
    const getSpy = vi
      .spyOn(axiosClient, 'get')
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: [{ id: 'u-1', name: 'Super Admin', email: 'admin@imaruna.id', role: 'ADMIN_PLATFORM' }],
        }),
      )
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: { id: 'u-1', name: 'Super Admin', email: 'admin@imaruna.id', role: 'ADMIN_PLATFORM' },
        }),
      );

    const createPayload: CreateUserPayload = {
      name: 'Takmir Baru',
      email: 'baru@masjid.id',
      password: 'secret123',
      role: 'ADMIN_MASJID',
      mosque_id: 'm-1',
      phone: '08123456789',
      is_active: true,
    };

    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'Created',
        data: { id: 'u-2', ...createPayload },
      }),
    );

    const putSpy = vi.spyOn(axiosClient, 'put').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'Updated',
        data: { id: 'u-2', ...createPayload, name: 'Takmir Updated' },
      }),
    );

    const deleteSpy = vi
      .spyOn(axiosClient, 'delete')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }));

    const listed = await usersApi.list({ role: 'ADMIN_PLATFORM' });
    const single = await usersApi.getById('u-1');
    const created = await usersApi.create(createPayload);
    const updated = await usersApi.update('u-2', { name: 'Takmir Updated' });
    await usersApi.remove('u-2');

    expect(getSpy).toHaveBeenNthCalledWith(1, '/users', { params: { role: 'ADMIN_PLATFORM' } });
    expect(listed[0]?.role).toBe('ADMIN_PLATFORM');
    expect(getSpy).toHaveBeenNthCalledWith(2, '/users/u-1');
    expect(single.id).toBe('u-1');
    expect(postSpy).toHaveBeenCalledWith('/users', createPayload);
    expect(created.id).toBe('u-2');
    expect(putSpy).toHaveBeenCalledWith('/users/u-2', { name: 'Takmir Updated' });
    expect(updated.name).toBe('Takmir Updated');
    expect(deleteSpy).toHaveBeenCalledWith('/users/u-2');
  });

  it('calls login history and access request endpoints', async () => {
    const getSpy = vi
      .spyOn(axiosClient, 'get')
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: [{ id: 1, name: 'User A', email: 'a@test.id', success: true }],
        }),
      )
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: [{ id: 'ar-1', applicant_name: 'Fulan', status: 'PENDING' }],
        }),
      );
    const postSpy = vi
      .spyOn(axiosClient, 'post')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }))
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }));

    const history = await usersApi.getLoginHistory(25);
    const requests = await usersApi.getAccessRequests();
    await usersApi.approveAccessRequest('ar-1');
    await usersApi.rejectAccessRequest('ar-1', 'Tidak terverifikasi');

    expect(getSpy).toHaveBeenNthCalledWith(1, '/users/login-history', { params: { limit: 25 } });
    expect(history).toHaveLength(1);
    expect(getSpy).toHaveBeenNthCalledWith(2, '/users/access-requests');
    expect(requests).toHaveLength(1);
    expect(postSpy).toHaveBeenNthCalledWith(1, '/users/access-requests/ar-1/approve');
    expect(postSpy).toHaveBeenNthCalledWith(2, '/users/access-requests/ar-1/reject', {
      reason: 'Tidak terverifikasi',
    });
  });
});

