import type {
  AsnafCategory,
  ZakatActiveTab,
  ZakatAsnafBreakdown,
  ZakatDistributionStatus,
  ZakatPaymentMethod,
  ZakatRecord,
  ZakatSummaryStats,
  ZakatType,
} from '@/lib/types/zakat';

export const DEFAULT_FITRAH_RICE_KG = 2.5;
export const DEFAULT_FITRAH_MONEY_IDR = 45000;
export const DEFAULT_FIDYAH_MONEY_IDR = 45000;
export const NISAB_GOLD_GRAMS = 85;
export const DEFAULT_PERIOD_LABEL = 'Ramadhan 1447 H';

export const ASNAF_OPTIONS: { value: AsnafCategory; label: string; description: string }[] = [
  { value: 'FAKIR', label: 'Fakir', description: 'Tidak memiliki harta & penghasilan untuk kebutuhan pokok' },
  { value: 'MISKIN', label: 'Miskin', description: 'Memiliki penghasilan namun belum mencukupi kebutuhan dasar' },
  { value: 'AMIL', label: 'Amil', description: 'Pengurus pengumpul dan penyalur zakat masjid (maks. 12,5%)' },
  { value: 'MUALAF', label: 'Mualaf', description: 'Orang yang baru memeluk Islam dan butuh penguatan iman' },
  { value: 'RIQAB', label: 'Riqab', description: 'Pembebasan dari belenggu penindasan / perbudakan modern' },
  { value: 'GHARIMIN', label: 'Gharimin', description: 'Terlilit utang untuk kebutuhan hidup mendesak' },
  { value: 'FISABILILLAH', label: 'Fisabilillah', description: 'Pejuang dakwah, pendidikan Islam & kemaslahatan umat' },
  { value: 'IBNU_SABIL', label: 'Ibnu Sabil', description: 'Musafir yang kehabisan bekal dalam perjalanan kebaikan' },
];

export const MAL_SUBTYPES = [
  'Penghasilan / Profesi',
  'Emas & Perak',
  'Tabungan / Deposito',
  'Perdagangan / Perniagaan',
  'Pertanian & Perkebunan',
  'Investasi & Lainnya',
];

export function getZakatTypeLabel(type: ZakatType): string {
  switch (type) {
    case 'FITRAH':
      return 'Zakat Fitrah';
    case 'MAL':
      return 'Zakat Mal';
    case 'FIDYAH':
      return 'Fidyah';
    case 'INFAQ_ZAKAT':
      return 'Infaq / Sedekah ZIS';
  }
}

export function getPaymentMethodLabel(method: ZakatPaymentMethod): string {
  switch (method) {
    case 'BERAS':
      return 'Beras';
    case 'UANG':
      return 'Uang Tunai / Transfer';
    case 'MAKANAN':
      return 'Makanan Siap Saji';
    case 'CAMPURAN':
      return 'Beras + Uang';
  }
}

export function getAsnafLabel(asnaf: AsnafCategory | null | undefined): string {
  if (!asnaf) return '-';
  return ASNAF_OPTIONS.find((item) => item.value === asnaf)?.label ?? asnaf;
}

export function getZakatStatusLabel(status: ZakatDistributionStatus): string {
  switch (status) {
    case 'DITERIMA':
      return 'Diterima';
    case 'SIAP_SALUR':
      return 'Siap Salur';
    case 'TERSALURKAN':
      return 'Tersalurkan';
  }
}

export function getZakatStatusTone(
  status: ZakatDistributionStatus,
): 'info' | 'warning' | 'success' {
  switch (status) {
    case 'DITERIMA':
      return 'info';
    case 'SIAP_SALUR':
      return 'warning';
    case 'TERSALURKAN':
      return 'success';
  }
}

export function formatRiceKg(kg: number): string {
  const safe = Number.isFinite(kg) ? kg : 0;
  return `${safe.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} kg`;
}

