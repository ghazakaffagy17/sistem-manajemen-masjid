import { describe, expect, it } from 'vitest';
import {
  buildCombinedInventoryPdfFilename,
  buildInventoryPdfFilename,
  buildLocationOptions,
  COMMON_INVENTORY_LOCATIONS,
  filterInventoryDetailItems,
  filterInventoryReports,
  getConditionLabel,
  getConditionTone,
  getReportStatusLabel,
  isPredefinedInventoryLocation,
  paginateInventoryReports,
} from '@/app/masjid/inventory/_components/formatters';
import {
  CUSTOM_INVENTORY_LOCATION_VALUE,
  inventoryFormSchema,
  toSaveInventoryPayload,
} from '@/lib/schemas/inventory.schema';
import type { InventoryReport } from '@/lib/types/inventory';

const sampleReports: InventoryReport[] = [
  {
    id: 'inv-1',
    mosque_id: 'm-1',
    location: 'Masjid lantai 1',
    inspection_date: '2026-11-20',
    status: 'FINAL',
    inspector_name: 'Ustadz Fajar',
    notes: 'Pemeriksaan menjelang Ramadhan',
    created_at: '2026-11-20T08:00:00Z',
    updated_at: '2026-11-20T08:00:00Z',
    item_count: 2,
    total_quantity: 12,
    count_baik: 1,
    count_rusak_ringan: 1,
    count_rusak_berat: 0,
    items: [
      { id: '1', item_name: 'Mimbar Khotib', quantity: '1', condition_status: 'baik' },
      { id: '2', item_name: 'Kipas Angin', quantity: '11', condition_status: 'rusak_ringan' },
    ],
  },
  {
    id: 'inv-2',
    mosque_id: 'm-1',
    location: 'Ruang Marbot Barat',
    inspection_date: '2026-11-22',
    status: 'DRAFT',
    inspector_name: 'Pak Budi',
    notes: 'Perlu ganti kabel',
    created_at: '2026-11-22T09:00:00Z',
    updated_at: '2026-11-22T09:00:00Z',
    item_count: 1,
    total_quantity: 2,
    count_baik: 0,
    count_rusak_ringan: 0,
    count_rusak_berat: 1,
    items: [
      { id: '3', item_name: 'Amplifier Utama', quantity: '2', condition_status: 'rusak_berat' },
    ],
  },
];

