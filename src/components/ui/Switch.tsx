import { useId } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Switch.module.css';

interface SwitchProps {
  label: string;
  descripcion: string;
  icono?: IconName;
  activado: boolean;
  onCambiar(valor: boolean): void;
}

export function Switch({ label, descripcion, icono, activado, onCambiar }: SwitchProps) {
  const id = useId();
  return (
    <div className={styles.fila}>
      {icono && <Icon name={icono} size={22} className={styles.icono} />}
      <div className={styles.textos}>
        <span id={`${id}-etiqueta`} className={styles.etiqueta}>
          {label}
        </span>
        <span id={`${id}-descripcion`} className={styles.descripcion}>
          {descripcion}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={activado}
        aria-labelledby={`${id}-etiqueta`}
        aria-describedby={`${id}-descripcion`}
        className={`${styles.interruptor} ${activado ? styles.activado : ''}`}
        onClick={() => onCambiar(!activado)}
      >
        <span className={styles.bola} />
      </button>
    </div>
  );
}
