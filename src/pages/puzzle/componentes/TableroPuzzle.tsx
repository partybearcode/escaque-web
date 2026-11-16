import { useEffect, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Square } from 'chess.js';
import { piezasDelJuego } from '@/components/board/juegosPiezas';
import { MARCAS_TABLERO, estilosTema } from '@/components/board/temasTablero';
import { useAjustes, type Velocidad } from '@/context/AjustesContext';
import type { usePuzzle } from '@/hooks/usePuzzle';
import { casillaDelRey, describirCasilla, destinosLegales, esCoronacion, type Bando } from '@/utils/ajedrez';
import { Celebracion } from '@/components/juego/Celebracion';
import styles from './TableroPuzzle.module.css';

type Juego = ReturnType<typeof usePuzzle>;
type PiezaCoronacion = 'wQ' | 'wR' | 'wB' | 'wN' | 'bQ' | 'bR' | 'bB' | 'bN';

const COLUMNAS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const FILAS = ['8', '7', '6', '5', '4', '3', '2', '1'];
const DURACIONES: Record<Velocidad, number> = { lenta: 380, normal: 220, rapida: 110 };
const DURACION_RECHAZO_MS = 600;

interface TableroPuzzleProps {
  juego: Juego;
  turno: Bando;
  alDescribir(texto: string): void;
}

export function TableroPuzzle({ juego, turno, alDescribir }: TableroPuzzleProps) {
  const { ajustes } = useAjustes();
  const [seleccion, setSeleccion] = useState<Square | null>(null);
  const [encima, setEncima] = useState<Square | null>(null);
  const [coronarEn, setCoronarEn] = useState<Square | null>(null);
  const [rechazo, setRechazo] = useState<Square | null>(null);
  const terminado = juego.estado === 'resuelto' || juego.estado === 'visto';
  const bloqueado = terminado || juego.esperandoRival;
  const colores = estilosTema(ajustes.temaTablero);
  const duracion = ajustes.reducirAnimaciones ? 0 : DURACIONES[ajustes.velocidad];

  useEffect(() => {
    if (!rechazo) return;
    const id = window.setTimeout(() => setRechazo(null), DURACION_RECHAZO_MS);
    return () => window.clearTimeout(id);
  }, [rechazo]);

  function jugar(desde: Square, hasta: Square, promocion?: string): boolean {
    setSeleccion(null);
    setCoronarEn(null);
    if (!bloqueado && !destinosLegales(juego.posicion, desde).includes(hasta)) {
      const enJaque = juego.posicion.inCheck();
      setRechazo(enJaque ? (casillaDelRey(juego.posicion) ?? hasta) : hasta);
      if (enJaque) alDescribir('Estás en jaque: protege a tu rey.');
      return false;
    }
    return juego.jugar({ from: desde, to: hasta, promocion });
  }

  function esMia(casilla: Square): boolean {
    return juego.posicion.get(casilla)?.color === turno[0];
  }

  function alPulsarCasilla(casilla: Square) {
    if (bloqueado) return;
    if (ajustes.lectorTablero) alDescribir(describirCasilla(juego.posicion, casilla));
    if (seleccion && destinosLegales(juego.posicion, seleccion).includes(casilla)) {
      if (esCoronacion(juego.posicion, seleccion, casilla)) {
        setCoronarEn(casilla);
        return;
      }
      jugar(seleccion, casilla);
      return;
    }
    setSeleccion(esMia(casilla) && casilla !== seleccion ? casilla : null);
  }

  function alElegirCoronacion(pieza?: PiezaCoronacion, desde?: Square, hasta?: Square): boolean {
    const origen = desde ?? seleccion;
    const destino = hasta ?? coronarEn;
    setCoronarEn(null);
    if (!pieza || !origen || !destino) {
      setSeleccion(null);
      return false;
    }
    return jugar(origen, destino, pieza[1].toLowerCase());
  }

  const estiloContenedor = [styles.tablero, juego.estado === 'resuelto' ? styles.resuelto : '', juego.fallida ? styles.fallo : ''].join(' ');

  const alReves = turno === 'black';

  return (
    <div className={ajustes.coordenadas ? styles.conCoordenadas : undefined}>
      {ajustes.coordenadas && <Coordenadas valores={alReves ? [...FILAS].reverse() : FILAS} className={styles.filas} />}
      <div className={estiloContenedor} onMouseLeave={() => setEncima(null)}>
        <Chessboard
          id="puzzle"
          position={juego.fen}
          boardOrientation={turno}
          arePiecesDraggable={!bloqueado}
          isDraggablePiece={({ piece }) => piece[0] === turno[0]}
          autoPromoteToQueen={false}
          promotionDialogVariant="modal"
          showPromotionDialog={Boolean(coronarEn)}
          promotionToSquare={coronarEn}
          onPromotionPieceSelect={alElegirCoronacion}
          onPieceDrop={(desde, hasta) => {
            setEncima(null);
            if (desde === hasta) return false;
            return jugar(desde, hasta);
          }}
          onPieceDragBegin={(_, casilla) => setSeleccion(casilla)}
          onSquareClick={alPulsarCasilla}
          onMouseOverSquare={(casilla) => setEncima(casilla)}
          onDragOverSquare={(casilla) => setEncima(casilla)}
          showBoardNotation={false}
          customLightSquareStyle={colores.claras}
          customDarkSquareStyle={colores.oscuras}
          customSquareStyles={estilosCasillas(juego, seleccion, encima, rechazo, ajustes.mostrarJugadas)}
          customArrows={juego.flechaPista ? [[juego.flechaPista[0], juego.flechaPista[1], MARCAS_TABLERO.flecha]] : []}
          customDropSquareStyle={{ boxShadow: MARCAS_TABLERO.encima }}
          customBoardStyle={{ borderRadius: '10px', boxShadow: '0 10px 28px rgb(0 0 0 / 20%)' }}
          customPieces={piezasDelJuego(ajustes.piezas)}
          animationDuration={duracion}
        />
        {juego.estado === 'resuelto' && !ajustes.reducirAnimaciones && <Celebracion />}
      </div>
      {ajustes.coordenadas && <Coordenadas valores={alReves ? [...COLUMNAS].reverse() : COLUMNAS} className={styles.columnas} />}
    </div>
  );
}

