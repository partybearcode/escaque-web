import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import type { usePaginas } from '@/hooks/usePaginas';
import type { Coleccion } from '@/types';
import { ColeccionCard } from './ColeccionCard';
import rejilla from './RejillaColecciones.module.css';

interface ListaColeccionesProps {
  paginas: ReturnType<typeof usePaginas<Coleccion>>;
  vacio: ReactNode;
  acciones?: (coleccion: Coleccion) => ReactNode;
  cuatro?: boolean;
}

export function ListaColecciones({ paginas, vacio, acciones, cuatro }: ListaColeccionesProps) {
  const { elementos, cargando, error, hayMas, cargarMas } = paginas;

  if (error && elementos.length === 0) {
    return (
      <StateMessage
        icono="alert"
        titulo="No hemos podido cargar las colecciones"
        accion={
          <Button variant="secundario" icon="refresh" onClick={cargarMas}>
            Reintentar
          </Button>
        }
      >
        {error}
      </StateMessage>
    );
  }

  if (!cargando && elementos.length === 0) return vacio;

  return (
    <>
      <ul className={cuatro ? `${rejilla.rejilla} ${rejilla.cuatro}` : rejilla.rejilla}>
        {cargando && elementos.length === 0 && Array.from({ length: cuatro ? 4 : 6 }, (_, indice) => <TarjetaEsqueleto key={indice} />)}
        {elementos.map((coleccion) => (
          <li key={coleccion.id} className={rejilla.elemento}>
            <ColeccionCard coleccion={coleccion} />
            {acciones && <div className={rejilla.acciones}>{acciones(coleccion)}</div>}
          </li>
        ))}
      </ul>
      <div className={rejilla.pie} aria-live="polite">
        {cargando && (
          <span className={rejilla.cargando} role="status">
            <Spinner /> Cargando colecciones
          </span>
        )}
        {error && <span className={rejilla.error}>{error}</span>}
        {!cargando && hayMas && (
          <Button variant="secundario" icon="plus" onClick={cargarMas}>
            {error ? 'Reintentar' : 'Cargar más'}
          </Button>
        )}
      </div>
    </>
  );
}

function TarjetaEsqueleto() {
  return (
    <li className={rejilla.esqueleto} aria-hidden="true">
      <span className={rejilla.esqueletoPortada} />
      <span className={rejilla.esqueletoLinea} />
      <span className={`${rejilla.esqueletoLinea} ${rejilla.corta}`} />
    </li>
  );
}
