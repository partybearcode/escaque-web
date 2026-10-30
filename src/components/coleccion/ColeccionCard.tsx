import { Link } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Icon } from '@/components/ui/Icon';
import { DIFICULTADES } from '@/data/dificultades';
import { nombreTema } from '@/data/colecciones';
import type { Coleccion } from '@/types';
import { clavePuzzle, leerProgreso } from '@/utils/progreso';
import styles from './ColeccionCard.module.css';

export function ColeccionCard({ coleccion }: { coleccion: Coleccion }) {
  const { id, nombre, descripcion, puzzles, numPuzzles, dificultad, tema } = coleccion;
  const nivel = DIFICULTADES[dificultad];
  const { resueltos } = leerProgreso();
  const hechos = puzzles.filter((_, i) => resueltos.includes(clavePuzzle(id, i + 1))).length;
  const porcentaje = Math.round((hechos / puzzles.length) * 100);

  return (
    <article className={styles.tarjeta}>
      <div className={styles.portada}>
        <MiniTablero fen={puzzles[0].fen} ancho={136} />
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.insignias}>
          <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
          <Badge>{nombreTema(tema)}</Badge>
        </div>
        <h3 className={styles.titulo}>
          <Link to={`/coleccion/${id}`} className={styles.enlace}>
            {nombre}
          </Link>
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
          {numPuzzles} puzzles - {nombreTema(tema)}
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
