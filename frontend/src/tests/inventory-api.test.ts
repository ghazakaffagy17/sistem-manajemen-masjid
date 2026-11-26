import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  inventoryApi,
  inventoryService,
  mapInventoryItem,
  mapInventoryReport,
} from '@/lib/api/inventory-api';
import type { SaveInventoryReportPayload } from '@/lib/types/inventory';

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

describe('inventoryApi & mappers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports inventoryService alias pointing to inventoryApi', () => {
    expect(inventoryService).toBe(inventoryApi);
  });

  it('maps inventory item with normalized condition status and defaults', () => {
    const item = mapInventoryItem({
      id: 'it-1',
      report_id: 'rep-1',
      item_name: 'Kipas Angin Dinding',
      quantity: '4 unit',
      condition_status: 'rusak_ringan',
      notes: 'Perlu pelumasan',
      sort_order: '2',
    });

    expect(item).toEqual({
      id: 'it-1',
      report_id: 'rep-1',
      item_name: 'Kipas Angin Dinding',
      quantity: '4 unit',
      condition_status: 'rusak_ringan',
      notes: 'Perlu pelumasan',
      sort_order: 2,
    });

    const fallback = mapInventoryItem({ condition_status: 'unknown_value' });
    expect(fallback.condition_status).toBe('baik');
    expect(fallback.quantity).toBe('1');
    expect(fallback.notes).toBeNull();
  });

  it('maps inventory report including nested items and normalized status', () => {
    const report = mapInventoryReport({
      id: 'rep-1',
      mosque_id: 'm-1',
      location: 'Masjid lantai 1',
      inspection_date: '2026-11-24',
      status: 'draft',
      inspector_name: 'Divisi Sarpras',
      total_quantity: '15',
      count_baik: '2',
      count_rusak_ringan: '1',
      count_rusak_berat: '0',
      items: [
        { id: 'i-1', item_name: 'Mimbar', quantity: '1', condition_status: 'baik' },
        { id: 'i-2', item_name: 'Karpet', quantity: '14 shof', condition_status: 'rusak_ringan' },
      ],
    });

    expect(report.status).toBe('DRAFT');
    expect(report.item_count).toBe(2);
    expect(report.total_quantity).toBe(15);
    expect(report.items).toHaveLength(2);
    expect(report.items?.[1]?.condition_status).toBe('rusak_ringan');
  });

  it('lists inventory reports with optional filter params', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [
          {
            id: 'rep-1',
            mosque_id: 'm-1',
            location: 'Ruang audio & sound',
            inspection_date: '2026-11-24',
            status: 'FINAL',
            items: [],
          },
        ],
      },
    });

    const list = await inventoryApi.list('m-1', { status: 'FINAL' });
    expect(getMock).toHaveBeenCalledWith('/mosques/m-1/inventory', {
      params: { status: 'FINAL' },
    });
    expect(list).toHaveLength(1);
    expect(list[0]?.location).toBe('Ruang audio & sound');
  });

  it('returns fallback summary when API data is missing', async () => {
    getMock.mockResolvedValueOnce({ data: { success: true, message: 'ok', data: undefined } });

    const summary = await inventoryApi.getSummary('m-1');
    expect(getMock).toHaveBeenCalledWith('/mosques/m-1/inventory/summary');
    expect(summary).toEqual({
      total_items: 0,
      total_recorded_rows: 0,
      total_quantity: 0,
      count_baik: 0,
      count_rusak_ringan: 0,
      count_rusak_berat: 0,
      locations: [],
    });
  });

  it('fetches detail, creates, updates, and removes inventory reports', async () => {
    const payload: SaveInventoryReportPayload = {
      location: 'Kantor takmir',
      inspection_date: '2026-11-24',
      status: 'FINAL',
      inspector_name: 'Ahmad',
      notes: 'Cek rutin',
      items: [{ item_name: 'Meja Rapat', quantity: '2', condition_status: 'baik', sort_order: 1 }],
    };

    getMock.mockResolvedValueOnce({
      data: { success: true, data: { id: 'rep-9', mosque_id: 'm-1', ...payload } },
    });
    const detail = await inventoryApi.getDetail('m-1', 'rep-9');
    expect(getMock).toHaveBeenCalledWith('/mosques/m-1/inventory/rep-9');
    expect(detail.id).toBe('rep-9');

    postMock.mockResolvedValueOnce({
      data: { success: true, data: { id: 'rep-10', mosque_id: 'm-1', ...payload } },
    });
    const created = await inventoryApi.create('m-1', payload);
    expect(postMock).toHaveBeenCalledWith('/mosques/m-1/inventory', payload);
    expect(created.id).toBe('rep-10');

    putMock.mockResolvedValueOnce({
      data: { success: true, data: { id: 'rep-10', mosque_id: 'm-1', ...payload, status: 'DRAFT' } },
    });
    const updated = await inventoryApi.update('m-1', 'rep-10', { status: 'DRAFT' });
    expect(putMock).toHaveBeenCalledWith('/mosques/m-1/inventory/rep-10', { status: 'DRAFT' });
    expect(updated.status).toBe('DRAFT');

    deleteMock.mockResolvedValueOnce({ data: { success: true } });
    await inventoryApi.remove('m-1', 'rep-10');
    expect(deleteMock).toHaveBeenCalledWith('/mosques/m-1/inventory/rep-10');
  });
});
