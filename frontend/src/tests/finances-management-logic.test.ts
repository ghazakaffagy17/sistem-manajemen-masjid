import { describe, expect, it } from 'vitest';
import {
  buildFinancePdfFilename,
  computeFinanceStats,
  filterFinanceByPeriod,
  filterFinanceRecords,
  filterInfaqSedekahRecords,
  getFinancePeriodLabel,
  isAutoRecordedFinance,
  paginateFinanceRecords,
  parseFinanceTab,
} from '@/app/masjid/finances/_components/formatters';
import { financeFormSchema, toCreateFinancePayload } from '@/lib/schemas/finances.schema';
import type { FinanceRecord } from '@/lib/types/finances';

const referenceNow = new Date(2026, 10, 24, 12, 0, 0); // 24 Nov 2026

const sampleRecords: FinanceRecord[] = [
  {
    id: 'f-1',
    mosque_id: 'm-1',
    type: 'income',
    category: 'Infaq Kotak Jumat',
    amount: 2000000,
    date: '2026-11-24',
    description: 'Infaq hari ini',
    recorded_by: 'Bendahara A',
    receipt_number: 'IN-2026-01',
  },
  {
    id: 'f-2',
    mosque_id: 'm-1',
    type: 'expense',
    category: 'Operasional Listrik/Air',
    amount: 500000,
    date: '2026-11-20',
    description: 'Tagihan listrik November',
    recorded_by: 'Bendahara B',
    receipt_number: 'OUT-2026-02',
  },
  {
    id: 'f-3',
    mosque_id: 'm-1',
    type: 'income',
    category: 'Donasi Pembangunan',
    amount: 5000000,
    date: '2026-11-02',
    description: 'Donasi renovasi kubah',
    recorded_by: 'Bendahara A',
    receipt_number: 'IN-2026-03',
  },
  {
    id: 'f-4',
    mosque_id: 'm-1',
    type: 'expense',
    category: 'Santunan Sosial',
    amount: 1000000,
    date: '2026-05-15',
    description: 'Santunan yatim piatu',
    recorded_by: 'Bendahara B',
    receipt_number: 'OUT-2026-04',
  },
  {
    id: 'f-5',
    mosque_id: 'm-1',
    type: 'income',
    category: 'Zakat Maal',
    amount: 3000000,
    date: '2025-12-28',
    description: 'Zakat akhir tahun lalu',
    recorded_by: 'Bendahara A',
    receipt_number: 'IN-2025-99',
  },
];

