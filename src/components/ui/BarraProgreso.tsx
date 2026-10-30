import styles from './BarraProgreso.module.css';

interface BarraProgresoProps {
  valor: number;
  etiqueta: string;
}

export function BarraProgreso({ valor, etiqueta }: BarraProgresoProps) {
  return (
    <div className={styles.barra} role="progressbar" aria-label={etiqueta} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <span className={styles.relleno} style={{ width: `${valor}%` }} />
    </div>
  );
}
