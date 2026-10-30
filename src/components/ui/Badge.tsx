import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeTono = 'verde' | 'dorado' | 'azul' | 'gris';

export function Badge({ tono = 'gris', children }: { tono?: BadgeTono; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tono]}`}>{children}</span>;
}