describe('finances formatters pure logic', () => {
  it('parses tab query parameter respecting infaq and inventory module availability', () => {
    expect(parseFinanceTab('infaq', true)).toBe('infaq');
    expect(parseFinanceTab('infaq', false)).toBe('infaq');
    expect(parseFinanceTab('inventory', true)).toBe('inventory');
    expect(parseFinanceTab('inventory', false)).toBe('cash');
    expect(parseFinanceTab('cash', true)).toBe('cash');
    expect(parseFinanceTab(null, true)).toBe('cash');
  });

  it('filters infaq/sedekah records and detects auto-recorded QRIS/transfer entries', () => {
    const autoSample: FinanceRecord = {
      id: 'f-auto',
      mosque_id: 'm-1',
      type: 'income',
      category: 'Sedekah Subuh',
      amount: 100000,
      date: '2026-11-29',
      description: '[Otomatis via Bank Jatim] Sedekah subuh',
      recorded_by: 'Otomatis (Bank Jatim)',
      receipt_number: 'AUTO-INF-202611-12345',
    };
    const combined = [...sampleRecords, autoSample];
    expect(filterInfaqSedekahRecords(combined).every((r) => r.type === 'income')).toBe(true);
    expect(isAutoRecordedFinance(autoSample)).toBe(true);
    expect(isAutoRecordedFinance(sampleRecords[0])).toBe(false);
  });

  it('filters records accurately across all period modes', () => {
    expect(filterFinanceByPeriod(sampleRecords, 'all', '', '', referenceNow)).toHaveLength(5);
    expect(
      filterFinanceByPeriod(sampleRecords, 'today', '', '', referenceNow).map((r) => r.id),
    ).toEqual(['f-1']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'last7days', '', '', referenceNow).map((r) => r.id),
    ).toEqual(['f-1', 'f-2']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'thisMonth', '', '', referenceNow).map((r) => r.id),
    ).toEqual(['f-1', 'f-2', 'f-3']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'thisYear', '', '', referenceNow).map((r) => r.id),
    ).toEqual(['f-1', 'f-2', 'f-3', 'f-4']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'custom', '2026-11-01', '2026-11-21', referenceNow).map(
        (r) => r.id,
      ),
    ).toEqual(['f-2', 'f-3']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'custom', '2026-11-20', '', referenceNow).map(
        (r) => r.id,
      ),
    ).toEqual(['f-1', 'f-2']);
    expect(
      filterFinanceByPeriod(sampleRecords, 'custom', '', '2026-06-01', referenceNow).map(
        (r) => r.id,
      ),
    ).toEqual(['f-4', 'f-5']);
  });

  it('filters records by type and search query', () => {
    expect(filterFinanceRecords(sampleRecords, '', 'expense')).toHaveLength(2);
    expect(filterFinanceRecords(sampleRecords, 'kubah', 'all').map((r) => r.id)).toEqual(['f-3']);
    expect(filterFinanceRecords(sampleRecords, 'OUT-2026-04', 'expense').map((r) => r.id)).toEqual([
      'f-4',
    ]);
  });

  it('computes period stats and uses globalSummary when periodFilter is all', () => {
    const globalSummary = { total_income: 99_000_000, total_expense: 10_000_000, balance: 89_000_000 };
    expect(computeFinanceStats(sampleRecords, 'all', globalSummary)).toEqual(globalSummary);

    const monthRecords = filterFinanceByPeriod(sampleRecords, 'thisMonth', '', '', referenceNow);
    expect(computeFinanceStats(monthRecords, 'thisMonth', globalSummary)).toEqual({
      total_income: 7000000,
      total_expense: 500000,
      balance: 6500000,
    });
  });

  it('formats period labels, PDF filenames, and pagination slices', () => {
    expect(getFinancePeriodLabel('all', '', '', referenceNow)).toBe('Semua Periode Transaksi');
    expect(getFinancePeriodLabel('last7days', '', '', referenceNow)).toBe('7 Hari Terakhir');
    expect(getFinancePeriodLabel('thisYear', '', '', referenceNow)).toBe('Tahun 2026');
    expect(getFinancePeriodLabel('custom', '2026-11-01', '2026-11-24', referenceNow)).toContain(
      's/d',
    );
    expect(getFinancePeriodLabel('custom', '', '', referenceNow)).toBe('Rentang Tanggal Khusus');

    expect(buildFinancePdfFilename('income', 'Masjid Raya', '2026-11-24')).toBe(
      'Kas_Masuk_Masjid_Raya_2026-11-24.pdf',
    );
    expect(buildFinancePdfFilename('expense', 'Masjid Raya', '2026-11-24')).toBe(
      'Kas_Keluar_Masjid_Raya_2026-11-24.pdf',
    );
    expect(buildFinancePdfFilename('combined', 'Masjid Raya', '2026-11-24')).toBe(
      'Laporan_Keuangan_Masjid_Raya_2026-11-24.pdf',
    );

    const page2 = paginateFinanceRecords(sampleRecords, 2, 2);
    expect(page2.items.map((r) => r.id)).toEqual(['f-3', 'f-4']);
    expect(page2.totalPages).toBe(3);
  });
});

describe('financeFormSchema validation', () => {
  it('accepts valid string numeric amount and converts to payload', () => {
    const parsed = financeFormSchema.safeParse({
      type: 'income',
      category: 'Infaq Kotak Jumat',
      amount: '750000',
      date: '2026-11-24',
      description: '  Infaq jamaah Jumat  ',
      recorded_by: 'Bendahara Masjid',
      receipt_number: '  ',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(toCreateFinancePayload(parsed.data)).toEqual({
        type: 'income',
        category: 'Infaq Kotak Jumat',
        amount: 750000,
        date: '2026-11-24',
        description: 'Infaq jamaah Jumat',
        recorded_by: 'Bendahara Masjid',
        receipt_number: undefined,
      });
    }
  });

  it('rejects non-positive amount, non-numeric amount, and blank description/date/recorder', () => {
    const zeroAmount = financeFormSchema.safeParse({
      type: 'expense',
      category: 'Konsumsi Jamaah',
      amount: '0',
      date: '2026-11-24',
      description: 'Air mineral',
      recorded_by: 'Bendahara',
    });
    expect(zeroAmount.success).toBe(false);

    const invalidAll = financeFormSchema.safeParse({
      type: 'expense',
      category: '',
      amount: 'abc',
      date: '',
      description: '   ',
      recorded_by: '',
    });
    expect(invalidAll.success).toBe(false);
    if (!invalidAll.success) {
      const paths = invalidAll.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('category');
      expect(paths).toContain('amount');
      expect(paths).toContain('date');
      expect(paths).toContain('description');
      expect(paths).toContain('recorded_by');
    }
  });
});
