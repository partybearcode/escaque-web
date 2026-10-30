import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  titulo: string;
  subtitulo?: ReactNode;
  acciones?: ReactNode;
  volverA?: { to: string; texto: string };
}

export function PageHeader({ titulo, subtitulo, acciones, volverA }: PageHeaderProps) {
  return (
    <div className={styles.cabecera}>
      {volverA && (
        <Link to={volverA.to} className={styles.volver}>
          <Icon name="back" size={18} />
          {volverA.texto}
        </Link>
      )}
      <div className={styles.fila}>
        <div>
          <h1>{titulo}</h1>
          {subtitulo && <p className={styles.subtitulo}>{subtitulo}</p>}
        </div>
        {acciones && <div className={styles.acciones}>{acciones}</div>}
      </div>
    </div>
  );
}
