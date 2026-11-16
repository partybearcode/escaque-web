import styles from './Avatar.module.css';

interface AvatarProps {
  nombre: string;
  imagen?: string;
  tamano?: 'normal' | 'mediano' | 'grande';
}

export function Avatar({ nombre, imagen, tamano = 'normal' }: AvatarProps) {
  const clases = tamano === 'normal' ? styles.avatar : `${styles.avatar} ${styles[tamano]}`;
  if (imagen) return <img className={clases} src={imagen} alt="" width={34} height={34} decoding="async" />;
  return (
    <span className={clases} aria-hidden="true">
      {nombre.slice(0, 2).toUpperCase()}
    </span>
  );
}
