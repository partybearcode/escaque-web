import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import styles from './Modal.module.css';

interface ModalProps {
  abierto: boolean;
  titulo: string;
  alerta?: boolean;
  idDescripcion?: string;
  children: ReactNode;
  onCerrar(): void;
}

export function Modal({ abierto, titulo, alerta, idDescripcion, children, onCerrar }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal?.();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      className={styles.dialogo}
      role={alerta ? 'alertdialog' : undefined}
      aria-labelledby={idTitulo}
      aria-describedby={idDescripcion}
      onCancel={(evento) => {
        evento.preventDefault();
        onCerrar();
      }}
    >
      <div className={styles.cabecera}>
        <h2 id={idTitulo} className={styles.titulo}>
          {titulo}
        </h2>
        {!alerta && (
          <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar">
            <Icon name="close" />
          </button>
        )}
      </div>
      {abierto && children}
    </dialog>
  );
}
