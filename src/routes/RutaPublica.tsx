import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function RutaPublica() {
  const { usuario } = useAuth();
  const { state } = useLocation();
  const desde = (state as { desde?: string } | null)?.desde;
  return usuario ? <Navigate to={desde ?? '/inicio'} replace /> : <Outlet />;
}
