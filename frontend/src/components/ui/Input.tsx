import React, { useId, useState } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, icon, id, onBlur, onChange, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const [interacted, setInteracted] = useState(false);

    const showError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[#172033] mb-1.5"
          >
            {label}
          </label>
        )}
        {hint && (
          <p className="text-xs text-[#64748B] mb-1.5">{hint}</p>
        )}
        <div className="relative flex items-center">
          {icon && (
            <span className="pointer-events-none absolute left-3 text-[#64748B] flex items-center">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={showError ? true : undefined}
            aria-describedby={showError ? errorId : undefined}
            onBlur={(e) => {
              setInteracted(true);
              onBlur?.(e);
            }}
            onChange={(e) => {
              onChange?.(e);
            }}
            className={cn(
              'imaruna-field w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#172033] placeholder:text-slate-400 transition focus:border-[#0F6B48] focus:outline-none focus:ring-2 focus:ring-[#0F6B48]/20 disabled:bg-slate-50 disabled:text-slate-500',
              icon ? 'pl-10' : '',
              (showError || interacted) && showError ? 'user-invalid-fallback border-red-500' : '',
              className,
            )}
            {...props}
          />
        </div>
        {showError && (
          <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

