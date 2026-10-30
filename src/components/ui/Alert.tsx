import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Alert.module.css';

export type AlertTipo = 'exito' | 'error' | 'aviso' | 'info';

const ICONOS: Record<AlertTipo, IconName> = { exito: 'check', error: 'alert', aviso: 'alert', info: 'info' };

interface AlertProps {
  tipo: AlertTipo;
  titulo?: string;
  children: ReactNode;
  accion?: ReactNode;
}

export function Alert({ tipo, titulo, children, accion }: AlertProps) {
  return (
    <div className={`${styles.alert} ${styles[tipo]}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icon name={ICONOS[tipo]} className={styles.icono} />
      <div className={styles.cuerpo}>
        {titulo && <strong className={styles.titulo}>{titulo}</strong>}
        <div>{children}</div>
        {accion && <div className={styles.accion}>{accion}</div>}
      </div>
    </div>
  );
}
