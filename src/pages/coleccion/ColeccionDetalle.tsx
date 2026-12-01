import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { AnadirPuzzles } from '@/components/coleccion/AnadirPuzzles';
import { Badge } from '@/components/ui/Badge';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES, dificultadDeRating } from '@/data/dificultades';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useTemas } from '@/hooks/useTemas';
import { borrarColeccion, cambiarOrden, leerColeccion, leerPuzzles, quitarPuzzle } from '@/services/coleccionService';
import type { Coleccion, Puzzle } from '@/types';
import { textoTurno, turnoDe } from '@/utils/turno';
import { progresoColeccion, resueltosEn } from '@/utils/progreso';
import styles from './ColeccionDetalle.module.css';

const POR_PAGINA = 30;

type Dialogo = 'anadir' | 'borrar' | null;

export function ColeccionDetalle() {
  const id = Number(useParams().id);
  const cargar = useCallback(() => Promise.all([leerColeccion(id), leerPuzzles(id)]), [id]);
  const { datos, error, cargando, recargar } = useDatos(cargar);
  useDocumentTitle(datos?.[0].nombre ?? 'Colección');

  if (cargando) {
    return (
      <div className={styles.cargando} role="status">
        <Spinner /> Cargando la colección
      </div>
    );
  }

  if (error || !datos) {
    return (
      <StateMessage
        icono="search"
        titulo="No hemos podido abrir esta colección"
        nivelTitulo={1}
        accion={
          <div className={styles.accionesEstado}>
            <Button variant="secundario" icon="refresh" onClick={recargar}>
              Reintentar
            </Button>
            <ButtonLink to="/explorar" icon="back">
              Volver a explorar
            </ButtonLink>
          </div>
        }
      >
        {error}
      </StateMessage>
    );
  }

  return <Detalle key={id} coleccion={datos[0]} puzzles={datos[1]} />;
}

