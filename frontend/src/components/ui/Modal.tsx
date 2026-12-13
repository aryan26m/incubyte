import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface ModalProps {
  ariaLabel: string;
  onClose: () => void;
  maxWidthClass?: string;
  alignBottomOnMobile?: boolean;
  fullScreenOnMobile?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible animated modal/drawer with backdrop blur and spring entrance.
 */
export function Modal({
  ariaLabel,
  onClose,
  maxWidthClass = 'sm:max-w-lg',
  alignBottomOnMobile = false,
  fullScreenOnMobile = false,
  className = '',
  children
}: ModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-center ${
        fullScreenOnMobile
          ? 'items-center sm:p-6'
          : alignBottomOnMobile
            ? 'items-end sm:items-center sm:p-4'
            : 'items-center p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className={`relative w-full ${maxWidthClass} ${
          fullScreenOnMobile
            ? 'h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl'
            : alignBottomOnMobile
              ? 'rounded-t-3xl sm:rounded-3xl max-h-[92vh]'
              : 'rounded-3xl max-h-[92vh]'
        } glass-elevated overflow-hidden ${className}`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
