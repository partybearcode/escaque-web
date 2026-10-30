import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Chessboard } from 'react-chessboard';
import type { Square } from 'chess.js';
import { COLORES_TABLERO } from '@/components/board/boardColors';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { StateMessage } from '@/components/ui/StateMessage';
import { buscarColeccion } from '@/data/colecciones';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePuzzle } from '@/hooks/usePuzzle';
import type { Coleccion } from '@/types';
import { destinosLegales, turnoDe } from '@/utils/ajedrez';
import { guardarUltimo, marcarResuelto } from '@/utils/progreso';
import { InfoTurno } from './componentes/InfoTurno';
import { PanelPuzzle } from './componentes/PanelPuzzle';
import styles from './PuzzlePagina.module.css';

export function PuzzlePagina() {
  const params = useParams();
  const coleccion = buscarColeccion(Number(params.coleccionId));
  const numero = Number(params.numero);
  const puzzle = coleccion?.puzzles[numero - 1];
  useDocumentTitle(puzzle ? `Puzzle ${numero}` : 'Puzzle no encontrado');

  if (!coleccion || !puzzle) {
    return (
      <StateMessage
        icono="search"
        titulo="No encontramos ese puzzle"
        accion={
          <ButtonLink to="/explorar" icon="back">
            Volver a explorar
          </ButtonLink>
        }
      >
        Puede que el enlace esté mal escrito o que el puzzle ya no exista.
      </StateMessage>
    );
  }

  return <Partida key={`${coleccion.id}-${numero}`} coleccion={coleccion} numero={numero} />;
}

function Partida({ coleccion, numero }: { coleccion: Coleccion; numero: number }) {
  const puzzle = coleccion.puzzles[numero - 1];
  const juego = usePuzzle(puzzle);
  const navigate = useNavigate();
  const turno = turnoDe(puzzle.fen);
  const [seleccion, setSeleccion] = useState<Square | null>(null);
  const terminado = juego.estado === 'resuelto' || juego.estado === 'visto';
  const total = coleccion.puzzles.length;
  const siguiente = numero < total ? `/puzzle/${coleccion.id}/${numero + 1}` : null;

  useEffect(() => guardarUltimo(coleccion.id, numero), [coleccion.id, numero]);
  useEffect(() => {
    if (juego.estado === 'resuelto') marcarResuelto(coleccion.id, numero);
  }, [juego.estado, coleccion.id, numero]);

  useEffect(() => {
    function alPulsarTecla(evento: KeyboardEvent) {
      if (evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement) return;
      const tecla = evento.key.toLowerCase();
      if (tecla === 'h') juego.pedirPista();
      if (tecla === 'u') juego.deshacer();
      if (tecla === 'n' && siguiente) navigate(siguiente);
    }
    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [juego, siguiente, navigate]);

  const casillas: Record<string, CSSProperties> = {};
  if (juego.ultima) {
    casillas[juego.ultima.from] = { backgroundColor: COLORES_TABLERO.ultimaJugada };
    casillas[juego.ultima.to] = { backgroundColor: COLORES_TABLERO.ultimaJugada };
  }
  if (juego.casillaPista) casillas[juego.casillaPista] = { backgroundColor: COLORES_TABLERO.pista };
  if (seleccion) {
    casillas[seleccion] = { backgroundColor: COLORES_TABLERO.pista };
    destinosLegales(juego.posicion, seleccion).forEach((casilla) => {
      casillas[casilla] = { background: COLORES_TABLERO.punto };
    });
  }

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
              customSquareStyles={casillas}
              customBoardStyle={{ borderRadius: '8px', boxShadow: '0 8px 24px rgb(0 0 0 / 18%)' }}
              animationDuration={200}
            />
          </div>
          <p className={styles.nota}>
            <Icon name="info" size={16} /> Arrastra la pieza o tócala y después toca la casilla. Los puntos marcan a dónde puede ir.
          </p>
        </div>

        <PanelPuzzle coleccion={coleccion} juego={juego} turno={turno} siguiente={siguiente} />
      </div>
    </div>
  );
}
