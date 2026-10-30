import { Link, NavLink } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { useAjustes } from '@/context/AjustesContext';
import { Logo } from './Logo';
import styles from './Header.module.css';

const ENLACES = [
  { to: '/inicio', texto: 'Inicio' },
  { to: '/explorar', texto: 'Explorar' },
  { to: '/ayuda', texto: 'Ayuda' },
];

const claseEnlace = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.enlace} ${styles.activo}` : styles.enlace);

export function Header() {
  const { ajustes, alternarModoOscuro } = useAjustes();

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

        <div className={styles.acciones}>
          <button
            type="button"
            className={styles.botonIcono}
            onClick={alternarModoOscuro}
            aria-label={ajustes.modoOscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
            title={ajustes.modoOscuro ? 'Modo claro' : 'Modo oscuro'}
          >
            <Icon name={ajustes.modoOscuro ? 'sun' : 'moon'} />
          </button>
        </div>
      </nav>
    </header>
  );
}
