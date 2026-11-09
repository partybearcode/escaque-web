import { useId, type KeyboardEvent } from 'react';
import styles from './ControlSegmentado.module.css';

interface Opcion<T extends string> {
  valor: T;
  texto: string;
}

interface ControlSegmentadoProps<T extends string> {
  label: string;
  descripcion?: string;
  opciones: Opcion<T>[];
  valor: T;
  onCambiar(valor: T): void;
}

export function ControlSegmentado<T extends string>({ label, descripcion, opciones, valor, onCambiar }: ControlSegmentadoProps<T>) {
  const id = useId();
  const indice = opciones.findIndex((opcion) => opcion.valor === valor);

  function alPulsarTecla(evento: KeyboardEvent) {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    const siguiente = opciones[(indice + paso + opciones.length) % opciones.length];
    onCambiar(siguiente.valor);
    document.getElementById(`${id}-${siguiente.valor}`)?.focus();
  }

  return (
    <div className={styles.fila}>
      <div className={styles.textos}>
        <span id={`${id}-etiqueta`} className={styles.etiqueta}>
          {label}
        </span>
        {descripcion && <span className={styles.descripcion}>{descripcion}</span>}
      </div>
      <div role="radiogroup" aria-labelledby={`${id}-etiqueta`} className={styles.grupo} onKeyDown={alPulsarTecla}>
        <span className={styles.indicador} style={{ width: `calc((100% - 8px) / ${opciones.length})`, translate: `${indice * 100}%` }} aria-hidden="true" />
        {opciones.map((opcion) => (
          <button
            key={opcion.valor}
            id={`${id}-${opcion.valor}`}
            type="button"
            role="radio"
            aria-checked={opcion.valor === valor}
            tabIndex={opcion.valor === valor ? 0 : -1}
            className={opcion.valor === valor ? `${styles.opcion} ${styles.elegida}` : styles.opcion}
            onClick={() => onCambiar(opcion.valor)}
          >
            {opcion.texto}
          </button>
        ))}
      </div>
    </div>
  );
}
