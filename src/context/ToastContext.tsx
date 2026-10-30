import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { ToastList, type ToastData, type ToastTipo } from '@/components/ui/Toast';

interface ToastContextValue {
  mostrar(mensaje: string, tipo?: ToastTipo): void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const DURACION_MS = 4500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const cerrar = useCallback((id: number) => {
    setToasts((lista) => lista.filter((toast) => toast.id !== id));
  }, []);

  const mostrar = useCallback(
    (mensaje: string, tipo: ToastTipo = 'exito') => {
      const id = Date.now() + Math.random();
      setToasts((lista) => [...lista, { id, mensaje, tipo }]);
      window.setTimeout(() => cerrar(id), DURACION_MS);
    },
    [cerrar],
  );

  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <ToastList toasts={toasts} onCerrar={cerrar} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error('useToast debe usarse dentro de ToastProvider');
  return contexto;
}
