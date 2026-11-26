import React from 'react';

export const PageSkeleton: React.FC = () => {
  return (
    <div
      className="w-full space-y-5"
      role="status"
      aria-label="Memuat halaman manajemen..."
    >
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-7 w-64 animate-pulse rounded-lg bg-slate-200/80" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-md bg-slate-100" />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="h-3 w-24 rounded bg-slate-100" />
            <div className="mt-3 h-6 w-20 rounded bg-slate-200/80" />
          </div>
        ))}
      </div>

      {/* Toolbar skeleton */}
      <div className="h-14 w-full animate-pulse rounded-xl border border-slate-200 bg-white shadow-xs" />

      {/* Table rows skeleton */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        {[1, 2, 3, 4, 5].map((row) => (
          <div
            key={row}
            className="h-12 w-full animate-pulse rounded-lg bg-slate-100"
          />
        ))}
      </div>
    </div>
  );
};

