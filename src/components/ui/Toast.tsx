import { Icon } from './Icon';
import styles from './Toast.module.css';

export type ToastTipo = 'exito' | 'error' | 'info';

export interface ToastData {
  id: number;
  mensaje: string;
  tipo: ToastTipo;
}

interface ToastListProps {
  toasts: ToastData[];
  onCerrar(id: number): void;
}

export function ToastList({ toasts, onCerrar }: ToastListProps) {
  return (
    <div className={styles.zona} aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`${styles.toast} ${styles[toast.tipo]}`} role={toast.tipo === 'error' ? 'alert' : 'status'}>
          <Icon name={toast.tipo === 'error' ? 'alert' : toast.tipo === 'info' ? 'info' : 'check'} />
          <span className={styles.mensaje}>{toast.mensaje}</span>
          <button type="button" className={styles.cerrar} onClick={() => onCerrar(toast.id)} aria-label="Cerrar aviso">
            <Icon name="close" size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
