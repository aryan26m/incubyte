import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type?: ToastType;
}

export interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const STYLE_MAP: Record<
  ToastType,
  { container: string; iconColor: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    container:
      'bg-[#141612]/95 border-[#c8f560]/45 text-[#f7f7fb] shadow-[0_18px_46px_rgba(200,245,96,0.18)]',
    iconColor: 'text-[#c8f560]',
    Icon: CheckCircle2
  },
  error: {
    container:
      'bg-[#1d1218]/95 border-rose-500/45 text-rose-100 shadow-[0_18px_46px_rgba(244,63,94,0.2)]',
    iconColor: 'text-rose-400',
    Icon: AlertCircle
  },
  info: {
    container:
      'bg-[#151422]/95 border-[#7c6bff]/45 text-[#f7f7fb] shadow-[0_18px_46px_rgba(124,107,255,0.2)]',
    iconColor: 'text-[#a99eff]',
    Icon: Info
  }
};

/**
 * Top-right animated toast stack supporting success, error, and info notifications.
 */
export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-auto pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const type = toast.type ?? 'success';
          const { container, iconColor, Icon } = STYLE_MAP[type];
          return (
            <motion.div
              key={toast.id}
              layout
              role={type === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, x: 72, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 72, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border backdrop-blur-xl px-4 py-3 text-xs sm:text-sm font-semibold ${container}`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(toast.id)}
                className="w-6 h-6 rounded-full hover:bg-white/10 text-[#938ea8] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
