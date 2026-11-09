import { useId, type KeyboardEvent } from 'react';
import { JUEGOS_PIEZAS, muestraPiezas, type JuegoPiezas } from '@/components/board/juegosPiezas';
import { Icon } from '@/components/ui/Icon';
import styles from './SelectorTema.module.css';

interface SelectorPiezasProps {
  valor: JuegoPiezas;
  onCambiar(juego: JuegoPiezas): void;
}

const JUEGOS = Object.keys(JUEGOS_PIEZAS) as JuegoPiezas[];

export function SelectorPiezas({ valor, onCambiar }: SelectorPiezasProps) {
  const id = useId();

  function alPulsarTecla(evento: KeyboardEvent) {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    const siguiente = JUEGOS[(JUEGOS.indexOf(valor) + paso + JUEGOS.length) % JUEGOS.length];
    onCambiar(siguiente);
    document.getElementById(`${id}-${siguiente}`)?.focus();
  }

  return (
    <div className={styles.bloque}>
      <span id={`${id}-etiqueta`} className={styles.etiqueta}>
        Piezas
      </span>
      <div role="radiogroup" aria-labelledby={`${id}-etiqueta`} className={styles.temas} onKeyDown={alPulsarTecla}>
        {JUEGOS.map((juego) => {
          const elegido = juego === valor;
          return (
            <button
              key={juego}
              id={`${id}-${juego}`}
              type="button"
              role="radio"
              aria-checked={elegido}
              tabIndex={elegido ? 0 : -1}
              className={elegido ? `${styles.tema} ${styles.elegido}` : styles.tema}
              onClick={() => onCambiar(juego)}
            >
              <span className={`${styles.muestra} ${styles.muestraPieza}`} aria-hidden="true">
                <img src={muestraPiezas(juego)} alt="" width={40} height={40} />
                {elegido && <Icon name="check" size={18} className={`${styles.marca} ${styles.marcaEsquina}`} />}
              </span>
              {JUEGOS_PIEZAS[juego].nombre}
            </button>
          );
        })}
      </div>
    </div>
  );
}