function Detalle({ coleccion: inicial, puzzles: iniciales }: { coleccion: Coleccion; puzzles: Puzzle[] }) {
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const { nombreTema } = useTemas();
  const navigate = useNavigate();
  const [coleccion, setColeccion] = useState(inicial);
  const [puzzles, setPuzzles] = useState(iniciales);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [borrando, setBorrando] = useState(false);
  const [quitando, setQuitando] = useState<Puzzle | null>(null);
  const [moviendo, setMoviendo] = useState(false);

  const esMia = coleccion.local || (!coleccion.oficial && Boolean(usuario) && usuario?.nombreUsuario === coleccion.autorNombre);
  const editable = esMia && !coleccion.local;
  const ratingMedio = puzzles.length ? Math.round(puzzles.reduce((suma, p) => suma + p.rating, 0) / puzzles.length) : 0;
  const nivel = DIFICULTADES[puzzles.length ? dificultadDeRating(ratingMedio) : coleccion.dificultad];
  const resueltos = resueltosEn(coleccion.id);
  const { hechos, porcentaje } = progresoColeccion({
    ...coleccion,
    numPuzzles: puzzles.length,
  });
  const siguiente = puzzles.findIndex((p) => !resueltos.includes(p.id)) + 1 || 1;
  const vuelta = coleccion.local || esMia ? '/mis-colecciones' : '/explorar';

  async function borrar() {
    setBorrando(true);
    try {
      await borrarColeccion(coleccion.id);
      mostrar(`Colección "${coleccion.nombre}" eliminada.`);
      navigate('/mis-colecciones', { replace: true });
    } catch (e) {
      setBorrando(false);
      setDialogo(null);
      mostrar(e instanceof Error ? e.message : 'No se ha podido borrar la colección.', 'error');
    }
  }

  async function quitar() {
    if (!quitando) return;
    try {
      await quitarPuzzle(coleccion.id, quitando.id);
      setPuzzles((lista) => lista.filter((p) => p.id !== quitando.id));
      setColeccion((actual) => ({
        ...actual,
        numPuzzles: actual.numPuzzles - 1,
      }));
      mostrar('Puzzle quitado de la colección.', 'info');
    } catch (e) {
      mostrar(e instanceof Error ? e.message : 'No se ha podido quitar el puzzle.', 'error');
    } finally {
      setQuitando(null);
    }
  }

  async function mover(indice: number, destino: number) {
    const puzzle = puzzles[indice];
    const otro = puzzles[destino];
    const ordenPuzzle = otro.orden ?? destino + 1;
    const ordenOtro = puzzle.orden ?? indice + 1;
    setMoviendo(true);
    try {
      await cambiarOrden(coleccion.id, puzzle.id, ordenPuzzle);
      await cambiarOrden(coleccion.id, otro.id, ordenOtro);
      setPuzzles((lista) => {
        const nueva = [...lista];
        nueva[destino] = { ...puzzle, orden: ordenPuzzle };
        nueva[indice] = { ...otro, orden: ordenOtro };
        return nueva;
      });
    } catch (e) {
      mostrar(e instanceof Error ? e.message : 'No se ha podido cambiar el orden.', 'error');
    } finally {
      setMoviendo(false);
    }
  }

  function anadido(puzzle: Puzzle) {
    setPuzzles((lista) => [...lista, puzzle]);
    setColeccion((actual) => ({
      ...actual,
      numPuzzles: actual.numPuzzles + 1,
      fenPortada: actual.fenPortada ?? puzzle.fen,
    }));
  }

  return (
    <>
      <nav aria-label="Ruta" className={styles.migas}>
        <Link to={vuelta}>{vuelta === '/explorar' ? 'Explorar' : 'Mis colecciones'}</Link>
        <Icon name="chevron" size={18} />
        <span aria-current="page">{coleccion.nombre}</span>
      </nav>

      <section className={styles.cabecera}>
        <div className={styles.portada}>{coleccion.fenPortada ? <MiniTablero fen={coleccion.fenPortada} /> : <Icon name="grid" size={56} />}</div>
        <div className={styles.info}>
          <div className={styles.insignias}>
            <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
            {coleccion.tema && <Badge>{nombreTema(coleccion.tema)}</Badge>}
            {coleccion.local && <Badge tono="dorado">Solo en este navegador</Badge>}
            {!coleccion.local && !coleccion.publica && (
              <Badge tono="dorado">
                <Icon name="star" size={14} /> {esMia ? 'Privada - solo tú' : 'Privada'}
              </Badge>
            )}
          </div>
          <h1 className={styles.titulo}>{coleccion.nombre}</h1>
          {coleccion.descripcion && <p className={styles.descripcion}>{coleccion.descripcion}</p>}
          <p className={styles.meta}>
            {puzzles.length} puzzles. Rating medio {ratingMedio || 'sin datos'}.
            {coleccion.oficial ? ' Colección oficial de Escaque.' : coleccion.autorNombre ? ` Creada por ${coleccion.autorNombre}.` : ''}
          </p>
          {puzzles.length > 0 && (
            <div className={styles.progreso}>
              <BarraProgreso valor={porcentaje} etiqueta="Puzzles resueltos" />
              <span>
                {hechos} de {puzzles.length} resueltos
              </span>
            </div>
          )}
          <div className={styles.botones}>
            {puzzles.length > 0 && (
              <ButtonLink to={`/puzzle/${coleccion.id}/${siguiente}`} icon="play" className={styles.empezar}>
                {hechos > 0 && hechos < puzzles.length ? `Continuar en el puzzle ${siguiente}` : 'Empezar'}
                <span className="visually-hidden"> la colección {coleccion.nombre}</span>
              </ButtonLink>
            )}
            {editable && (
              <ButtonLink to={`/coleccion/${coleccion.id}/editar`} variant="secundario" icon="edit" className={styles.gestion}>
                Editar
              </ButtonLink>
            )}
            {esMia && (
              <Button variant="secundario" icon="trash" className={`${styles.gestion} ${styles.eliminar}`} onClick={() => setDialogo('borrar')}>
                Eliminar
              </Button>
            )}
          </div>
        </div>
      </section>

      <div className={styles.cabeceraPuzzles}>
        <h2 className={styles.subtitulo}>
          Puzzles <span className={styles.cuenta}>{puzzles.length}</span>
        </h2>
        {editable && (
          <Button variant="secundario" icon="plus" onClick={() => setDialogo('anadir')}>
            Añadir puzzles
          </Button>
        )}
      </div>
      {puzzles.length === 0 ? (
        <StateMessage
          icono="grid"
          titulo="Esta colección todavía no tiene puzzles"
          accion={
            editable && (
              <Button icon="plus" onClick={() => setDialogo('anadir')}>
                Añadir puzzles
              </Button>
            )
          }
        >
          {editable ? 'Busca puzzles por tema o dificultad y añádelos.' : 'Vuelve más tarde.'}
        </StateMessage>
      ) : (
        <>
          <ol className={styles.lista}>
            {puzzles.slice(0, visibles).map((puzzle, indice) => {
              const numero = indice + 1;
              const temas = puzzle.temas.map((t) => t.nombre).join(', ');
              return (
                <li key={puzzle.id} className={styles.fila}>
                  <span className={styles.numero}>{String(numero).padStart(2, '0')}</span>
                  <MiniTablero fen={puzzle.fen} ancho={64} />
                  <div className={styles.filaTexto}>
                    <Link to={`/puzzle/${coleccion.id}/${numero}`} className={styles.enlace}>
                      Puzzle {numero}
                    </Link>
                    <span>
                      {temas && `${temas}. `}
                      {textoTurno(turnoDe(puzzle.fen))}
                    </span>
                  </div>
                  {resueltos.includes(puzzle.id) ? (
                    <Badge tono="verde">
                      <Icon name="check" size={14} /> Resuelto
                    </Badge>
                  ) : (
                    <Badge tono="azul">
                      <Icon name="star" size={14} /> Nuevo
                    </Badge>
                  )}
                  <span className={styles.jugar} aria-hidden="true">
                    <Icon name="play" size={18} /> Jugar
                  </span>
                  {editable && (
                    <div className={styles.mover}>
                      <button
                        type="button"
                        className={styles.flecha}
                        onClick={() => mover(indice, indice - 1)}
                        disabled={moviendo || indice === 0}
                        aria-label={`Subir el puzzle ${numero}`}
                      >
                        <Icon name="arriba" size={18} />
                      </button>
                      <button
                        type="button"
                        className={styles.flecha}
                        onClick={() => mover(indice, indice + 1)}
                        disabled={moviendo || indice === puzzles.length - 1}
                        aria-label={`Bajar el puzzle ${numero}`}
                      >
                        <Icon name="abajo" size={18} />
                      </button>
                    </div>
                  )}
                  {editable && (
                    <button type="button" className={styles.quitar} onClick={() => setQuitando(puzzle)} aria-label={`Quitar el puzzle ${numero}`}>
                      <Icon name="close" size={20} />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
          {visibles < puzzles.length && (
            <div className={styles.verMas}>
              <button type="button" className={styles.verRestantes} onClick={() => setVisibles((n) => n + POR_PAGINA)}>
                {puzzles.length - visibles > POR_PAGINA ? `Ver ${POR_PAGINA} más` : `Ver los ${puzzles.length - visibles} restantes`}
              </button>
            </div>
          )}
        </>
      )}

      <Modal abierto={dialogo === 'anadir'} titulo="Añadir puzzles" onCerrar={() => setDialogo(null)}>
        <AnadirPuzzles coleccionId={coleccion.id} yaEstan={puzzles.map((p) => p.id)} alAnadir={anadido} />
      </Modal>
      <ConfirmDialog
        abierto={dialogo === 'borrar'}
        titulo="¿Eliminar la colección?"
        mensaje={`Se borrará "${coleccion.nombre}" con sus ${puzzles.length} puzzles. Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        cargando={borrando}
        onConfirmar={borrar}
        onCancelar={() => setDialogo(null)}
      />
      <ConfirmDialog
        abierto={Boolean(quitando)}
        titulo="¿Quitar este puzzle?"
        mensaje="Se quita de la colección, pero no se borra de Escaque."
        textoConfirmar="Quitar"
        onConfirmar={quitar}
        onCancelar={() => setQuitando(null)}
      />
    </>
  );
}
