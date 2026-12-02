import React, { useId } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, hint, error, id, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const showError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-semibold text-[#172033] mb-1.5"
          >
            {label}
          </label>
        )}
        {hint && <p className="text-xs text-[#64748B] mb-1.5">{hint}</p>}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
          className={cn(
            'imaruna-field w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#172033] placeholder:text-slate-400 transition focus:border-[#0B5137] focus:outline-none focus:ring-2 focus:ring-[#0B5137]/20 disabled:bg-slate-50',
            showError ? 'user-invalid-fallback border-red-500' : '',
            className,
          )}
          {...props}
        />
        {showError && (
          <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

