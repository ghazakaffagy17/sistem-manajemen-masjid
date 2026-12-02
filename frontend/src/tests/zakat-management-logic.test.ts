import { describe, expect, it } from 'vitest';
import {
  computeZakatSummary,
  filterZakatRecords,
} from '@/app/masjid/zakat/_components/formatters';
import {
  calculateFidyahMoneyIdr,
  calculateFitrahMoneyIdr,
  calculateFitrahRiceKg,
  calculateZakatMalIdr,
  zakatFormSchema,
} from '@/lib/schemas/zakat.schema';
import type { ZakatRecord } from '@/lib/types/zakat';

const sampleRecords: ZakatRecord[] = [
  {
    id: 'z-1',
    mosque_id: 'm-1',
    record_kind: 'COLLECTION',
    zakat_type: 'FITRAH',
    period_label: 'Ramadhan 1447 H',
    person_name: 'Keluarga H. Budi',
    family_members: 4,
    phone: '08123',
    address: 'Jl. Melati',
    asnaf_category: null,
    payment_method: 'BERAS',
    amount_idr: 0,
    rice_kg: 10,
    mal_subtype: null,
    gross_asset_idr: 0,
    fidyah_days: 0,
    officer_name: 'Amil 1',
    distribution_status: 'DITERIMA',
    transaction_date: '2026-11-28',
    notes: null,
    created_by: 'Amil 1',
    created_at: '2026-11-28T08:00:00Z',
  },
  {
    id: 'z-2',
    mosque_id: 'm-1',
    record_kind: 'COLLECTION',
    zakat_type: 'MAL',
    period_label: 'Ramadhan 1447 H',
    person_name: 'H. Rahman',
    family_members: 1,
    phone: null,
    address: null,
    asnaf_category: null,
    payment_method: 'UANG',
    amount_idr: 2000000,
    rice_kg: 0,
    mal_subtype: 'Penghasilan / Profesi',
    gross_asset_idr: 80000000,
    fidyah_days: 0,
    officer_name: 'Amil 1',
    distribution_status: 'DITERIMA',
    transaction_date: '2026-11-29',
    notes: null,
    created_by: 'Amil 1',
    created_at: '2026-11-29T08:00:00Z',
  },
  {
    id: 'z-3',
    mosque_id: 'm-1',
    record_kind: 'DISTRIBUTION',
    zakat_type: 'MAL',
    period_label: 'Ramadhan 1447 H',
    person_name: 'Ibu Aminah',
    family_members: 3,
    phone: null,
    address: 'RT 02 RW 01',
    asnaf_category: 'FAKIR',
    payment_method: 'CAMPURAN',
    amount_idr: 500000,
    rice_kg: 5,
    mal_subtype: null,
    gross_asset_idr: 0,
    fidyah_days: 0,
    officer_name: 'Amil 2',
    distribution_status: 'TERSALURKAN',
    transaction_date: '2026-11-29',
    notes: 'Penyaluran tahap 1',
    created_by: 'Amil 2',
    created_at: '2026-11-29T09:00:00Z',
  },
];

describe('Zakat Calculators, Summary, Filters & Zod Validation', () => {
  it('computes Fitrah rice & money, Zakat Mal 2.5%, and Fidyah totals accurately', () => {
    expect(calculateFitrahRiceKg(4, 2.5)).toBe(10);
    expect(calculateFitrahMoneyIdr(4, 45000)).toBe(180000);
    expect(calculateZakatMalIdr(100_000_000, 2.5)).toBe(2_500_000);
    expect(calculateFidyahMoneyIdr(7, 45000)).toBe(315000);
  });

  it('computes Amil 12.5% / Mustahik 87.5%, rice packaging estimates, and 8 Asnaf breakdown', () => {
    const summary = computeZakatSummary(sampleRecords, 'Ramadhan 1447 H');
    expect(summary.totalCollectedIdr).toBe(2000000);
    expect(summary.totalCollectedRiceKg).toBe(10);
    expect(summary.totalDistributedIdr).toBe(500000);
    expect(summary.totalDistributedRiceKg).toBe(5);
    expect(summary.balanceIdr).toBe(1500000);
    expect(summary.balanceRiceKg).toBe(5);
    expect(summary.amilShareIdr).toBe(250000);
    expect(summary.mustahikShareIdr).toBe(1750000);
    expect(summary.ricePacks25Kg).toBe(2);
    expect(summary.ricePacks5Kg).toBe(1);
    expect(summary.muzakkiSouls).toBe(5);

    const fakir = summary.asnafBreakdown.find((a) => a.asnaf === 'FAKIR');
    expect(fakir?.recipients_count).toBe(1);
    expect(fakir?.amount_idr).toBe(500000);
    expect(fakir?.rice_kg).toBe(5);
  });

  it('filters records by tab, period, and search query', () => {
    expect(
      filterZakatRecords(sampleRecords, {
        activeTab: 'fitrah',
        periodFilter: 'ALL',
        searchQuery: '',
      }),
    ).toHaveLength(1);

    expect(
      filterZakatRecords(sampleRecords, {
        activeTab: 'distribution',
        periodFilter: 'Ramadhan 1447 H',
        searchQuery: 'fakir',
      }),
    ).toHaveLength(1);
  });

  it('requires asnaf_category when record_kind is DISTRIBUTION in Zod validation', () => {
    const invalid = zakatFormSchema.safeParse({
      record_kind: 'DISTRIBUTION',
      zakat_type: 'FITRAH',
      period_label: 'Ramadhan 1447 H',
      person_name: 'Pak Ali',
      family_members: '2',
      asnaf_category: '',
      payment_method: 'UANG',
      amount_idr: '300000',
      rice_kg: '0',
      officer_name: 'Amil',
      distribution_status: 'TERSALURKAN',
      transaction_date: '2026-11-29',
    });
    expect(invalid.success).toBe(false);
  });
});

