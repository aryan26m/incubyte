import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Glassmorphic rounded surface card aligned with the Eventify token palette.
 */
export function Card({
  elevated = false,
  interactive = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-3xl ${elevated ? 'glass-elevated' : 'glass-panel'} ${
        interactive
          ? 'transition duration-300 hover:border-[#c8f560]/40 hover:shadow-[0_18px_46px_rgba(200,245,96,0.1)]'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
