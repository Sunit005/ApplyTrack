import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-navy-900 dark:border-emerald-800/70 dark:bg-navy-900 dark:text-slate-100',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    container: 'border-rose-200 bg-white text-navy-900 dark:border-rose-800/70 dark:bg-navy-900 dark:text-slate-100',
    icon: XCircle,
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  info: {
    container: 'border-sky-200 bg-white text-navy-900 dark:border-sky-800/70 dark:bg-navy-900 dark:text-slate-100',
    icon: Info,
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
};

const ToastContainer = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((item) => {
        const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={item.id}
            className={`animate-modal-in pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${style.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
            <p className="flex-1 text-sm font-medium leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
