import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { useEstadoServidor } from '@/hooks/useEstadoServidor';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { comprobarServidor } from '@/services/api';
import { BarraApp } from './BarraApp';
import { BarraInferior } from './BarraInferior';
import { CargandoPagina } from './CargandoPagina';
import { ErrorBoundary } from './ErrorBoundary';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './Layout.module.css';

const TIENEN_TABLERO = ['/puzzle', '/jugar'];
const SIN_PIE = [...TIENEN_TABLERO, '/login', '/registro'];

export function Layout() {
  const enLinea = useOnlineStatus();
  const servidor = useEstadoServidor();
  const [reintentando, setReintentando] = useState(false);
  const { pathname } = useLocation();
  const conTablero = TIENEN_TABLERO.some((ruta) => pathname.startsWith(ruta));
  const conPie = !SIN_PIE.some((ruta) => pathname.startsWith(ruta));

  async function reintentar() {
    setReintentando(true);
    await comprobarServidor();
    setReintentando(false);
  }

  return (
    <div className={styles.app}>
      <a href="#contenido" className={styles.saltar}>
        Saltar al contenido
      </a>
      <Header />
      <BarraApp />
      {!enLinea && (
        <div className={styles.sinConexion} role="status">
          <Icon name="wifiOff" size={18} />
          Te has quedado sin conexión. Puedes ver lo que ya habías abierto y jugar las colecciones guardadas en este navegador.
        </div>
      )}
      {enLinea && servidor === 'caido' && (
        <div className={styles.sinConexion} role="alert">
          <Icon name="alert" size={18} />
          No podemos conectar con el servidor. Las colecciones guardadas en este navegador siguen funcionando.
          <button type="button" className={styles.reintentar} onClick={reintentar} disabled={reintentando}>
            {reintentando ? 'Comprobando' : 'Reintentar'}
          </button>
        </div>
      )}
      <main id="contenido" className={conTablero ? `${styles.principal} ${styles.conTablero}` : styles.principal} tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<CargandoPagina />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      {conPie && <Footer />}
      <BarraInferior />
    </div>
  );
}
