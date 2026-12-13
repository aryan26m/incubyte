import type { ReactNode } from 'react';

export type BadgeVariant = 'lime' | 'violet' | 'glass' | 'warning' | 'danger' | 'neutral';

export interface BadgeProps {
  variant?: BadgeVariant;
  pulse?: boolean;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  lime: 'bg-[#c8f560]/16 text-[#c8f560] border border-[#c8f560]/35',
  violet: 'bg-[#7c6bff]/22 text-[#c8beff] border border-[#7c6bff]/35',
  glass: 'bg-black/60 backdrop-blur-md text-white border border-white/15',
  warning: 'bg-amber-400/16 text-amber-200 border border-amber-400/40',
  danger: 'bg-rose-500/85 text-white border border-rose-400/40',
  neutral: 'bg-[#1e1c2a] text-[#aba7bd] border border-white/10'
};

/**
 * Pill badge with optional pulsing live-availability dot.
 */
export function Badge({
  variant = 'neutral',
  pulse = false,
  className = '',
  children
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
