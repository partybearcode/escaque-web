import { startTransition, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export function useEliminarCuenta(alFallar: () => void) {
  const { cerrarSesion, eliminarCuenta } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [borrando, setBorrando] = useState(false);

  async function eliminar() {
    setBorrando(true);
    try {
      await eliminarCuenta();
      startTransition(() => {
        navigate('/', { replace: true });
        cerrarSesion();
      });
      mostrar('Tu cuenta se ha eliminado.', 'info');
    } catch (error) {
      alFallar();
      mostrar((error as Error).message, 'error');
    } finally {
      setBorrando(false);
    }
  }

  return { eliminar, borrando };
}
