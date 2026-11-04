import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Chessboard } from 'react-chessboard';
import type { Square } from 'chess.js';
import { COLORES_TABLERO } from '@/components/board/boardColors';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAtajos } from '@/hooks/useAtajos';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePuzzle } from '@/hooks/usePuzzle';
import { leerColeccion, leerPuzzles } from '@/services/coleccionService';
import type { Coleccion, Puzzle } from '@/types';
import { destinosLegales, turnoDe } from '@/utils/ajedrez';
import { guardarUltimo, marcarResuelto } from '@/utils/progreso';
import { InfoTurno } from './componentes/InfoTurno';
import { PanelPuzzle } from './componentes/PanelPuzzle';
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

  return <Partida key={`${coleccionId}-${numero}`} coleccion={datos[0]} puzzles={datos[1]} numero={numero} />;
}

function Partida({ coleccion, puzzles, numero }: { coleccion: Coleccion; puzzles: Puzzle[]; numero: number }) {
  const puzzle = puzzles[numero - 1];
  const juego = usePuzzle(puzzle);
  const envio = useIntento(puzzle, juego, coleccion.local);
  const navigate = useNavigate();
  const turno = turnoDe(puzzle.fen);
  const [seleccion, setSeleccion] = useState<Square | null>(null);
  const terminado = juego.estado === 'resuelto' || juego.estado === 'visto';
  const total = puzzles.length;
  const siguiente = numero < total ? `/puzzle/${coleccion.id}/${numero + 1}` : null;

  useEffect(() => guardarUltimo(coleccion.id, numero), [coleccion.id, numero]);
  useEffect(() => {
    if (juego.estado === 'resuelto') marcarResuelto(coleccion.id, puzzle.id);
  }, [juego.estado, coleccion.id, puzzle.id]);

  useAtajos({
    h: juego.pedirPista,
    u: juego.deshacer,
    n: () => siguiente && navigate(siguiente),
  });

  function jugar(desde: Square, hasta: Square): boolean {
    setSeleccion(null);
    return juego.jugar({ from: desde, to: hasta });
  }

  function alPulsarCasilla(casilla: Square) {
    if (terminado) return;
    if (seleccion && destinosLegales(juego.posicion, seleccion).includes(casilla)) {
      jugar(seleccion, casilla);
      return;
    }
    const pieza = juego.posicion.get(casilla);
    setSeleccion(pieza && pieza.color === turno[0] && casilla !== seleccion ? casilla : null);
  }

  return (
    <div className={styles.pagina}>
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
      </div>

      <div className={styles.distribucion}>
        <div className={styles.columnaTablero}>
          <InfoTurno turno={turno} segundos={juego.segundos} className={styles.soloMovil} />
          <div className={styles.tablero}>
            <Chessboard
              id="puzzle"
              position={juego.fen}
              boardOrientation={turno}
              arePiecesDraggable={!terminado && !juego.esperandoRival}
              isDraggablePiece={({ piece }) => piece[0] === turno[0]}
              autoPromoteToQueen
              onPieceDrop={jugar}
              onSquareClick={alPulsarCasilla}
              customLightSquareStyle={COLORES_TABLERO.claras}
              customDarkSquareStyle={COLORES_TABLERO.oscuras}
              customSquareStyles={estilosCasillas(juego, seleccion)}
              customBoardStyle={{
                borderRadius: '8px',
                boxShadow: '0 8px 24px rgb(0 0 0 / 18%)',
              }}
              animationDuration={200}
            />
          </div>
          <p className={styles.nota}>
            <Icon name="info" size={16} /> Arrastra la pieza o tócala y después toca la casilla. Los puntos marcan a dónde puede ir.
          </p>
        </div>

        <PanelPuzzle coleccion={coleccion} puzzle={puzzle} juego={juego} envio={envio} turno={turno} siguiente={siguiente} />
      </div>
    </div>
  );
}

function estilosCasillas(juego: ReturnType<typeof usePuzzle>, seleccion: Square | null): Record<string, CSSProperties> {
  const casillas: Record<string, CSSProperties> = {};
  if (juego.ultima) {
    casillas[juego.ultima.from] = {
      backgroundColor: COLORES_TABLERO.ultimaJugada,
    };
    casillas[juego.ultima.to] = {
      backgroundColor: COLORES_TABLERO.ultimaJugada,
    };
  }
  if (juego.casillaPista) casillas[juego.casillaPista] = { backgroundColor: COLORES_TABLERO.pista };
  if (seleccion) {
    casillas[seleccion] = { backgroundColor: COLORES_TABLERO.pista };
    destinosLegales(juego.posicion, seleccion).forEach((casilla) => {
      casillas[casilla] = { background: COLORES_TABLERO.punto };
    });
  }
  return casillas;
}
