import type { InputHTMLAttributes } from 'react';
import styles from './Field.module.css';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  ayuda?: string;
}

export function Checkbox({ label, ayuda, ...resto }: CheckboxProps) {
  return (
    <label className={styles.check}>
      <input type="checkbox" {...resto} />
      <span className={styles.checkTexto}>
        <span>{label}</span>
        {ayuda && <span className={styles.checkAyuda}>{ayuda}</span>}
      </span>
    </label>
  );
}
