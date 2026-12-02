import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAjustes } from '@/context/AjustesContext';
import { useAuth } from '@/context/AuthContext';
import { useAtajos } from '@/hooks/useAtajos';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePuzzle } from '@/hooks/usePuzzle';
import { useTableroFisico } from '@/hooks/useTableroFisico';
import { leerColeccion, leerPuzzles } from '@/services/coleccionService';
import type { Coleccion, Puzzle } from '@/types';
import { describirJugada, turnoDe } from '@/utils/ajedrez';
import { decir, reproducir, sonidoDeJugada, vibrar } from '@/utils/sonidos';
import { guardarUltimo, marcarResuelto } from '@/utils/progreso';
import { GestionPuzzle } from './componentes/GestionPuzzle';
import { InfoTurno } from './componentes/InfoTurno';
import { JugadaEscrita } from './componentes/JugadaEscrita';
import { PanelPuzzle } from './componentes/PanelPuzzle';
import { TableroPuzzle } from './componentes/TableroPuzzle';
import { useIntento } from './useIntento';
import styles from './PuzzlePagina.module.css';

export function PuzzlePagina() {
  const params = useParams();
  const coleccionId = Number(params.coleccionId);
  const numero = Number(params.numero);
  const cargar = useCallback(() => Promise.all([leerColeccion(coleccionId), leerPuzzles(coleccionId)]), [coleccionId]);
  const { datos, error, cargando, recargar } = useDatos(cargar);
  const puzzle = datos?.[1][numero - 1];
  useDocumentTitle(puzzle ? `Puzzle ${numero}` : 'Puzzle');

  if (cargando) {
    return (
      <div className={styles.cargando} role="status">
        <Spinner /> Preparando el puzzle
      </div>
    );
  }

  if (error || !datos || !puzzle) {
    return (
      <StateMessage
        icono="search"
        titulo="No encontramos ese puzzle"
        nivelTitulo={1}
        accion={
          <div className={styles.accionesEstado}>
            {error && (
              <Button variant="secundario" icon="refresh" onClick={recargar}>
                Reintentar
              </Button>
            )}
            <ButtonLink to="/explorar" icon="back">
              Volver a explorar
            </ButtonLink>
          </div>
        }
      >
        {error ?? 'Puede que el enlace esté mal escrito o que el puzzle ya no exista.'}
      </StateMessage>
    );
  }

  return <Partida key={`${coleccionId}-${numero}`} coleccion={datos[0]} puzzles={datos[1]} numero={numero} alCambiar={recargar} />;
}

function Partida({ coleccion, puzzles, numero, alCambiar }: { coleccion: Coleccion; puzzles: Puzzle[]; numero: number; alCambiar(): void }) {
  const puzzle = puzzles[numero - 1];
  const { ajustes } = useAjustes();
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'ADMIN' && !coleccion.local;
  const [anuncio, setAnuncio] = useState('');
  const navigate = useNavigate();
  const total = puzzles.length;
  const siguiente = numero < total ? `/puzzle/${coleccion.id}/${numero + 1}` : null;

  function anunciar(texto: string) {
    setAnuncio(texto);
    if (ajustes.lectorTablero) decir(texto);
  }

  const juego = usePuzzle(puzzle, {
    alMover(movimiento, autor) {
      if (ajustes.sonido) reproducir(sonidoDeJugada(movimiento));
      anunciar(`${autor === 'rival' ? 'Tu rival juega' : 'Juegas'} ${describirJugada(movimiento)}`);
    },
    alFallar() {
      if (ajustes.sonido) reproducir('fallo');
      if (ajustes.vibracion) vibrar([80, 60, 120]);
      anunciar('Esa no es la jugada. La hemos deshecho, inténtalo otra vez.');
    },
    alResolver() {
      if (ajustes.sonido) window.setTimeout(() => reproducir('acierto'), 150);
      anunciar('Puzzle resuelto.');
    },
    alPedirPista() {
      if (ajustes.sonido) reproducir('pista');
    },
  });
  const envio = useIntento(puzzle, juego, coleccion.local);
  useTableroFisico({ fen: juego.fen, activo: juego.estado === 'jugando' && !juego.esperandoRival, ultimaDelRival: juego.ultima, alJugar: juego.jugar });
  const turno = turnoDe(puzzle.fen);

  useEffect(() => guardarUltimo(coleccion.id, numero), [coleccion.id, numero]);
  useEffect(() => {
    if (juego.estado === 'resuelto') marcarResuelto(coleccion.id, puzzle.id);
  }, [juego.estado, coleccion.id, puzzle.id]);

  useAtajos({
    h: juego.pedirPista,
    u: juego.deshacer,
    r: juego.empezar,
    n: () => siguiente && navigate(siguiente),
  });

  return (
    <div className={ajustes.lectorTablero ? `${styles.pagina} ${styles.conEscritura}` : styles.pagina}>
      <div className={styles.barra}>
        <Link to={`/coleccion/${coleccion.id}`} className={styles.volver} aria-label={`Volver a ${coleccion.nombre}`}>
          <Icon name="back" size={22} />
        </Link>
        <Link to={`/coleccion/${coleccion.id}`} className={styles.coleccion}>
          {coleccion.nombre}
        </Link>
        <span className={styles.posicion}>
          Puzzle {numero} de {total}
        </span>
        <div className={styles.progreso}>
          <BarraProgreso valor={Math.round((numero / total) * 100)} etiqueta="Posición en la colección" />
        </div>
        {esAdmin && (
          <div className={styles.gestion}>
            <GestionPuzzle coleccion={coleccion} puzzle={puzzle} numero={numero} alCambiar={alCambiar} />
          </div>
        )}
      </div>

      <div className={styles.distribucion}>
        <div className={styles.columnaTablero}>
          <InfoTurno turno={turno} segundos={juego.segundos} className={styles.soloMovil} />
          <div className={styles.tablero}>
            <TableroPuzzle juego={juego} turno={turno} alDescribir={anunciar} />
          </div>
          {ajustes.lectorTablero && <JugadaEscrita juego={juego} alDescribir={anunciar} />}
        </div>

        <PanelPuzzle coleccion={coleccion} puzzle={puzzle} juego={juego} envio={envio} turno={turno} siguiente={siguiente} />
      </div>
      <p className="visually-hidden" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
