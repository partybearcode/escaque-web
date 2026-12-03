import { Link, matchPath, useLocation } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { Logo } from './Logo';
import styles from './BarraApp.module.css';

interface Pantalla {
  titulo: string;
  volver?: string;
  accion?: 'ajustes' | 'ayuda' | 'buscar';
}

const PANTALLAS: Record<string, Pantalla> = {
  '/inicio': { titulo: 'Escaque', accion: 'ajustes' },
  '/explorar': { titulo: 'Explorar', accion: 'ajustes' },
  '/jugar': { titulo: 'Jugar', volver: '/inicio', accion: 'ayuda' },
  '/perfil': { titulo: 'Perfil', accion: 'ajustes' },
  '/mis-colecciones': { titulo: 'Mis colecciones', accion: 'buscar' },
  '/mis-colecciones/nueva': { titulo: 'Nueva colección', volver: '/mis-colecciones', accion: 'ayuda' },
  '/mis-colecciones/importar': { titulo: 'Importar PGN', volver: '/mis-colecciones', accion: 'ayuda' },
  '/admin': { titulo: 'Importar puzzles', volver: '/perfil', accion: 'ayuda' },
  '/admin/logros': { titulo: 'Logros', volver: '/perfil', accion: 'ayuda' },
  '/ayuda': { titulo: 'Ayuda', volver: '/inicio' },
  '/ajustes': { titulo: 'Ajustes', volver: '/inicio', accion: 'ayuda' },
  '/login': { titulo: 'Iniciar sesión', volver: '/inicio', accion: 'ayuda' },
  '/registro': { titulo: 'Crear cuenta', volver: '/login', accion: 'ayuda' },
};

function pantallaDe(ruta: string): Pantalla {
  const puzzle = matchPath('/puzzle/:coleccionId/:numero', ruta);
  if (puzzle) return { titulo: `Puzzle ${puzzle.params.numero}`, volver: `/coleccion/${puzzle.params.coleccionId}`, accion: 'ayuda' };
  const edicion = matchPath('/coleccion/:id/editar', ruta);
  if (edicion) return { titulo: 'Editar colección', volver: `/coleccion/${edicion.params.id}`, accion: 'ayuda' };
  if (matchPath('/coleccion/:id', ruta)) return { titulo: 'Colección', volver: '/explorar', accion: 'ayuda' };
  return PANTALLAS[ruta] ?? { titulo: 'Escaque', volver: '/inicio' };
}

export function BarraApp() {
  const { titulo, volver, accion } = pantallaDe(useLocation().pathname);

  return (
    <header className={styles.barra}>
      {volver ? (
        <Link to={volver} className={styles.boton} aria-label="Volver">
          <Icon name="back" size={24} />
        </Link>
      ) : (
        <Logo conTexto={false} tamano={28} />
      )}
      <p className={styles.titulo}>{titulo}</p>
      {accion === 'ajustes' && (
        <Link to="/ajustes" className={styles.boton} aria-label="Ajustes">
          <Icon name="settings" size={24} />
        </Link>
      )}
      {accion === 'buscar' && (
        <Link to="/explorar" className={styles.boton} aria-label="Buscar colecciones">
          <Icon name="search" size={24} />
        </Link>
      )}
      {accion === 'ayuda' && (
        <Link to="/ayuda" className={styles.boton} aria-label="Ayuda">
          <Icon name="help" size={24} />
        </Link>
      )}
    </header>
  );
}
