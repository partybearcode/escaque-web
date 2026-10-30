import { Link, NavLink } from 'react-router-dom';
import { Logo } from './Logo';
import styles from './Header.module.css';

const ENLACES = [
  { to: '/inicio', texto: 'Inicio' },
  { to: '/explorar', texto: 'Explorar' },
  { to: '/ayuda', texto: 'Ayuda' },
];

const claseEnlace = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.enlace} ${styles.activo}` : styles.enlace);

export function Header() {
  return (
    <header className={styles.cabecera}>
      <nav className={styles.barra} aria-label="Principal">
        <Link to="/inicio" className={styles.marca} aria-label="Escaque, ir al inicio">
          <Logo />
        </Link>

        <ul className={styles.enlaces}>
          {ENLACES.map(({ to, texto }) => (
            <li key={to}>
              <NavLink to={to} className={claseEnlace}>
                {texto}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
