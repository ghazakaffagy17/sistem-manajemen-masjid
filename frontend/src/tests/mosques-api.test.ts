import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AxiosResponse } from 'axios';
import { axiosClient } from '@/services/api/axiosClient';
import {
  mapMosque,
  mapMosqueModuleConfig,
  mosquesApi,
  mosqueService,
} from '@/lib/api/mosques-api';

function makeAxiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as AxiosResponse['config'],
  };
}

describe('mosques-api mappers & HTTP calls', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exports mosqueService as alias of mosquesApi', () => {
    expect(mosqueService).toBe(mosquesApi);
  });

  it('maps raw mosque record with coercions and defaults', () => {
    const mapped = mapMosque({
      id: 101,
      name: 'Masjid Al-Falah',
      address: 'Jl. Raya Darmo No. 137A',
      city: 'Surabaya',
      province: 'Jawa Timur',
      qris_image: 'https://cdn.example.com/qris.png',
      is_active: 1,
      is_verified: 'true',
      follower_count: '42',
      is_following: 0,
      created_at: '2026-01-01T00:00:00.000Z',
    });

    expect(mapped).toMatchObject({
      id: '101',
      name: 'Masjid Al-Falah',
      type: 'Masjid Umum',
      bank_name: 'Bank Syariah Indonesia (BSI)',
      qris_image: 'https://cdn.example.com/qris.png',
      zakat_qris_image: null,
      is_active: true,
      is_verified: true,
      follower_count: 42,
      is_following: false,
      created_at: '2026-01-01T00:00:00.000Z',
    });
  });

  it('maps raw mosque with missing optional fields safely', () => {
    const mapped = mapMosque({});
    expect(mapped.id).toBe('');
    expect(mapped.qris_image).toBeNull();
    expect(mapped.is_active).toBe(true);
    expect(mapped.is_following).toBeUndefined();
    expect(mapped.follower_count).toBe(0);
  });

  it('maps mosque module config with fallback mosqueId and id', () => {
    const config = mapMosqueModuleConfig(
      {
        id: 'mod-1',
        code: 'FINANCE',
        name: 'Keuangan',
        is_system_core: '1',
        is_enabled: 0,
      },
      'mosque-9',
    );

    expect(config).toMatchObject({
      mosque_id: 'mosque-9',
      module_id: 'mod-1',
      code: 'FINANCE',
      name: 'Keuangan',
      category: 'Core Operasional',
      is_system_core: true,
      is_enabled: false,
      updated_by: 'Admin',
    });
  });

  it('calls GET /mosques on list() and maps response data', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'OK',
        data: [
          {
            id: 'm-1',
            name: 'Masjid Raya',
            city: 'Bandung',
            province: 'Jawa Barat',
            is_active: true,
          },
        ],
      }),
    );

    const result = await mosquesApi.list({ city: 'Bandung' });

    expect(getSpy).toHaveBeenCalledWith('/mosques', { params: { city: 'Bandung' } });
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe('Masjid Raya');
  });

  it('calls GET /mosques/:id, POST /mosques, PUT /mosques/:id, DELETE /mosques/:id', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'OK',
        data: { id: 'm-2', name: 'Masjid Agung' },
      }),
    );
    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'Created',
        data: { id: 'm-3', name: 'Masjid Baru' },
      }),
    );
    const putSpy = vi.spyOn(axiosClient, 'put').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'Updated',
        data: { id: 'm-3', name: 'Masjid Baru Update' },
      }),
    );
    const deleteSpy = vi
      .spyOn(axiosClient, 'delete')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }));

    const fetched = await mosquesApi.getById('m-2');
    const created = await mosquesApi.create({ name: 'Masjid Baru' });
    const updated = await mosquesApi.update('m-3', { name: 'Masjid Baru Update' });
    await mosquesApi.remove('m-3');

    expect(getSpy).toHaveBeenCalledWith('/mosques/m-2');
    expect(fetched.name).toBe('Masjid Agung');
    expect(postSpy).toHaveBeenCalledWith('/mosques', { name: 'Masjid Baru' });
    expect(created.id).toBe('m-3');
    expect(putSpy).toHaveBeenCalledWith('/mosques/m-3', { name: 'Masjid Baru Update' });
    expect(updated.name).toBe('Masjid Baru Update');
    expect(deleteSpy).toHaveBeenCalledWith('/mosques/m-3');
  });

  it('handles modules and registration request endpoints', async () => {
    const getSpy = vi
      .spyOn(axiosClient, 'get')
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: [{ module_id: 'mod-a', name: 'Kegiatan', is_enabled: true }],
        }),
      )
      .mockResolvedValueOnce(
        makeAxiosResponse({
          success: true,
          message: 'OK',
          data: [{ id: 'req-1', mosque_name: 'Masjid Al-Ikhlas', status: 'PENDING' }],
        }),
      );
    const putSpy = vi
      .spyOn(axiosClient, 'put')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }));
    const postSpy = vi
      .spyOn(axiosClient, 'post')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true, message: 'Approved' }))
      .mockResolvedValueOnce(makeAxiosResponse({ success: true, message: 'Rejected' }));

    const modules = await mosquesApi.getModules('m-1');
    await mosquesApi.toggleModule('m-1', 'mod-a', false);
    const requests = await mosquesApi.getRegistrationRequests();
    const approveRes = await mosquesApi.approveRegistrationRequest('req-1');
    const rejectRes = await mosquesApi.rejectRegistrationRequest('req-1', 'Data tidak lengkap');

    expect(getSpy).toHaveBeenNthCalledWith(1, '/mosques/m-1/modules');
    expect(modules[0]?.mosque_id).toBe('m-1');
    expect(putSpy).toHaveBeenCalledWith('/mosques/m-1/modules/mod-a', { is_enabled: false });
    expect(getSpy).toHaveBeenNthCalledWith(2, '/mosques/registration-requests');
    expect(requests).toHaveLength(1);
    expect(postSpy).toHaveBeenNthCalledWith(
      1,
      '/mosques/registration-requests/req-1/approve',
    );
    expect(approveRes).toEqual({ success: true, message: 'Approved' });
    expect(postSpy).toHaveBeenNthCalledWith(
      2,
      '/mosques/registration-requests/req-1/reject',
      { reason: 'Data tidak lengkap' },
    );
    expect(rejectRes).toEqual({ success: true, message: 'Rejected' });
  });
});

