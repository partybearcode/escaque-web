import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './StateMessage.module.css';

interface StateMessageProps {
  icono: IconName;
  titulo: string;
  children?: ReactNode;
  accion?: ReactNode;
}

export function StateMessage({ icono, titulo, children, accion }: StateMessageProps) {
  return (
    <div className={styles.estado}>
      <span className={styles.icono}>
        <Icon name={icono} size={32} />
      </span>
      <h2 className={styles.titulo}>{titulo}</h2>
      {children && <div className={styles.texto}>{children}</div>}
      {accion}
    </div>
  );
}
