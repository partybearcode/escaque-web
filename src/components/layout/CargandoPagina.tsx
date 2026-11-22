import { Spinner } from '@/components/ui/Spinner';
import styles from './Layout.module.css';

export function CargandoPagina() {
  return (
    <div className={styles.cargandoPagina} role="status">
      <Spinner />
      <span className="visually-hidden">Cargando la página</span>
    </div>
  );
}