export function filterZakatRecords(
  records: ZakatRecord[],
  options: {
    activeTab: ZakatActiveTab;
    periodFilter: string;
    searchQuery: string;
  },
): ZakatRecord[] {
  const query = options.searchQuery.trim().toLowerCase();

  return records.filter((rec) => {
    if (options.periodFilter !== 'ALL' && rec.period_label !== options.periodFilter) {
      return false;
    }

    if (options.activeTab === 'fitrah') {
      if (rec.record_kind !== 'COLLECTION' || rec.zakat_type !== 'FITRAH') return false;
    } else if (options.activeTab === 'mal') {
      if (rec.record_kind !== 'COLLECTION' || rec.zakat_type !== 'MAL') return false;
    } else if (options.activeTab === 'fidyah') {
      if (rec.record_kind !== 'COLLECTION' || rec.zakat_type !== 'FIDYAH') return false;
    } else if (options.activeTab === 'distribution') {
      if (rec.record_kind !== 'DISTRIBUTION') return false;
    }

    if (query) {
      const haystack = [
        rec.person_name,
        rec.address ?? '',
        rec.officer_name,
        rec.notes ?? '',
        rec.mal_subtype ?? '',
        getZakatTypeLabel(rec.zakat_type),
        getAsnafLabel(rec.asnaf_category),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export function computeZakatSummary(
  records: ZakatRecord[],
  periodFilter = 'ALL',
): ZakatSummaryStats {
  const scoped =
    periodFilter === 'ALL'
      ? records
      : records.filter((r) => r.period_label === periodFilter);

  const asnafMap = new Map<AsnafCategory, ZakatAsnafBreakdown>();
  for (const item of ASNAF_OPTIONS) {
    asnafMap.set(item.value, {
      asnaf: item.value,
      label: item.label,
      recipients_count: 0,
      souls_count: 0,
      amount_idr: 0,
      rice_kg: 0,
    });
  }

  let totalCollectedIdr = 0;
  let totalCollectedRiceKg = 0;
  let totalDistributedIdr = 0;
  let totalDistributedRiceKg = 0;
  let muzakkiHouseholds = 0;
  let muzakkiSouls = 0;
  let mustahikRecipients = 0;
  let mustahikSouls = 0;
  let fitrahIdr = 0;
  let fitrahRiceKg = 0;
  let malIdr = 0;
  let fidyahIdr = 0;
  let fidyahRiceKg = 0;
  let infaqZakatIdr = 0;

  for (const rec of scoped) {
    if (rec.record_kind === 'COLLECTION') {
      totalCollectedIdr += rec.amount_idr;
      totalCollectedRiceKg += rec.rice_kg;
      muzakkiHouseholds += 1;
      muzakkiSouls += rec.family_members;

      if (rec.zakat_type === 'FITRAH') {
        fitrahIdr += rec.amount_idr;
        fitrahRiceKg += rec.rice_kg;
      } else if (rec.zakat_type === 'MAL') {
        malIdr += rec.amount_idr;
      } else if (rec.zakat_type === 'FIDYAH') {
        fidyahIdr += rec.amount_idr;
        fidyahRiceKg += rec.rice_kg;
      } else {
        infaqZakatIdr += rec.amount_idr;
      }
    } else {
      totalDistributedIdr += rec.amount_idr;
      totalDistributedRiceKg += rec.rice_kg;
      mustahikRecipients += 1;
      mustahikSouls += rec.family_members;

      if (rec.asnaf_category) {
        const current = asnafMap.get(rec.asnaf_category);
        if (current) {
          current.recipients_count += 1;
          current.souls_count += rec.family_members;
          current.amount_idr += rec.amount_idr;
          current.rice_kg = Math.round((current.rice_kg + rec.rice_kg) * 100) / 100;
        }
      }
    }
  }

  const balanceIdr = Math.max(0, totalCollectedIdr - totalDistributedIdr);
  const balanceRiceKg = Math.max(0, Math.round((totalCollectedRiceKg - totalDistributedRiceKg) * 100) / 100);

  // Alokasi syariah standard AmanahZIS: 1/8 (12.5%) hak Amil, 7/8 (87.5%) hak Mustahik lainnya
  const amilShareIdr = Math.round(totalCollectedIdr * 0.125);
  const mustahikShareIdr = Math.max(0, totalCollectedIdr - amilShareIdr);
  const amilShareRiceKg = Math.round(totalCollectedRiceKg * 0.125 * 100) / 100;
  const mustahikShareRiceKg =
    Math.round(Math.max(0, totalCollectedRiceKg - amilShareRiceKg) * 100) / 100;

  return {
    totalCollectedIdr,
    totalCollectedRiceKg: Math.round(totalCollectedRiceKg * 100) / 100,
    totalDistributedIdr,
    totalDistributedRiceKg: Math.round(totalDistributedRiceKg * 100) / 100,
    balanceIdr,
    balanceRiceKg,
    muzakkiHouseholds,
    muzakkiSouls,
    mustahikRecipients,
    mustahikSouls,
    fitrahIdr,
    fitrahRiceKg: Math.round(fitrahRiceKg * 100) / 100,
    malIdr,
    fidyahIdr,
    fidyahRiceKg: Math.round(fidyahRiceKg * 100) / 100,
    infaqZakatIdr,
    amilShareIdr,
    mustahikShareIdr,
    amilShareRiceKg,
    mustahikShareRiceKg,
    ricePacks25Kg: Math.floor(balanceRiceKg / 2.5),
    ricePacks5Kg: Math.floor(balanceRiceKg / 5),
    asnafBreakdown: Array.from(asnafMap.values()),
  };
}

