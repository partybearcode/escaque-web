import { useCallback, useEffect, useState } from 'react';
import type { Pagina } from '@/types';

interface EstadoPaginas<T> {
  elementos: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
  cargando: boolean;
  error: string | null;
}

function mensajeDe(error: unknown) {
  return error instanceof Error ? error.message : 'No se han podido cargar los datos.';
}

export function usePaginas<T>(cargarPagina: (pagina: number) => Promise<Pagina<T>>) {
  const [estado, setEstado] = useState<EstadoPaginas<T>>({ elementos: [], pagina: -1, totalPaginas: 1, total: 0, cargando: true, error: null });

  const pedir = useCallback(
    (pagina: number) =>
      cargarPagina(pagina)
        .then((resultado) =>
          setEstado((actual) => ({
            elementos: pagina === 0 ? resultado.contenido : [...actual.elementos, ...resultado.contenido],
            pagina: resultado.pagina,
            totalPaginas: resultado.totalPaginas,
            total: resultado.total,
            cargando: false,
            error: null,
          })),
        )
        .catch((error: unknown) => setEstado((actual) => ({ ...actual, cargando: false, error: mensajeDe(error) }))),
    [cargarPagina],
  );

  useEffect(() => {
    pedir(0);
  }, [pedir]);

  function cargarMas() {
    setEstado((actual) => ({ ...actual, cargando: true, error: null }));
    pedir(estado.pagina + 1);
  }

  function cambiar(transformar: (elementos: T[]) => T[], diferencia = 0) {
    setEstado((actual) => ({ ...actual, elementos: transformar(actual.elementos), total: actual.total + diferencia }));
  }

  return { ...estado, hayMas: estado.pagina + 1 < estado.totalPaginas, cargarMas, cambiar };
}
