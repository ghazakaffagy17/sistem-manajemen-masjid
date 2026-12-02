import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mapZakatRecord, zakatApi } from '@/lib/api/zakat-api';
import type { CreateZakatPayload } from '@/lib/types/zakat';

const getMock = vi.fn();
const postMock = vi.fn();
const putMock = vi.fn();
const deleteMock = vi.fn();

vi.mock('@/services/api/axiosClient', () => ({
  axiosClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    put: (...args: unknown[]) => putMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

describe('zakatApi & mapZakatRecord', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes raw zakat API records safely with numeric parsing', () => {
    const mapped = mapZakatRecord({
      id: 'zk-1',
      mosque_id: 'm-1',
      record_kind: 'COLLECTION',
      zakat_type: 'FITRAH',
      period_label: 'Ramadhan 1447 H',
      person_name: 'Bapak Ahmad',
      family_members: '4',
      payment_method: 'BERAS',
      amount_idr: '0',
      rice_kg: '10.00',
      officer_name: 'Ustadz Amil',
      distribution_status: 'DITERIMA',
      transaction_date: '2026-11-29',
    });

    expect(mapped.family_members).toBe(4);
    expect(mapped.amount_idr).toBe(0);
    expect(mapped.rice_kg).toBe(10);
    expect(mapped.zakat_type).toBe('FITRAH');
    expect(mapped.payment_method).toBe('BERAS');
  });

  it('calls GET /mosques/:mosqueId/zakat and maps items + periods', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        data: {
          items: [
            {
              id: 'zk-2',
              mosque_id: 'm-1',
              record_kind: 'DISTRIBUTION',
              zakat_type: 'MAL',
              person_name: 'Ibu Fatimah',
              asnaf_category: 'FAKIR',
              amount_idr: '500000',
              rice_kg: '5',
              period_label: 'Ramadhan 1447 H',
            },
          ],
          periods: ['Ramadhan 1447 H'],
        },
      },
    });

    const result = await zakatApi.list('m-1', 'Ramadhan 1447 H');
    expect(getMock).toHaveBeenCalledWith('/mosques/m-1/zakat', {
      params: { period_label: 'Ramadhan 1447 H' },
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].asnaf_category).toBe('FAKIR');
    expect(result.periods).toEqual(['Ramadhan 1447 H']);
  });

  it('calls POST, PUT, and DELETE endpoints cleanly', async () => {
    const payload: CreateZakatPayload = {
      record_kind: 'COLLECTION',
      zakat_type: 'MAL',
      period_label: 'Ramadhan 1447 H',
      person_name: 'H. Yusuf',
      family_members: 1,
      payment_method: 'UANG',
      amount_idr: 2500000,
      rice_kg: 0,
      gross_asset_idr: 100000000,
      mal_subtype: 'Penghasilan / Profesi',
      officer_name: 'Amil',
      transaction_date: '2026-11-29',
    };

    postMock.mockResolvedValueOnce({ data: { data: { id: 'zk-3', ...payload } } });
    const created = await zakatApi.create('m-1', payload);
    expect(postMock).toHaveBeenCalledWith('/mosques/m-1/zakat', payload);
    expect(created.amount_idr).toBe(2500000);

    putMock.mockResolvedValueOnce({ data: { data: { id: 'zk-3', ...payload, amount_idr: 3000000 } } });
    const updated = await zakatApi.update('m-1', 'zk-3', { ...payload, amount_idr: 3000000 });
    expect(putMock).toHaveBeenCalledWith('/mosques/m-1/zakat/zk-3', { ...payload, amount_idr: 3000000 });
    expect(updated.amount_idr).toBe(3000000);

    deleteMock.mockResolvedValueOnce({ data: { success: true } });
    await zakatApi.remove('m-1', 'zk-3');
    expect(deleteMock).toHaveBeenCalledWith('/mosques/m-1/zakat/zk-3');
  });
});

