import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToasts, type ToastTone } from '../lib/store';
import { useI18n } from '../lib/i18n';
import { EASE_OUT } from '../lib/motion';

const ICONS: Record<ToastTone, typeof Info> = {
  default: Info,
  success: CheckCircle2,
  error: XCircle,
};

const LIFETIME_MS = 2600;

function ToastItem({ id, message, tone }: { id: number; message: string; tone: ToastTone }) {
  const dismiss = useToasts((s) => s.dismiss);
  const { t } = useI18n();
  const Icon = ICONS[tone];

  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(id), LIFETIME_MS);
    return () => window.clearTimeout(timer);
  }, [dismiss, id]);

  return (
    <motion.li
      layout
      className={`toast toast-${tone}`}
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.32, ease: EASE_OUT } }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.18 } }}
    >
      <Icon size={18} aria-hidden="true" />
      <span>{message}</span>
      <button className="toast-x" onClick={() => dismiss(id)} aria-label={t('cl')}>
        <X size={14} aria-hidden="true" />
      </button>
    </motion.li>
  );
}

/** Bottom-corner stack of transient confirmations. */
export function Toasts() {
  const toasts = useToasts((s) => s.toasts);

  return (
    <ul className="toasts" aria-live="polite" aria-atomic="false">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} {...toast} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
