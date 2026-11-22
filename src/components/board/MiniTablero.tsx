import type { CSSProperties } from 'react';
import { useJuegoPiezas, useTemaTablero } from '@/context/AjustesContext';
import { turnoDe } from '@/utils/turno';
import { JUEGOS_PIEZAS, type JuegoPiezas } from './juegosPiezas';
import { TEMAS_TABLERO, type TemaTablero } from './temasTablero';
import styles from './MiniTablero.module.css';

interface MiniTableroProps {
  fen: string;
  ancho?: number;
  tema?: TemaTablero;
  piezas?: JuegoPiezas;
}

function casillasDe(fen: string): (string | null)[] {
  return fen
    .split(' ')[0]
    .split('/')
    .flatMap((fila) =>
      [...fila].flatMap((simbolo) =>
        /\d/.test(simbolo) ? Array<null>(Number(simbolo)).fill(null) : [`${simbolo === simbolo.toUpperCase() ? 'w' : 'b'}${simbolo.toUpperCase()}`],
      ),
    );
}

export function MiniTablero({ fen, ancho, tema, piezas }: MiniTableroProps) {
  const temaElegido = useTemaTablero();
  const juegoElegido = useJuegoPiezas();
  const colores = TEMAS_TABLERO[tema ?? temaElegido] ?? TEMAS_TABLERO.escaque;
  const juego = piezas ?? juegoElegido;
  const carpeta = JUEGOS_PIEZAS[juego] ? juego : 'clasicas';
  const casillas = casillasDe(fen);
  const ordenadas = turnoDe(fen) === 'black' ? [...casillas].reverse() : casillas;
  const estilo = { width: ancho ?? '100%', '--claras': colores.claras, '--oscuras': colores.oscuras } as CSSProperties;

  return (
    <div className={styles.tablero} style={estilo} aria-hidden="true">
      {ordenadas.map((pieza, indice) => {
        if (!pieza) return null;
        const posicion = { '--fila': Math.floor(indice / 8), '--columna': indice % 8 } as CSSProperties;
        return carpeta === 'clasicas' ? (
          <span key={indice} className={`${styles.pieza} ${styles[pieza]}`} style={posicion} />
        ) : (
          <img key={indice} className={styles.pieza} src={`/piezas/${carpeta}/${pieza}.svg`} alt="" draggable={false} style={posicion} />
        );
      })}
    </div>
  );
}
