import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Spinner } from '@/components/ui/Spinner';
import styles from './CargaMotor.module.css';

interface CargaMotorProps {
  progreso: number | null;
  nombre: string;
}

export function CargaMotor({ progreso, nombre }: CargaMotorProps) {
  const porcentaje = Math.round((progreso ?? 0) * 100);
  return (
    <div className={styles.carga} role="status">
      <Spinner />
      <p className={styles.texto}>
        Preparando a {nombre}
        {progreso !== null && progreso < 1 ? `: ${porcentaje} %` : ''}
      </p>
      {progreso !== null && (
        <div className={styles.barra}>
          <BarraProgreso valor={porcentaje} etiqueta="Descarga del rival" />
        </div>
      )}
      <p className={styles.nota}>La primera vez se descarga el motor. Después queda guardado y funciona sin conexión.</p>
    </div>
  );
}
