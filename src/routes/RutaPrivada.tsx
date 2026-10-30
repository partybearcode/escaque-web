import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function RutaPrivada() {
  const { usuario } = useAuth();
  const { pathname } = useLocation();
  if (!usuario) return <Navigate to="/login" replace state={{ desde: pathname, motivo: 'privada' }} />;
  return <Outlet />;
}

export function RutaInvitado() {
  const { usuario } = useAuth();
  return usuario ? <Navigate to="/perfil" replace /> : <Outlet />;
}
