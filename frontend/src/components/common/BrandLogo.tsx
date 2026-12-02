import React from 'react';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  subtitleText?: string;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  subtitleText = 'Terhubung dalam Kebaikan',
  compact = false,
  onClick,
  className,
}) => {
  const isDarkSurface = variant === 'dark';

  const content = (
    <div className={cn('inline-flex items-center gap-3 text-left', className)}>
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm',
          isDarkSurface ? 'bg-[#0B5137] text-white ring-1 ring-white/20' : 'bg-[#0B5137] text-white',
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M12 3c-3.5 2.4-6 5.4-6 9v9h4v-5a2 2 0 0 1 4 0v5h4v-9c0-3.6-2.5-6.6-6-9Z" />
          <path d="M3 21h18" />
          <circle cx="12" cy="2" r="1" />
        </svg>
      </div>
      <div className="min-w-0">
        <div
          className={cn(
            'font-extrabold tracking-tight leading-none',
            compact ? 'text-base' : 'text-lg',
            isDarkSurface ? 'text-white' : 'text-[#172033]',
          )}
        >
          IMARUNA
        </div>
        {subtitleText && (
          <div
            className={cn(
              'mt-1 truncate text-xs font-medium',
              isDarkSurface ? 'text-emerald-100/80' : 'text-[#64748B]',
            )}
          >
            {subtitleText}
          </div>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137]"
      >
        {content}
      </button>
    );
  }

  return content;
};

