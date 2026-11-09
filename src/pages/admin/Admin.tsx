import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListaColecciones } from '@/components/coleccion/ListaColecciones';
import { ImportarPgn, type DatosImportacion } from '@/components/pgn/ImportarPgn';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { StateMessage } from '@/components/ui/StateMessage';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePaginas } from '@/hooks/usePaginas';
import { coleccionesImportadas, importarColeccion, MAXIMO_PUZZLES_POR_COLECCION } from '@/services/adminService';
import { borrarColeccion } from '@/services/coleccionService';
import type { Coleccion } from '@/types';
import { trocear } from '@/utils/pgn';
import styles from './Admin.module.css';

export function Admin() {
  useDocumentTitle('Importar puzzles (PGN)');
  const navigate = useNavigate();
  const { mostrar } = useToast();
  const paginas = usePaginas(coleccionesImportadas);
  const [aBorrar, setABorrar] = useState<Coleccion | null>(null);
  const [borrando, setBorrando] = useState(false);

  async function importar(datos: DatosImportacion, alAvanzar: (porcentaje: number) => void) {
    const partes = trocear(datos.puzzles, MAXIMO_PUZZLES_POR_COLECCION);
    const creadas: Coleccion[] = [];
    for (const [indice, puzzles] of partes.entries()) {
      const nombre = partes.length > 1 ? `${datos.nombre} (parte ${indice + 1} de ${partes.length})` : datos.nombre;
      creadas.push(await importarColeccion({ nombre, descripcion: '', fuente: datos.fuente, puzzles }));
      alAvanzar(Math.round(((indice + 1) / partes.length) * 100));
    }
    paginas.cambiar((lista) => [...[...creadas].reverse(), ...lista], creadas.length);
    const total = creadas.reduce((suma, c) => suma + c.numPuzzles, 0);
    return {
      mensaje:
        creadas.length > 1
          ? `Se han creado ${creadas.length} colecciones oficiales con ${total} puzzles en total.`
          : `"${creadas[0].nombre}" ya es una colección oficial con ${total} puzzles y la ven todos en Explorar.`,
      enlace: `/coleccion/${creadas[0].id}`,
    };
  }

  async function confirmarBorrado() {
    if (!aBorrar) return;
    setBorrando(true);
    try {
      await borrarColeccion(aBorrar.id);
      paginas.cambiar((lista) => lista.filter((c) => c.id !== aBorrar.id), -1);
      mostrar(`Colección "${aBorrar.nombre}" eliminada.`);
      setABorrar(null);
    } catch (error) {
      mostrar(error instanceof Error ? error.message : 'No se ha podido eliminar la colección.', 'error');
    } finally {
      setBorrando(false);
    }
  }

  return (
    <>
      <div className={styles.cabecera}>
        <h1>
          Importar puzzles (PGN){' '}
          <Badge tono="dorado">
            <Icon name="trophy" size={14} /> Admin
          </Badge>
        </h1>
        <p>Solo para administradores. Cada partida del PGN se convierte en un puzzle y los repetidos se descartan.</p>
      </div>

      <ImportarPgn
        textoBoton={(n) => (n > 0 ? `Publicar ${n.toLocaleString('es-ES')} puzzles` : 'Publicar puzzles')}
        ayudaDestino={`Se crea como colección oficial. Con más de ${MAXIMO_PUZZLES_POR_COLECCION} puzzles se reparte en varias.`}
        aviso={
          <Alert tipo="aviso" titulo="Temas sin asignar">
            Los temas (clavada, horquilla, etc.) se asignan a mano después de publicar.
          </Alert>
        }
        guardar={importar}
        alCancelar={() => navigate('/perfil')}
      />

      <section className={styles.lista} aria-labelledby="titulo-importadas">
        <div className={styles.cabeceraLista}>
          <h2 id="titulo-importadas">Colecciones importadas</h2>
          {paginas.total > 0 && <span className={styles.cuenta}>{paginas.total === 1 ? '1 colección' : `${paginas.total} colecciones`}</span>}
        </div>
        <ListaColecciones
          paginas={paginas}
          vacio={
            <StateMessage icono="colecciones" titulo="Todavía no hay colecciones importadas">
              Las que publiques aparecerán aquí y en Explorar.
            </StateMessage>
          }
          acciones={(coleccion) => (
            <Button variant="secundario" icon="trash" pequeno onClick={() => setABorrar(coleccion)} aria-label={`Eliminar ${coleccion.nombre}`}>
              Eliminar
            </Button>
          )}
        />
      </section>

      <ConfirmDialog
        abierto={aBorrar !== null}
        titulo="¿Eliminar la colección oficial?"
        mensaje={aBorrar ? `Se borrará "${aBorrar.nombre}" de Explorar para todos. Esta acción no se puede deshacer.` : ''}
        textoConfirmar="Eliminar"
        cargando={borrando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setABorrar(null)}
      />
    </>
  );
}
