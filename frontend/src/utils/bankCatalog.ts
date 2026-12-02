export type PaymentMethodId =
  | 'bni'
  | 'mandiri'
  | 'cimb'
  | 'bri'
  | 'bsi'
  | 'bca'
  | 'bank_jatim'
  | 'muamalat'
  | 'btn_syariah'
  | 'permata_syariah'
  | 'danamon_syariah'
  | 'dana'
  | 'gopay'
  | 'ovo'
  | 'shopeepay'
  | 'linkaja';

export type PaymentChannelKind = 'bank' | 'ewallet';

export interface BankOption {
  id: PaymentMethodId;
  code: string;
  name: string;
  shortName: string;
  channelKind: PaymentChannelKind;
  logoUrl: string;
}

export const SUPPORTED_BANKS: BankOption[] = [
  {
    id: 'bsi',
    code: 'BSI',
    name: 'Bank Syariah Indonesia (BSI)',
    shortName: 'BSI',
    channelKind: 'bank',
    logoUrl: '/images/banks/bsi.png',
  },
  {
    id: 'bri',
    code: 'BRI',
    name: 'Bank Rakyat Indonesia (BRI)',
    shortName: 'Bank BRI',
    channelKind: 'bank',
    logoUrl: '/images/banks/bri.png',
  },
  {
    id: 'mandiri',
    code: 'MANDIRI',
    name: 'Bank Mandiri',
    shortName: 'Mandiri',
    channelKind: 'bank',
    logoUrl: '/images/banks/mandiri.png',
  },
  {
    id: 'bni',
    code: 'BNI',
    name: 'Bank Negara Indonesia (BNI)',
    shortName: 'BNI',
    channelKind: 'bank',
    logoUrl: '/images/banks/bni.png',
  },
  {
    id: 'bca',
    code: 'BCA',
    name: 'Bank Central Asia (BCA)',
    shortName: 'BCA',
    channelKind: 'bank',
    logoUrl: '/images/banks/bca.svg',
  },
  {
    id: 'bank_jatim',
    code: 'BANKJATIM',
    name: 'Bank Jatim',
    shortName: 'Bank Jatim',
    channelKind: 'bank',
    logoUrl: '/images/banks/bank-jatim.jpg',
  },
  {
    id: 'cimb',
    code: 'CIMB',
    name: 'CIMB Niaga',
    shortName: 'CIMB Niaga',
    channelKind: 'bank',
    logoUrl: '/images/banks/cimb-niaga.png',
  },
  {
    id: 'muamalat',
    code: 'MUAMALAT',
    name: 'Bank Muamalat Indonesia',
    shortName: 'Muamalat',
    channelKind: 'bank',
    logoUrl: '/images/banks/muamalat.svg',
  },
  {
    id: 'btn_syariah',
    code: 'BTN',
    name: 'BTN Syariah',
    shortName: 'BTN Syariah',
    channelKind: 'bank',
    logoUrl: '/images/banks/btn-syariah.svg',
  },
  {
    id: 'permata_syariah',
    code: 'PERMATA',
    name: 'PermataBank Syariah',
    shortName: 'Permata',
    channelKind: 'bank',
    logoUrl: '/images/banks/permata-syariah.svg',
  },
  {
    id: 'danamon_syariah',
    code: 'DANAMON',
    name: 'Bank Danamon Syariah',
    shortName: 'Danamon',
    channelKind: 'bank',
    logoUrl: '/images/banks/danamon-syariah.svg',
  },
  {
    id: 'dana',
    code: 'DANA',
    name: 'DANA (Dompet Digital)',
    shortName: 'DANA',
    channelKind: 'ewallet',
    logoUrl: '/images/banks/dana.png',
  },
  {
    id: 'gopay',
    code: 'GOPAY',
    name: 'GoPay (Dompet Digital)',
    shortName: 'GoPay',
    channelKind: 'ewallet',
    logoUrl: '/images/banks/gopay.png',
  },
  {
    id: 'ovo',
    code: 'OVO',
    name: 'OVO (Dompet Digital)',
    shortName: 'OVO',
    channelKind: 'ewallet',
    logoUrl: '/images/banks/ovo.svg',
  },
  {
    id: 'shopeepay',
    code: 'SHOPEEPAY',
    name: 'ShopeePay (Dompet Digital)',
    shortName: 'ShopeePay',
    channelKind: 'ewallet',
    logoUrl: '/images/banks/shopeepay.svg',
  },
  {
    id: 'linkaja',
    code: 'LINKAJA',
    name: 'LinkAja (Dompet Digital)',
    shortName: 'LinkAja',
    channelKind: 'ewallet',
    logoUrl: '/images/banks/linkaja.svg',
  },
];

const BANK_KEYWORDS: Array<{ id: PaymentMethodId; keywords: string[] }> = [
  { id: 'bsi', keywords: ['bsi', 'syariah indonesia'] },
  { id: 'bri', keywords: ['bri', 'rakyat indonesia'] },
  { id: 'mandiri', keywords: ['mandiri'] },
  { id: 'bni', keywords: ['bni', 'negara indonesia'] },
  { id: 'bca', keywords: ['bca', 'central asia'] },
  { id: 'bank_jatim', keywords: ['jatim', 'bank jatim', 'jawa timur'] },
  { id: 'cimb', keywords: ['cimb'] },
  { id: 'muamalat', keywords: ['muamalat'] },
  { id: 'btn_syariah', keywords: ['btn'] },
  { id: 'permata_syariah', keywords: ['permata'] },
  { id: 'danamon_syariah', keywords: ['danamon'] },
  { id: 'dana', keywords: ['dana'] },
  { id: 'gopay', keywords: ['gopay', 'go-pay'] },
  { id: 'ovo', keywords: ['ovo'] },
  { id: 'shopeepay', keywords: ['shopeepay', 'shopee'] },
  { id: 'linkaja', keywords: ['linkaja', 'link aja'] },
];

export function resolveBankInfo(bankName?: string | null): BankOption | undefined {
  const normalized = (bankName ?? '').trim().toLowerCase();
  if (!normalized) return undefined;

  for (const matcher of BANK_KEYWORDS) {
    if (matcher.keywords.some((kw) => normalized.includes(kw))) {
      return SUPPORTED_BANKS.find((bank) => bank.id === matcher.id);
    }
  }

  return undefined;
}
