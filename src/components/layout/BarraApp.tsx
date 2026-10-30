import { Link, matchPath, useLocation } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { buscarColeccion } from '@/data/colecciones';
import { Logo } from './Logo';
import styles from './BarraApp.module.css';

interface Pantalla {
  titulo: string;
  volver?: string;
  accion?: 'ajustes' | 'ayuda';
}

const PANTALLAS: Record<string, Pantalla> = {
  '/inicio': { titulo: 'Escaque', accion: 'ajustes' },
  '/explorar': { titulo: 'Explorar', accion: 'ajustes' },
  '/perfil': { titulo: 'Perfil', accion: 'ajustes' },
  '/ayuda': { titulo: 'Ayuda', volver: '/inicio' },
  '/ajustes': { titulo: 'Ajustes', volver: '/inicio', accion: 'ayuda' },
  '/login': { titulo: 'Iniciar sesión', volver: '/inicio', accion: 'ayuda' },
  '/registro': { titulo: 'Crear cuenta', volver: '/login', accion: 'ayuda' },
};

function pantallaDe(ruta: string): Pantalla {
  const puzzle = matchPath('/puzzle/:coleccionId/:numero', ruta);
  if (puzzle) {
    const coleccion = buscarColeccion(Number(puzzle.params.coleccionId));
    if (!coleccion) return { titulo: 'Puzzle', volver: '/explorar' };
    return { titulo: `Puzzle ${puzzle.params.numero} de ${coleccion.puzzles.length}`, volver: `/coleccion/${coleccion.id}`, accion: 'ayuda' };
  }
  const coleccion = matchPath('/coleccion/:id', ruta);
  if (coleccion) return { titulo: buscarColeccion(Number(coleccion.params.id))?.nombre ?? 'Colección', volver: '/explorar', accion: 'ayuda' };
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
      {accion === 'ayuda' && (
        <Link to="/ayuda" className={styles.boton} aria-label="Ayuda">
          <Icon name="help" size={24} />
        </Link>
      )}
    </header>
  );
}
