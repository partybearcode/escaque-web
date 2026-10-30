import { seguridadContrasena } from '@/utils/validaciones';
import styles from './MedidorContrasena.module.css';

const TEXTOS = ['', 'Débil', 'Mejorable', 'Buena', 'Muy segura'];

export function MedidorContrasena({ contrasena }: { contrasena: string }) {
  const nivel = seguridadContrasena(contrasena);
  if (!contrasena) return null;
  return (
    <div className={styles.medidor} aria-live="polite">
      <div className={styles.barras} aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`${styles.barra} ${n <= nivel ? styles[`nivel${nivel}`] : ''}`} />
        ))}
      </div>
      <span className={styles.texto}>Seguridad: {TEXTOS[nivel]}</span>
    </div>
  );
}
