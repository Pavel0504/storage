import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { ToastMessage, ToastType, ToastAction } from '../types';
import ToastContainer from '../components/Toast/ToastContainer';

interface ToastContextType {
  showToast: (
    type: ToastType,
    message: string,
    duration?: number,
    action?: ToastAction
  ) => string;
  hideToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (
      type: ToastType,
      message: string,
      duration: number = 5000,
      action?: ToastAction
    ): string => {
      const id = Math.random().toString(36).substring(7);
      const toast: ToastMessage = {
        id,
        type,
        message,
        duration,
        action,
      };

      setToasts((prev) => [...prev, toast]);
      return id;
    },
    []
  );

  const hideToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast, clearToasts }}>
      {children}
      <ToastContainer toasts={toasts} onClose={hideToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
