import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAjustes } from '@/context/AjustesContext';
import styles from './PasoAutomatico.module.css';

const ESPERA_MS = 3000;

export function PasoAutomatico({ destino }: { destino: string }) {
  const { ajustes } = useAjustes();
  const navigate = useNavigate();
  const [cancelado, setCancelado] = useState(false);
  const activo = ajustes.siguienteAutomatico && !cancelado;

  useEffect(() => {
    if (!activo) return;
    const id = window.setTimeout(() => navigate(destino), ESPERA_MS);
    return () => window.clearTimeout(id);
  }, [activo, destino, navigate]);

  if (!activo) return null;
  return (
    <div className={styles.aviso} role="status">
      <span>Pasamos al siguiente puzzle en 3 segundos.</span>
      <button type="button" className={styles.boton} onClick={() => setCancelado(true)}>
        Quedarme aquí
      </button>
      <span className={styles.barra} style={{ animationDuration: `${ESPERA_MS}ms` }} aria-hidden="true" />
    </div>
  );
}
