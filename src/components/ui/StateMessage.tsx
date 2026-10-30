import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './StateMessage.module.css';

interface StateMessageProps {
  icono: IconName;
  titulo: string;
  children?: ReactNode;
  accion?: ReactNode;
  nivelTitulo?: 1 | 2;
}

export function StateMessage({ icono, titulo, children, accion, nivelTitulo = 2 }: StateMessageProps) {
  const Titulo = nivelTitulo === 1 ? 'h1' : 'h2';
  return (
    <div className={styles.estado}>
      <span className={styles.icono}>
        <Icon name={icono} size={32} />
      </span>
      <Titulo className={styles.titulo}>{titulo}</Titulo>
      {children && <div className={styles.texto}>{children}</div>}
      {accion}
    </div>
  );
}
