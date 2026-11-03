import { useEffect, useSyncExternalStore } from 'react';
import { comprobarServidor, servidor, type EstadoServidor } from '@/services/api';

export function useEstadoServidor(): EstadoServidor {
  const estado = useSyncExternalStore(servidor.suscribirse, servidor.estado, servidor.estado);

  useEffect(() => {
    void comprobarServidor();
  }, []);

  useEffect(() => {
    if (estado !== 'caido') return;
    const reintentar = () => void comprobarServidor();
    const intervalo = window.setInterval(reintentar, 30000);
    window.addEventListener('online', reintentar);
    window.addEventListener('focus', reintentar);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener('online', reintentar);
      window.removeEventListener('focus', reintentar);
    };
  }, [estado]);

  return estado;
}
