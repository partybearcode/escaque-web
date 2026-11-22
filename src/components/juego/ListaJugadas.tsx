import { useEffect, useRef } from 'react';
import type { Move } from 'chess.js';
import { sanEnEspanol } from '@/utils/ajedrez';
import { CALIFICACIONES, type Calificacion } from '@/utils/revision';
import styles from './ListaJugadas.module.css';

interface ListaJugadasProps {
  historial: Move[];
  vista: number | null;
  blancasEmpiezan: boolean;
  calificaciones?: Record<number, Calificacion>;
  alVer(indice: number | null): void;
}

interface Turno {
  numero: number;
  blancas: number | null;
  negras: number | null;
}

function agruparPorTurno(total: number, blancasEmpiezan: boolean): Turno[] {
  const desfase = blancasEmpiezan ? 0 : 1;
  const turnos: Turno[] = [];
  for (let indice = 0; indice < total; indice++) {
    const posicion = indice + desfase;
    const fila = Math.floor(posicion / 2);
    turnos[fila] ??= { numero: fila + 1, blancas: null, negras: null };
    if (posicion % 2 === 0) turnos[fila].blancas = indice;
    else turnos[fila].negras = indice;
  }
  return turnos;
}

export function ListaJugadas({ historial, vista, blancasEmpiezan, calificaciones = {}, alVer }: ListaJugadasProps) {
  const lista = useRef<HTMLOListElement>(null);
  const actual = vista ?? historial.length - 1;

  useEffect(() => {
    const caja = lista.current;
    const jugada = caja?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!caja || !jugada) return;
    const marco = caja.getBoundingClientRect();
    const hueco = jugada.getBoundingClientRect();
    caja.scrollTop += hueco.top - marco.top - (marco.height - hueco.height) / 2;
    caja.scrollLeft += hueco.left - marco.left - (marco.width - hueco.width) / 2;
  }, [actual]);

  function boton(indice: number | null) {
    if (indice === null) return <span className={styles.hueco}>...</span>;
    const calificacion = calificaciones[indice];
    const simbolo = calificacion && CALIFICACIONES[calificacion].simbolo;
    return (
      <button
        type="button"
        className={indice === actual ? `${styles.jugada} ${styles.actual}` : styles.jugada}
        aria-current={indice === actual}
        onClick={() => alVer(indice === historial.length - 1 ? null : indice)}
      >
        {sanEnEspanol(historial[indice].san)}
        {simbolo && (
          <span className={`${styles.marca} ${styles[calificacion]}`}>
            {simbolo}
            <span className="visually-hidden">, {CALIFICACIONES[calificacion].nombre.toLowerCase()}</span>
          </span>
        )}
      </button>
    );
  }

  return (
    <ol className={styles.lista} ref={lista} aria-label="Jugadas de la partida">
      {historial.length === 0 && <li className={styles.vacia}>Todavía no hay jugadas</li>}
      {agruparPorTurno(historial.length, blancasEmpiezan).map(({ numero, blancas, negras }) => (
        <li key={numero} className={styles.turno}>
          <span className={styles.numero}>{numero}.</span>
          {boton(blancas)}
          {negras !== null && boton(negras)}
        </li>
      ))}
    </ol>
  );
}
