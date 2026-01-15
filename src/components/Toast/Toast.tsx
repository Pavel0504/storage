import { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { ToastMessage, ToastType } from '../../types';

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

export default function Toast({ toast, onClose }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, toast.duration);

      return () => clearTimeout(timer);
    }
  }, [toast.duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(toast.id);
    }, 200);
  };

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const colors = {
    success: 'bg-success',
    error: 'bg-error',
    warning: 'bg-warning',
    info: 'bg-info',
  };

  const Icon = icons[toast.type];

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg shadow-xl border-2 min-w-[320px] max-w-md
        bg-bg-elevated
        ${isExiting ? 'animate-fade-out' : 'animate-slide-in-up'}
      `}
      style={{
        borderColor: `var(--${toast.type})`,
      }}
    >
      <div className={`${colors[toast.type]} p-1.5 rounded-full flex-shrink-0`}>
        <Icon size={20} className="text-text-inverse" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-text-primary text-sm font-medium leading-tight">
          {toast.message}
        </p>
        {toast.action && (
          <button
            onClick={toast.action.onClick}
            className="mt-2 text-sm font-semibold text-accent-primary hover:text-accent-hover transition-colors"
          >
            {toast.action.label}
          </button>
        )}
      </div>

      <button
        onClick={handleClose}
        className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors flex-shrink-0"
        aria-label="Закрыть"
      >
        <X size={18} />
      </button>
    </div>
  );
}