function Coordenadas({ valores, className }: { valores: string[]; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {valores.map((valor) => (
        <span key={valor}>{valor}</span>
      ))}
    </div>
  );
}

function estilosCasillas(
  juego: Juego,
  seleccion: Square | null,
  encima: Square | null,
  rechazo: Square | null,
  mostrarJugadas: boolean,
): Record<string, CSSProperties> {
  const casillas: Record<string, CSSProperties> = {};
  if (juego.ultima) {
    casillas[juego.ultima.from] = { backgroundColor: MARCAS_TABLERO.ultimaJugada };
    casillas[juego.ultima.to] = { backgroundColor: MARCAS_TABLERO.ultimaJugada };
  }
  const rey = casillaDelRey(juego.posicion);
  if (rey) casillas[rey] = { background: MARCAS_TABLERO.jaque };
  if (juego.fallida) {
    casillas[juego.fallida.from] = { backgroundColor: MARCAS_TABLERO.fallo };
    casillas[juego.fallida.to] = { backgroundColor: MARCAS_TABLERO.fallo };
  }
  if (juego.estado === 'resuelto' && juego.ultima) casillas[juego.ultima.to] = { backgroundColor: MARCAS_TABLERO.acierto, boxShadow: MARCAS_TABLERO.encima };
  if (juego.casillaPista) casillas[juego.casillaPista] = { backgroundColor: MARCAS_TABLERO.pista, animation: 'pulsoPista 1.2s ease-in-out infinite' };
  if (seleccion) {
    casillas[seleccion] = { backgroundColor: MARCAS_TABLERO.seleccion };
    if (mostrarJugadas) {
      juego.posicion.moves({ square: seleccion, verbose: true }).forEach((movimiento) => {
        const marca = movimiento.captured ? MARCAS_TABLERO.captura : MARCAS_TABLERO.punto;
        casillas[movimiento.to] = { ...casillas[movimiento.to], background: marca, cursor: 'pointer' };
        if (movimiento.to !== encima) return;
        casillas[movimiento.to] = movimiento.captured
          ? { ...casillas[movimiento.to], background: MARCAS_TABLERO.fondoCaptura, boxShadow: MARCAS_TABLERO.marcoCaptura }
          : { ...casillas[movimiento.to], boxShadow: MARCAS_TABLERO.encima };
      });
    }
  }
  if (rechazo) casillas[rechazo] = { ...casillas[rechazo], animation: `rechazoCasilla ${DURACION_RECHAZO_MS}ms ease-out` };
  return casillas;
}
