export type ZakatRecordKind = 'COLLECTION' | 'DISTRIBUTION';

export type ZakatType = 'FITRAH' | 'MAL' | 'FIDYAH' | 'INFAQ_ZAKAT';

export type ZakatPaymentMethod = 'BERAS' | 'UANG' | 'MAKANAN' | 'CAMPURAN';

export type ZakatDistributionStatus = 'DITERIMA' | 'SIAP_SALUR' | 'TERSALURKAN';

export type AsnafCategory =
  | 'FAKIR'
  | 'MISKIN'
  | 'AMIL'
  | 'MUALAF'
  | 'RIQAB'
  | 'GHARIMIN'
  | 'FISABILILLAH'
  | 'IBNU_SABIL';

export type ZakatActiveTab = 'overview' | 'fitrah' | 'mal' | 'fidyah' | 'distribution';

export interface ZakatRecord {
  id: string;
  mosque_id: string;
  record_kind: ZakatRecordKind;
  zakat_type: ZakatType;
  period_label: string;
  person_name: string;
  family_members: number;
  phone: string | null;
  address: string | null;
  asnaf_category: AsnafCategory | null;
  payment_method: ZakatPaymentMethod;
  amount_idr: number;
  rice_kg: number;
  mal_subtype: string | null;
  gross_asset_idr: number;
  fidyah_days: number;
  officer_name: string;
  distribution_status: ZakatDistributionStatus;
  transaction_date: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export interface CreateZakatPayload {
  record_kind: ZakatRecordKind;
  zakat_type: ZakatType;
  period_label: string;
  person_name: string;
  family_members: number;
  phone?: string | null;
  address?: string | null;
  asnaf_category?: AsnafCategory | null;
  payment_method: ZakatPaymentMethod;
  amount_idr: number;
  rice_kg: number;
  mal_subtype?: string | null;
  gross_asset_idr?: number;
  fidyah_days?: number;
  officer_name?: string;
  distribution_status?: ZakatDistributionStatus;
  transaction_date: string;
  notes?: string | null;
}

export type UpdateZakatPayload = CreateZakatPayload;

export interface ZakatListResponse {
  items: ZakatRecord[];
  periods: string[];
}

export interface ZakatAsnafBreakdown {
  asnaf: AsnafCategory;
  label: string;
  recipients_count: number;
  souls_count: number;
  amount_idr: number;
  rice_kg: number;
}

export interface ZakatSummaryStats {
  totalCollectedIdr: number;
  totalCollectedRiceKg: number;
  totalDistributedIdr: number;
  totalDistributedRiceKg: number;
  balanceIdr: number;
  balanceRiceKg: number;
  muzakkiHouseholds: number;
  muzakkiSouls: number;
  mustahikRecipients: number;
  mustahikSouls: number;
  fitrahIdr: number;
  fitrahRiceKg: number;
  malIdr: number;
  fidyahIdr: number;
  fidyahRiceKg: number;
  infaqZakatIdr: number;
  amilShareIdr: number;
  mustahikShareIdr: number;
  amilShareRiceKg: number;
  mustahikShareRiceKg: number;
  ricePacks25Kg: number;
  ricePacks5Kg: number;
  asnafBreakdown: ZakatAsnafBreakdown[];
}

