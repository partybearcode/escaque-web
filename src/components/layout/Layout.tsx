import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.app}>
      <Header />
      <main id="contenido" className={styles.principal} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
