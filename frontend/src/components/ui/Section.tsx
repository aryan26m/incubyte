import type { ReactNode } from 'react';

export interface SectionProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * Semantic page section with consistent heading hierarchy and spacing rhythm.
 */
export function Section({
  title,
  subtitle,
  icon,
  action,
  className = '',
  children
}: SectionProps) {
  return (
    <section className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="w-8 h-8 rounded-xl bg-[#1c1a27] border border-white/10 flex items-center justify-center text-[#c8f560] shrink-0">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#f7f7fb] tracking-tight truncate">
              {title}
            </h2>
            {subtitle && <p className="text-xs text-[#938ea8] truncate">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}
