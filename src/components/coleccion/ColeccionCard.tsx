import { Link } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Icon } from '@/components/ui/Icon';
import { DIFICULTADES } from '@/data/dificultades';
import { useTemas } from '@/hooks/useTemas';
import type { Coleccion } from '@/types';
import { progresoColeccion } from '@/utils/progreso';
import styles from './ColeccionCard.module.css';

export function ColeccionCard({ coleccion, vistaPrevia }: { coleccion: Coleccion; vistaPrevia?: boolean }) {
  const { id, nombre, descripcion, numPuzzles, dificultad, tema, fenPortada } = coleccion;
  const { nombreTema } = useTemas();
  const nivel = DIFICULTADES[dificultad];
  const { porcentaje } = progresoColeccion(coleccion);
  const etiqueta = coleccion.local ? 'Solo en este navegador' : coleccion.publica ? nombreTema(tema) : 'Privada';

  return (
    <article className={styles.tarjeta}>
      <div className={styles.portada}>
        <div className={styles.tablero}>{fenPortada ? <MiniTablero fen={fenPortada} /> : <Icon name="grid" size={48} />}</div>
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.insignias}>
          <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
          {etiqueta && <Badge>{etiqueta}</Badge>}
        </div>
        <h3 className={styles.titulo}>
          {vistaPrevia ? (
            nombre
          ) : (
            <Link to={`/coleccion/${id}`} className={styles.enlace}>
              {nombre}
            </Link>
          )}
        </h3>
        <p className={styles.descripcion}>{descripcion}</p>
        <div className={styles.meta}>
          <span className={styles.dato}>
            <Icon name="grid" size={16} />
            {numPuzzles} puzzles
          </span>
          <span className={styles.porcentaje}>{porcentaje} %</span>
        </div>
        <BarraProgreso valor={porcentaje} etiqueta={`Progreso en ${nombre}`} />
        <p className={styles.resumenMovil}>
          {numPuzzles} puzzles{etiqueta && ` - ${etiqueta}`}
        </p>
        <p className={styles.estadoMovil}>
          <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
          <span>{porcentaje > 0 ? `${porcentaje} % hecho` : 'Nueva'}</span>
        </p>
      </div>
      <Icon name="chevron" className={styles.flecha} />
    </article>
  );
}