describe('inventory formatters pure logic', () => {
  it('checks predefined locations and merges custom summary/report locations', () => {
    expect(COMMON_INVENTORY_LOCATIONS.length).toBeGreaterThanOrEqual(12);
    expect(isPredefinedInventoryLocation('Masjid lantai 1')).toBe(true);
    expect(isPredefinedInventoryLocation('Ruang Marbot Barat')).toBe(false);

    const options = buildLocationOptions(sampleReports, ['Menara Adzan']);
    expect(options).toContain('Masjid lantai 1');
    expect(options).toContain('Ruang Marbot Barat');
    expect(options).toContain('Menara Adzan');
    expect(new Set(options).size).toBe(options.length);
  });

  it('filters inventory reports by location, status, condition, and search query', () => {
    expect(
      filterInventoryReports(sampleReports, {
        searchQuery: '',
        locationFilter: 'Masjid lantai 1',
        conditionFilter: 'all',
        statusFilter: 'all',
      }),
    ).toHaveLength(1);

    expect(
      filterInventoryReports(sampleReports, {
        searchQuery: '',
        locationFilter: 'all',
        conditionFilter: 'rusak_berat',
        statusFilter: 'DRAFT',
      }).map((r) => r.id),
    ).toEqual(['inv-2']);

    expect(
      filterInventoryReports(sampleReports, {
        searchQuery: 'amplifier',
        locationFilter: 'all',
        conditionFilter: 'all',
        statusFilter: 'all',
      }).map((r) => r.id),
    ).toEqual(['inv-2']);
  });

  it('filters detail items by condition status', () => {
    const items = sampleReports[0]?.items;
    expect(filterInventoryDetailItems(items, 'all')).toHaveLength(2);
    expect(filterInventoryDetailItems(items, 'baik')).toHaveLength(1);
    expect(filterInventoryDetailItems(items, 'rusak_ringan')).toHaveLength(1);
    expect(filterInventoryDetailItems(items, 'rusak_berat')).toHaveLength(0);
  });

  it('builds sanitized PDF filenames and paginates reports', () => {
    expect(
      buildInventoryPdfFilename('Masjid Al Falah', '2026-11-20', 'Masjid lantai 1'),
    ).toBe('Inventaris_Masjid_Al_Falah_2026-11-20_Masjid_lantai_1.pdf');

    expect(buildCombinedInventoryPdfFilename('Masjid Al Falah', '2026-11-24')).toBe(
      'Rekap_Inventaris_Masjid_Al_Falah_2026-11-24.pdf',
    );

    const page = paginateInventoryReports(sampleReports, 2, 1);
    expect(page.page).toBe(2);
    expect(page.totalPages).toBe(2);
    expect(page.items.map((r) => r.id)).toEqual(['inv-2']);

    expect(getConditionLabel('rusak_ringan')).toBe('Rusak Ringan');
    expect(getConditionTone('rusak_berat')).toBe('danger');
    expect(getReportStatusLabel('FINAL', 'table')).toBe('Resmi (Final)');
    expect(getReportStatusLabel('FINAL', 'detail')).toBe('Laporan Final');
  });
});

describe('inventoryFormSchema validation', () => {
  it('validates custom location and filters trailing blank rows cleanly into payload', () => {
    const parsed = inventoryFormSchema.safeParse({
      location: CUSTOM_INVENTORY_LOCATION_VALUE,
      is_custom_location: true,
      custom_location: '  Menara Timur  ',
      inspection_date: '2026-11-24',
      inspector_name: 'Divisi Sarpras',
      notes: '  Pemeriksaan awal  ',
      status: 'DRAFT',
      items: [
        { item_name: 'Speaker Toa', quantity: '4', condition_status: 'baik', notes: 'Normal' },
        { item_name: '   ', quantity: '1', condition_status: 'baik', notes: '' },
      ],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const payload = toSaveInventoryPayload(parsed.data);
      expect(payload.location).toBe('Menara Timur');
      expect(payload.status).toBe('DRAFT');
      expect(payload.items).toHaveLength(1);
      expect(payload.items[0]?.item_name).toBe('Speaker Toa');
      expect(payload.items[0]?.sort_order).toBe(1);
    }
  });

  it('rejects missing custom location, missing date, zero filled items, or empty quantity', () => {
    const noItems = inventoryFormSchema.safeParse({
      location: 'Masjid lantai 1',
      is_custom_location: false,
      custom_location: '',
      inspection_date: '2026-11-24',
      inspector_name: '',
      notes: '',
      status: 'FINAL',
      items: [{ item_name: '  ', quantity: '1', condition_status: 'baik', notes: '' }],
    });
    expect(noItems.success).toBe(false);

    const missingCustomLocAndQty = inventoryFormSchema.safeParse({
      location: CUSTOM_INVENTORY_LOCATION_VALUE,
      is_custom_location: true,
      custom_location: '',
      inspection_date: '',
      inspector_name: '',
      notes: '',
      status: 'FINAL',
      items: [{ item_name: 'Karpet', quantity: '  ', condition_status: 'baik', notes: '' }],
    });
    expect(missingCustomLocAndQty.success).toBe(false);
    if (!missingCustomLocAndQty.success) {
      const joined = missingCustomLocAndQty.error.issues.map((i) => i.path.join('.'));
      expect(joined).toContain('custom_location');
      expect(joined).toContain('inspection_date');
      expect(joined).toContain('items.0.quantity');
    }
  });
});
