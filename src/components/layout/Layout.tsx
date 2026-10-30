import { Outlet } from 'react-router-dom';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.app}>
      <main id="contenido" className={styles.principal} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
