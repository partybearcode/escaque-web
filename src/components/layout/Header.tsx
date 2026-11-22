import { Link, NavLink } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/context/AuthContext';
import { useAjustes } from '@/context/AjustesContext';
import { DIFICULTADES } from '@/data/dificultades';
import { BotonCerrarSesion } from './BotonCerrarSesion';
import { Logo } from './Logo';
import { textoDias } from '@/utils/tiempo';
import styles from './Header.module.css';

const claseEnlace = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.enlace} ${styles.activo}` : styles.enlace);

export function Header() {
  const { usuario } = useAuth();
  const { ajustes, alternarModoOscuro } = useAjustes();

  const enlaces: { to: string; texto: string; corto?: string }[] = [
    { to: '/inicio', texto: 'Inicio' },
    { to: '/explorar', texto: 'Explorar' },
    { to: '/jugar', texto: 'Jugar' },
    { to: '/mis-colecciones', texto: 'Mis colecciones', corto: 'Colecciones' },
    ...(usuario ? [{ to: '/perfil', texto: 'Perfil' }] : []),
    { to: '/ayuda', texto: 'Ayuda' },
  ];

  return (
    <header className={styles.cabecera}>
      <nav className={styles.barra} aria-label="Principal">
        <Link to="/inicio" className={styles.marca} aria-label="Escaque, ir al inicio">
          <Logo />
        </Link>

        <ul className={styles.enlaces}>
          {enlaces.map(({ to, texto, corto }) => (
            <li key={to}>
              <NavLink to={to} className={claseEnlace}>
                {corto ? (
                  <>
                    <span className={styles.largo}>{texto}</span>
                    <span className={styles.corto}>{corto}</span>
                  </>
                ) : (
                  texto
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={styles.acciones}>
          {usuario && (
            <div className={styles.datos}>
              <span className={styles.racha} title="Racha de días seguidos">
                <Icon name="fire" size={18} /> {textoDias(usuario.racha)}
              </span>
              <span className={styles.nivel}>
                <Icon name="star" size={16} /> Nivel {DIFICULTADES[usuario.nivelElegido].nombre.toLowerCase()}
              </span>
            </div>
          )}
          <button
            type="button"
            className={styles.botonIcono}
            onClick={alternarModoOscuro}
            aria-label={ajustes.modoOscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
            title={ajustes.modoOscuro ? 'Modo claro' : 'Modo oscuro'}
          >
            <Icon name={ajustes.modoOscuro ? 'sun' : 'moon'} />
          </button>
          <NavLink to="/ajustes" className={styles.botonIcono} aria-label="Ajustes de accesibilidad" title="Ajustes">
            <Icon name="settings" />
          </NavLink>
          {usuario ? (
            <>
              <NavLink to="/perfil" className={styles.usuario} aria-label={`Mi perfil, ${usuario.nombreUsuario}`}>
                <Avatar nombre={usuario.nombreUsuario} />
                <span>{usuario.nombreUsuario}</span>
              </NavLink>
              <BotonCerrarSesion soloIcono className={`${styles.botonIcono} ${styles.salir}`} />
            </>
          ) : (
            <div className={styles.cuenta}>
              <ButtonLink to="/login" variant="secundario" pequeno>
                Iniciar sesión
              </ButtonLink>
              <ButtonLink to="/registro" pequeno className={styles.soloAncho}>
                Crear cuenta
              </ButtonLink>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
