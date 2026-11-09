import { useEffect, useState } from 'react';

export function useRetardo<T>(valor: T, milisegundos = 350): T {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const id = window.setTimeout(() => setRetrasado(valor), milisegundos);
    return () => window.clearTimeout(id);
  }, [valor, milisegundos]);

  return retrasado;
}
