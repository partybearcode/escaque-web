import { useId, type KeyboardEvent } from 'react';
import { TEMAS_TABLERO, type TemaTablero } from '@/components/board/temasTablero';
import { Icon } from '@/components/ui/Icon';
import styles from './SelectorTema.module.css';

interface SelectorTemaProps {
  valor: TemaTablero;
  onCambiar(tema: TemaTablero): void;
}

const TEMAS = Object.keys(TEMAS_TABLERO) as TemaTablero[];

export function SelectorTema({ valor, onCambiar }: SelectorTemaProps) {
  const id = useId();

  function alPulsarTecla(evento: KeyboardEvent) {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    const siguiente = TEMAS[(TEMAS.indexOf(valor) + paso + TEMAS.length) % TEMAS.length];
    onCambiar(siguiente);
    document.getElementById(`${id}-${siguiente}`)?.focus();
  }

  return (
    <div className={styles.bloque}>
      <span id={`${id}-etiqueta`} className={styles.etiqueta}>
        Colores del tablero
      </span>
      <div role="radiogroup" aria-labelledby={`${id}-etiqueta`} className={styles.temas} onKeyDown={alPulsarTecla}>
        {TEMAS.map((tema) => {
          const { nombre, claras, oscuras } = TEMAS_TABLERO[tema];
          const elegido = tema === valor;
          return (
            <button
              key={tema}
              id={`${id}-${tema}`}
              type="button"
              role="radio"
              aria-checked={elegido}
              tabIndex={elegido ? 0 : -1}
              className={elegido ? `${styles.tema} ${styles.elegido}` : styles.tema}
              onClick={() => onCambiar(tema)}
            >
              <span className={styles.muestra} style={{ backgroundImage: `conic-gradient(${oscuras} 0 25%, ${claras} 0 50%, ${oscuras} 0 75%, ${claras} 0)` }} aria-hidden="true">
                {elegido && <Icon name="check" size={18} className={styles.marca} />}
              </span>
              {nombre}
            </button>
          );
        })}
      </div>
    </div>
  );
}
