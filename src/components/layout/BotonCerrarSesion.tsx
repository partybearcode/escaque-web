import { startTransition, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export function BotonCerrarSesion({ soloIcono, className }: { soloIcono?: boolean; className?: string }) {
  const { cerrarSesion } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [preguntando, setPreguntando] = useState(false);

  function salir() {
    startTransition(() => {
      navigate('/', { replace: true });
      cerrarSesion();
    });
    mostrar('Has cerrado la sesión. Hasta pronto.', 'info');
  }

  return (
    <>
      {soloIcono ? (
        <button type="button" className={className} onClick={() => setPreguntando(true)} aria-label="Cerrar sesión" title="Cerrar sesión">
          <Icon name="logout" />
        </button>
      ) : (
        <Button variant="secundario" icon="logout" onClick={() => setPreguntando(true)}>
          Cerrar sesión
        </Button>
      )}
      <ConfirmDialog
        abierto={preguntando}
        titulo="¿Cerrar la sesión?"
        mensaje="Tendrás que volver a escribir tu correo y tu contraseña para entrar."
        textoConfirmar="Cerrar sesión"
        icono="logout"
        onConfirmar={salir}
        onCancelar={() => setPreguntando(false)}
      />
    </>
  );
}
