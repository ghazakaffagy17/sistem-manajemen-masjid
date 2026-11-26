export interface BankOption {
  id: 'bni' | 'mandiri' | 'cimb' | 'bri' | 'bsi';
  code: string;
  name: string;
  shortName: string;
  logoUrl: string;
}

export const SUPPORTED_BANKS: BankOption[] = [
  {
    id: 'bni',
    code: 'BNI',
    name: 'Bank Negara Indonesia (BNI)',
    shortName: 'BNI',
    logoUrl: '/images/banks/bni.png',
  },
  {
    id: 'mandiri',
    code: 'MANDIRI',
    name: 'Bank Mandiri',
    shortName: 'Mandiri',
    logoUrl: '/images/banks/mandiri.png',
  },
  {
    id: 'cimb',
    code: 'CIMB',
    name: 'CIMB Niaga',
    shortName: 'CIMB Niaga',
    logoUrl: '/images/banks/cimb-niaga.png',
  },
  {
    id: 'bri',
    code: 'BRI',
    name: 'Bank Rakyat Indonesia (BRI)',
    shortName: 'Bank BRI',
    logoUrl: '/images/banks/bri.png',
  },
  {
    id: 'bsi',
    code: 'BSI',
    name: 'Bank Syariah Indonesia (BSI)',
    shortName: 'BSI',
    logoUrl: '/images/banks/bsi.png',
  },
];

export function resolveBankInfo(bankName?: string | null): BankOption | undefined {
  const normalized = (bankName ?? '').trim().toLowerCase();
  if (!normalized) return undefined;

  if (normalized.includes('bni') || normalized.includes('negara indonesia')) {
    return SUPPORTED_BANKS[0];
  }
  if (normalized.includes('mandiri')) {
    return SUPPORTED_BANKS[1];
  }
  if (normalized.includes('cimb')) {
    return SUPPORTED_BANKS[2];
  }
  if (normalized.includes('bri') || normalized.includes('rakyat indonesia')) {
    return SUPPORTED_BANKS[3];
  }
  if (normalized.includes('bsi') || normalized.includes('syariah indonesia')) {
    return SUPPORTED_BANKS[4];
  }

  return undefined;
}

