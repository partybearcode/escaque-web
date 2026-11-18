import { useEffect, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess, type Square } from 'chess.js';
import { piezasDelJuego } from '@/components/board/juegosPiezas';
import { MARCAS_TABLERO, estilosTema } from '@/components/board/temasTablero';
import { useAjustes, type Velocidad } from '@/context/AjustesContext';
import type { Partida } from '@/hooks/usePartida';
import { casillaDelRey, describirCasilla, destinosLegales, esCoronacion, fenConPremovimiento, type Bando } from '@/utils/ajedrez';
import { MarcaCalificacion } from './MarcaCalificacion';
import styles from './TableroJuego.module.css';

type PiezaCoronacion = 'wQ' | 'wR' | 'wB' | 'wN' | 'bQ' | 'bR' | 'bB' | 'bN';

const COLUMNAS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const FILAS = ['8', '7', '6', '5', '4', '3', '2', '1'];
const DURACIONES: Record<Velocidad, number> = { lenta: 380, normal: 220, rapida: 110 };
const MARCA_DERECHA = 'rgb(214 69 56 / 55%)';
const PREMOVIMIENTO = 'rgb(42 100 166 / 55%)';
const DURACION_RECHAZO_MS = 600;

interface TableroJuegoProps {
  partida: Partida;
  color: Bando;
  orientacion: Bando;
  alDescribir(texto: string): void;
  alRechazar(texto: string): void;
}

