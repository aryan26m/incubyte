import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export type ButtonVariant = 'primary' | 'secondary' | 'violet' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#c8f560] hover:bg-[#d8fb82] text-[#0a0a0f] font-extrabold shadow-[0_8px_28px_rgba(200,245,96,0.24)] btn-shine',
  secondary:
    'bg-[#1c1a27] hover:bg-[#252234] text-[#f7f7fb] font-semibold border border-white/10 hover:border-white/20',
  violet:
    'bg-[#7c6bff]/25 hover:bg-[#7c6bff]/40 text-[#d8d1ff] font-semibold border border-[#7c6bff]/40',
  ghost:
    'bg-transparent hover:bg-white/8 text-[#aba7bd] hover:text-[#f7f7fb] font-medium',
  danger:
    'bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 font-bold border border-rose-500/35'
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-xs sm:text-sm gap-2',
  lg: 'px-6 py-3.5 text-sm gap-2',
  icon: 'w-10 h-10 p-0 justify-center'
};

/**
 * Reusable pill button with spring tap/hover micro-interactions and subtle shine sweep.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const prefersReduced = usePrefersReducedMotion();
  const isDisabled = Boolean(disabled || loading);

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileHover={isDisabled || prefersReduced ? undefined : { scale: 1.03 }}
      whileTap={isDisabled || prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 460, damping: 26 }}
      className={`inline-flex items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </motion.button>
  );
}
