import styles from './Avatar.module.css';

interface AvatarProps {
  nombre: string;
  grande?: boolean;
}

export function Avatar({ nombre, grande }: AvatarProps) {
  return (
    <span className={grande ? `${styles.avatar} ${styles.grande}` : styles.avatar} aria-hidden="true">
      {nombre.slice(0, 2).toUpperCase()}
    </span>
  );
}
