import { Outlet } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { BarraInferior } from './BarraInferior';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './Layout.module.css';

export function Layout() {
  const enLinea = useOnlineStatus();

  return (
    <div className={styles.app}>
      <Header />
      {!enLinea && (
        <div className={styles.sinConexion} role="status">
          <Icon name="wifiOff" size={18} />
          Te has quedado sin conexión. Puedes seguir navegando por lo que ya has visto; los cambios se guardan en este equipo.
        </div>
      )}
      <main id="contenido" className={styles.principal} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <BarraInferior />
    </div>
  );
}
