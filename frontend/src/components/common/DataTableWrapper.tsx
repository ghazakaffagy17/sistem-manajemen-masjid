import React, { useId } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  headerClassName?: string;
  render: (item: T) => React.ReactNode;
}

interface DataTableWrapperProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (item: T) => string | number;
  caption?: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  responsiveStack?: boolean;
  totalLabel?: string;
}

export function DataTableWrapper<T>({
  data,
  columns,
  keyExtractor,
  caption = 'Daftar data',
  isLoading = false,
  errorMessage = null,
  onRetry,
  emptyTitle = 'Belum ada data tersedia',
  emptyDescription = 'Data yang Anda cari belum tersedia atau tidak sesuai filter.',
  emptyActionLabel,
  onEmptyAction,
  responsiveStack = false,
  totalLabel,
}: DataTableWrapperProps<T>) {
  const captionId = useId();

  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <h2 id={captionId} className="sr-only">
        {caption}
      </h2>

      {isLoading ? (
        <div className="space-y-3 p-5">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 w-full animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-sm font-bold text-[#172033]">Gagal memuat data</h3>
            <p className="text-xs text-[#64748B]">{errorMessage}</p>
          </div>
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry} className="gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </Button>
          )}
        </div>
      ) : data.length === 0 ? (
        <div className="p-6">
          <EmptyStateView
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        </div>
      ) : (
        <>
          <div
            className={cn('table-wrapper w-full overflow-x-auto', responsiveStack ? 'responsive-stack' : '')}
            tabIndex={0}
            role="region"
            aria-labelledby={captionId}
          >
            <table className="w-full min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/95 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={cn('px-4 py-3.5 whitespace-nowrap', col.headerClassName)}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.map((item) => (
                  <tr
                    key={keyExtractor(item)}
                    className="transition-colors hover:bg-slate-50/75"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        data-label={col.header}
                        className={cn('px-4 py-3.5 align-middle text-[#172033]', col.className)}
                      >
                        {col.render(item)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-xs text-[#64748B]">
            <span>{totalLabel ?? `Menampilkan ${data.length} data`}</span>
          </div>
        </>
      )}
    </div>
  );
}

