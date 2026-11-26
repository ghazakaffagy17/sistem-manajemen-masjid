import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const ToastContainer: React.FC = () => {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const tone =
          toast.variant === 'error'
            ? 'border-red-200 bg-red-50 text-red-900'
            : toast.variant === 'warning'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : toast.variant === 'info'
                ? 'border-sky-200 bg-sky-50 text-sky-900'
                : 'border-[#0F6B48]/25 bg-[#E8F4ED] text-[#0B5137]';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${tone}`}
          >
            {toast.variant === 'error' || toast.variant === 'warning' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : toast.variant === 'info' ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p className="flex-1 text-xs font-semibold leading-relaxed">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

