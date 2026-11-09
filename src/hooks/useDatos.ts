import { useCallback, useEffect, useState } from 'react';

interface EstadoDatos<T> {
  datos: T | null;
  error: string | null;
  cargando: boolean;
}

function mensajeDe(error: unknown) {
  return error instanceof Error ? error.message : 'No se han podido cargar los datos.';
}

export function useDatos<T>(cargar: () => Promise<T>) {
  const [estado, setEstado] = useState<EstadoDatos<T>>({ datos: null, error: null, cargando: true });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    cargar()
      .then((datos) => vigente && setEstado({ datos, error: null, cargando: false }))
      .catch((error: unknown) => vigente && setEstado({ datos: null, error: mensajeDe(error), cargando: false }));
    return () => {
      vigente = false;
    };
  }, [cargar, intento]);

  const recargar = useCallback(() => {
    setEstado((actual) => ({ ...actual, error: null, cargando: true }));
    setIntento((n) => n + 1);
  }, []);

  return { ...estado, recargar };
}
