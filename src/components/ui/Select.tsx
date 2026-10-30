import { useId, type SelectHTMLAttributes } from 'react';
import { FieldFooter } from './FieldFooter';
import styles from './Field.module.css';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  opciones: { valor: string; texto: string }[];
  ayuda?: string;
  error?: string;
}

export function Select({ label, name, opciones, ayuda, error, required, ...resto }: SelectProps) {
  const id = useId();
  const idPie = `${id}-pie`;

  return (
    <div className={styles.campo}>
      <label htmlFor={id} className={styles.etiqueta}>
        {label}
        {required && <span className={styles.obligatorio} aria-hidden="true">*</span>}
      </label>
      <select
        id={id}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || ayuda ? idPie : undefined}
        className={styles.input}
        {...resto}
      >
        {opciones.map(({ valor, texto }) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
      <FieldFooter id={idPie} error={error} ayuda={ayuda} />
    </div>
  );
}
