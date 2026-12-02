import React, { useId } from 'react';
import { cn } from '@/utils/cn';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, hint, error, id, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const showError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-[#172033] mb-1.5"
          >
            {label}
          </label>
        )}
        {hint && <p className="text-xs text-[#64748B] mb-1.5">{hint}</p>}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
          className={cn(
            'imaruna-field w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#172033] transition focus:border-[#0B5137] focus:outline-none focus:ring-2 focus:ring-[#0B5137]/20 disabled:bg-slate-50 disabled:text-slate-500',
            showError ? 'user-invalid-fallback border-red-500' : '',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {showError && (
          <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = 'Select';

