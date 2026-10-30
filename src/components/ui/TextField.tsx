import { useId, useState, type InputHTMLAttributes } from 'react';
import { FieldFooter } from './FieldFooter';
import { Icon, type IconName } from './Icon';
import styles from './Field.module.css';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
  ayuda?: string;
  icono?: IconName;
  correcto?: boolean;
}

export function TextField({ label, name, error, ayuda, icono, correcto, required, type = 'text', className, ...resto }: TextFieldProps) {
  const id = useId();
  const [verContrasena, setVerContrasena] = useState(false);
  const esContrasena = type === 'password';
  const idPie = `${id}-pie`;
  const clasesInput = [styles.input, icono && styles.conIcono, (esContrasena || correcto) && styles.conBoton, correcto && !error && styles.correcto];

  return (
    <div className={[styles.campo, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.etiqueta}>
        {label}
        {required && <span className={styles.obligatorio} aria-hidden="true">*</span>}
      </label>
      <div className={styles.control}>
        {icono && <Icon name={icono} size={18} className={styles.iconoInicio} />}
        <input
          id={id}
          name={name}
          type={esContrasena && verContrasena ? 'text' : type}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || ayuda ? idPie : undefined}
          className={clasesInput.filter(Boolean).join(' ')}
          {...resto}
        />
        {esContrasena ? (
          <button
            type="button"
            className={styles.botonInterno}
            onClick={() => setVerContrasena((v) => !v)}
            aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={verContrasena}
          >
            <Icon name={verContrasena ? 'eyeOff' : 'eye'} />
          </button>
        ) : (
          correcto && !error && <Icon name="checkCircle" size={20} className={styles.iconoCorrecto} />
        )}
      </div>
      <FieldFooter id={idPie} error={error} ayuda={ayuda} />
    </div>
  );
}
