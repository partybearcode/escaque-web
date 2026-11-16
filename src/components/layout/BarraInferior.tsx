import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useAuth } from '@/context/AuthContext';
import styles from './BarraInferior.module.css';

export function BarraInferior() {
  const { usuario } = useAuth();

  const pestanas: { to: string; texto: string; icono: IconName }[] = [
    { to: '/inicio', texto: 'Inicio', icono: 'home' },
    { to: '/explorar', texto: 'Explorar', icono: 'search' },
    { to: '/jugar', texto: 'Jugar', icono: 'play' },
    { to: '/mis-colecciones', texto: 'Colecciones', icono: 'colecciones' },
    usuario ? { to: '/perfil', texto: 'Perfil', icono: 'user' } : { to: '/login', texto: 'Entrar', icono: 'user' },
  ];

  return (
    <nav className={styles.barra} aria-label="Pestañas">
      <ul className={styles.lista}>
        {pestanas.map(({ to, texto, icono }) => (
          <li key={to}>
            <NavLink to={to} className={({ isActive }) => (isActive ? `${styles.pestana} ${styles.activa}` : styles.pestana)}>
              <span className={styles.icono}>
                <Icon name={icono} size={22} />
              </span>
              {texto}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