export function TableroJuego({ partida, color, orientacion, alDescribir, alRechazar }: TableroJuegoProps) {
  const { ajustes } = useAjustes();
  const [seleccion, setSeleccion] = useState<Square | null>(null);
  const [encima, setEncima] = useState<Square | null>(null);
  const [coronarEn, setCoronarEn] = useState<Square | null>(null);
  const [marcas, setMarcas] = useState<Square[]>([]);
  const [rechazo, setRechazo] = useState<Square | null>(null);
  const colores = estilosTema(ajustes.temaTablero);
  const duracion = ajustes.reducirAnimaciones ? 0 : DURACIONES[ajustes.velocidad];
  const bloqueado = Boolean(partida.fin);
  const posicionVista = partida.vista === null ? partida.posicion : new Chess(partida.fenVista);
  const posicionMia = conMiTurno(partida.fen, color);
  const repasando = partida.vista !== null;
  const fenMostrado = !repasando && partida.premovimiento ? fenConPremovimiento(partida.fen, partida.premovimiento) : partida.fenVista;
  const indiceMarca = partida.vista ?? ultimaDelJugador(partida.historial, color);
  const movimientoMarcado = partida.historial[indiceMarca];
  const marcaVisible =
    movimientoMarcado?.color === color[0] &&
    posicionVista.get(movimientoMarcado.to)?.color === color[0] &&
    (repasando || partida.premovimiento?.from !== movimientoMarcado.to);
  const calificacion = marcaVisible ? partida.calificaciones[indiceMarca] : undefined;

  useEffect(() => {
    if (!rechazo) return;
    const id = window.setTimeout(() => setRechazo(null), DURACION_RECHAZO_MS);
    return () => window.clearTimeout(id);
  }, [rechazo]);

  function rechazar(hasta: Square) {
    if (!partida.posicion.inCheck()) {
      setRechazo(hasta);
      return;
    }
    setRechazo(casillaDelRey(partida.posicion) ?? hasta);
    alRechazar('Estás en jaque: protege a tu rey.');
  }

  function jugar(desde: Square, hasta: Square, promocion?: string): boolean {
    setSeleccion(null);
    setCoronarEn(null);
    setMarcas([]);
    if (partida.esMiTurno && !destinosLegales(partida.posicion, desde).includes(hasta)) {
      rechazar(hasta);
      return false;
    }
    return partida.jugar({ from: desde, to: hasta, promocion });
  }

  function esMia(casilla: Square): boolean {
    return partida.posicion.get(casilla)?.color === color[0];
  }

  function alPulsarCasilla(casilla: Square) {
    setMarcas([]);
    if (bloqueado) return;
    if (repasando) {
      partida.verJugada(null);
      return;
    }
    if (ajustes.lectorTablero) alDescribir(describirCasilla(partida.posicion, casilla));
    if (seleccion && destinosLegales(posicionMia, seleccion).includes(casilla)) {
      if (esCoronacion(posicionMia, seleccion, casilla)) {
        setCoronarEn(casilla);
        return;
      }
      jugar(seleccion, casilla);
      return;
    }
    if (partida.premovimiento && !esMia(casilla)) partida.quitarPremovimiento();
    if (seleccion && partida.esMiTurno && !esMia(casilla) && partida.posicion.inCheck()) rechazar(casilla);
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

  function alPulsarDerecho(casilla: Square) {
    setSeleccion(null);
    partida.quitarPremovimiento();
    setMarcas((actuales) => (actuales.includes(casilla) ? actuales.filter((marca) => marca !== casilla) : [...actuales, casilla]));
  }

  const alReves = orientacion === 'black';
  const flechas = partida.pista ? [[partida.pista[0], partida.pista[1], MARCAS_TABLERO.flecha] as [Square, Square, string]] : [];

  return (
    <div className={ajustes.coordenadas ? styles.conCoordenadas : undefined}>
      {ajustes.coordenadas && <Coordenadas valores={alReves ? [...FILAS].reverse() : FILAS} className={styles.filas} />}
      <div className={styles.tablero} onMouseLeave={() => setEncima(null)}>
        <Chessboard
          id="partida"
          position={fenMostrado}
          boardOrientation={orientacion}
          arePiecesDraggable={!bloqueado && !repasando}
          isDraggablePiece={({ piece, sourceSquare }) => piece[0] === color[0] && sourceSquare !== partida.premovimiento?.to}
          autoPromoteToQueen={false}
          promotionDialogVariant="modal"
          showPromotionDialog={Boolean(coronarEn)}
          promotionToSquare={coronarEn}
          onPromotionPieceSelect={alElegirCoronacion}
          onPromotionCheck={(desde, hasta) => esCoronacion(posicionMia, desde, hasta)}
          onPieceDrop={(desde, hasta, pieza) => {
            setEncima(null);
            if (desde === hasta) return false;
            const promocion = esCoronacion(posicionMia, desde, hasta) ? pieza[1].toLowerCase() : undefined;
            return jugar(desde, hasta, promocion);
          }}
          onPieceDragBegin={(_, casilla) => setSeleccion(casilla)}
          onSquareClick={alPulsarCasilla}
          onSquareRightClick={alPulsarDerecho}
          onMouseOverSquare={(casilla) => setEncima(casilla)}
          onDragOverSquare={(casilla) => setEncima(casilla)}
          areArrowsAllowed
          customArrows={flechas}
          customArrowColor={MARCAS_TABLERO.flecha}
          showBoardNotation={false}
          customLightSquareStyle={colores.claras}
          customDarkSquareStyle={colores.oscuras}
          customSquareStyles={estilosCasillas(partida, posicionVista, posicionMia, seleccion, encima, marcas, rechazo, ajustes.mostrarJugadas)}
          customDropSquareStyle={{ boxShadow: MARCAS_TABLERO.encima }}
          customBoardStyle={{ borderRadius: '10px', boxShadow: '0 10px 28px rgb(0 0 0 / 20%)' }}
          customPieces={piezasDelJuego(ajustes.piezas)}
          animationDuration={duracion}
        />
        {calificacion && <MarcaCalificacion key={indiceMarca} calificacion={calificacion} casilla={movimientoMarcado.to} orientacion={orientacion} />}
      </div>
      {ajustes.coordenadas && <Coordenadas valores={alReves ? [...COLUMNAS].reverse() : COLUMNAS} className={styles.columnas} />}
    </div>
  );
}

function ultimaDelJugador(historial: Partida['historial'], color: Bando): number {
  for (let indice = historial.length - 1; indice >= 0; indice -= 1) {
    if (historial[indice].color === color[0]) return indice;
  }
  return -1;
}

function conMiTurno(fen: string, color: Bando): Chess {
  const partes = fen.split(' ');
  partes[1] = color[0];
  partes[3] = '-';
  try {
    return new Chess(partes.join(' '));
  } catch {
    return new Chess(fen);
  }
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
  partida: Partida,
  posicionVista: Chess,
  posicionMia: Chess,
  seleccion: Square | null,
  encima: Square | null,
  marcas: Square[],
  rechazo: Square | null,
  mostrarJugadas: boolean,
): Record<string, CSSProperties> {
  const casillas: Record<string, CSSProperties> = {};
  if (partida.ultima) {
    casillas[partida.ultima.from] = { backgroundColor: MARCAS_TABLERO.ultimaJugada };
    casillas[partida.ultima.to] = { backgroundColor: MARCAS_TABLERO.ultimaJugada };
  }
  const rey = casillaDelRey(posicionVista);
  if (rey) casillas[rey] = { background: MARCAS_TABLERO.jaque };
  if (partida.premovimiento) {
    casillas[partida.premovimiento.from] = { backgroundColor: PREMOVIMIENTO };
    casillas[partida.premovimiento.to] = { backgroundColor: PREMOVIMIENTO };
  }
  marcas.forEach((casilla) => {
    casillas[casilla] = { ...casillas[casilla], backgroundColor: MARCA_DERECHA };
  });
  if (seleccion && partida.vista === null) {
    casillas[seleccion] = { backgroundColor: MARCAS_TABLERO.seleccion };
    if (mostrarJugadas) {
      posicionMia.moves({ square: seleccion, verbose: true }).forEach((movimiento) => {
        const captura = Boolean(partida.posicion.get(movimiento.to)) || movimiento.flags.includes('e');
        casillas[movimiento.to] = { ...casillas[movimiento.to], background: captura ? MARCAS_TABLERO.captura : MARCAS_TABLERO.punto, cursor: 'pointer' };
        if (movimiento.to !== encima) return;
        casillas[movimiento.to] = captura
          ? { ...casillas[movimiento.to], background: MARCAS_TABLERO.fondoCaptura, boxShadow: MARCAS_TABLERO.marcoCaptura }
          : { ...casillas[movimiento.to], boxShadow: MARCAS_TABLERO.encima };
      });
    }
  }
  if (rechazo) casillas[rechazo] = { ...casillas[rechazo], animation: `rechazoCasilla ${DURACION_RECHAZO_MS}ms ease-out` };
  return casillas;
}
