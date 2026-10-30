import { useId, type TextareaHTMLAttributes } from 'react';
import { FieldFooter } from './FieldFooter';
import styles from './Field.module.css';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  name: string;
  value: string;
  maxLength: number;
  error?: string;
  ayuda?: string;
}

export function TextArea({ label, name, error, ayuda, required, value, maxLength, ...resto }: TextAreaProps) {
  const id = useId();
  const idPie = `${id}-pie`;

  return (
    <div className={styles.campo}>
      <label htmlFor={id} className={styles.etiqueta}>
        {label}
        {required && <span className={styles.obligatorio} aria-hidden="true">*</span>}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={idPie}
        className={styles.input}
        {...resto}
      />
      <FieldFooter id={idPie} error={error} ayuda={ayuda} contador={`${value.length} / ${maxLength}`} />
    </div>
  );
}
