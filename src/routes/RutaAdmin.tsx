import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { StateMessage } from '@/components/ui/StateMessage';
import { ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export function RutaAdmin() {
  const { usuario } = useAuth();
  const { pathname } = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ desde: pathname, motivo: 'privada' }} />;
  if (usuario.rol !== 'ADMIN') {
    return (
      <StateMessage
        icono="lock"
        titulo="Esta página es solo para administradores"
        nivelTitulo={1}
        accion={
          <ButtonLink to="/mis-colecciones" icon="grid">
            Ir a mis colecciones
          </ButtonLink>
        }
      >
        Puedes importar tus PGN en Mis colecciones. Se guardan en este navegador.
      </StateMessage>
    );
  }
  return <Outlet />;
}
