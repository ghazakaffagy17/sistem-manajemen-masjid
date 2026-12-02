import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { resolveBankInfo, SUPPORTED_BANKS } from '@/utils/bankCatalog';

interface BankSelectorFieldProps {
  value: string;
  onChange: (bankName: string) => void;
  label?: string;
}

export const BankSelectorField: React.FC<BankSelectorFieldProps> = ({
  value,
  onChange,
  label = 'Pilih Metode Pembayaran (Bank & E-Wallet Populer) *',
}) => {
  const matched = resolveBankInfo(value);
  const selectedId = matched?.id ?? '';

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-2 text-xs font-semibold text-[#172033]">{label}</div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
          {SUPPORTED_BANKS.map((bank) => {
            const isSelected = selectedId === bank.id;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => onChange(bank.name)}
                aria-pressed={isSelected}
                className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-xl border bg-white p-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137] ${
                  isSelected
                    ? 'border-[#0B5137] ring-2 ring-[#0B5137]/20 shadow-xs'
                    : 'border-slate-200 hover:border-[#0B5137]/40 hover:bg-slate-50/70'
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="absolute right-1.5 top-1.5 h-3.5 w-3.5 text-[#0B5137]" />
                )}
                <img
                  src={bank.logoUrl}
                  alt={`Logo ${bank.name}`}
                  className="h-9 w-full object-contain"
                />
                <span
                  className={`line-clamp-1 text-[11px] font-bold ${
                    isSelected ? 'text-[#0B5137]' : 'text-[#64748B]'
                  }`}
                >
                  {bank.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Select
        label="Bank / Dompet Digital Terpilih"
        value={matched ? matched.name : value}
        onChange={(e) => onChange(e.target.value)}
      >
        {!matched && value.trim() && <option value={value}>{value}</option>}
        <optgroup label="Transfer Bank Nasional & Syariah">
          {SUPPORTED_BANKS.filter((b) => b.channelKind === 'bank').map((bank) => (
            <option key={bank.id} value={bank.name}>
              {bank.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="Dompet Digital (E-Wallet)">
          {SUPPORTED_BANKS.filter((b) => b.channelKind === 'ewallet').map((bank) => (
            <option key={bank.id} value={bank.name}>
              {bank.name}
            </option>
          ))}
        </optgroup>
      </Select>
    </div>
  );
};
