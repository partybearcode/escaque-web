import { useId } from 'react';
import { Button } from './Button';
import type { IconName } from './Icon';
import { Modal } from './Modal';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  cargando?: boolean;
  icono?: IconName;
  onConfirmar(): void;
  onCancelar(): void;
}

export function ConfirmDialog({ abierto, titulo, mensaje, textoConfirmar, cargando, icono = 'trash', onConfirmar, onCancelar }: ConfirmDialogProps) {
  const idMensaje = useId();

  return (
    <Modal abierto={abierto} titulo={titulo} alerta idDescripcion={idMensaje} onCerrar={onCancelar}>
      <p id={idMensaje}>{mensaje}</p>
      <div className={styles.acciones}>
        <Button variant="secundario" onClick={onCancelar} autoFocus>
          Cancelar
        </Button>
        <Button variant="peligro" icon={icono} onClick={onConfirmar} cargando={cargando}>
          {textoConfirmar}
        </Button>
      </div>
    </Modal>
  );
}
