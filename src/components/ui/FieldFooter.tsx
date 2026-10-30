import { Icon } from './Icon';
import styles from './Field.module.css';

interface FieldFooterProps {
  id: string;
  error?: string;
  ayuda?: string;
  contador?: string;
}

export function FieldFooter({ id, error, ayuda, contador }: FieldFooterProps) {
  if (!error && !ayuda && !contador) return null;
  return (
    <div className={error || contador ? styles.pie : `${styles.pie} ${styles.soloAyuda}`}>
      <span id={id}>
        {error ? (
          <span className={styles.error}>
            <Icon name="alert" size={16} />
            {error}
          </span>
        ) : (
          ayuda
        )}
      </span>
      {contador && (
        <span className={styles.contador} aria-hidden="true">
          {contador}
        </span>
      )}
    </div>
  );
}
