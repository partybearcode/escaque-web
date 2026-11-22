import { Chess, type Move, type Square } from 'chess.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Rival } from '@/data/rivales';
import { analizar, jugadaDelRival } from '@/services/motores';
import { uciAJugada, type Bando, type Jugada } from '@/utils/ajedrez';
import { calificarPerdida, perdidaDeVentaja, precisionMedia, type Calificacion } from '@/utils/revision';

export type FinPartida =
  | { motivo: 'mate'; ganador: Bando }
  | { motivo: 'abandono'; ganador: Bando }
  | { motivo: 'ahogado' | 'repeticion' | 'material' | 'cincuenta' };

export interface AvisosPartida {
  alMover?(movimiento: Move, autor: 'jugador' | 'rival'): void;
  alTerminar?(fin: FinPartida): void;
  alError?(mensaje: string): void;
  alCalificar?(calificacion: Calificacion, movimiento: Move): void;
  alDeshacer?(): void;
}

interface OpcionesPartida {
  fenInicial: string;
  color: Bando;
  rival: Rival;
  eloJugador: number;
  conEvaluacion?: boolean;
  avisarErrores?: boolean;
  avisos?: AvisosPartida;
}

const PAUSA_MINIMA_MS = 450;
const TIEMPO_REVISION_MS = 300;

function finDe(partida: Chess): FinPartida | null {
  if (partida.isCheckmate()) return { motivo: 'mate', ganador: partida.turn() === 'w' ? 'black' : 'white' };
  if (partida.isStalemate()) return { motivo: 'ahogado' };
  if (partida.isThreefoldRepetition()) return { motivo: 'repeticion' };
  if (partida.isInsufficientMaterial()) return { motivo: 'material' };
  if (partida.isDraw()) return { motivo: 'cincuenta' };
  return null;
}

function puntosParaBlancas(fen: string, puntos: number | null, mate: number | null): number {
  const signo = fen.split(' ')[1] === 'w' ? 1 : -1;
  if (mate !== null) return signo * (mate > 0 ? 10000 : -10000);
  return signo * (puntos ?? 0);
}

export function usePartida({ fenInicial, color, rival, eloJugador, conEvaluacion = false, avisarErrores = false, avisos = {} }: OpcionesPartida) {
  const miLetra = color[0];
  const partida = useRef(new Chess(fenInicial));
  const avisosActuales = useRef(avisos);
  const turnoGuardado = useRef(0);
  const premovimientoGuardado = useRef<Jugada | null>(null);
  const lanzarSiguiente = useRef<() => void>(() => undefined);
  const [fen, setFen] = useState(fenInicial);
  const [historial, setHistorial] = useState<Move[]>([]);
  const [fin, setFin] = useState<FinPartida | null>(null);
  const [pensando, setPensando] = useState(() => fenInicial.split(' ')[1] !== miLetra);
  const [premovimiento, setPremovimiento] = useState<Jugada | null>(null);
  const [pista, setPista] = useState<[Square, Square] | null>(null);
  const [buscandoPista, setBuscandoPista] = useState(false);
  const [evaluacion, setEvaluacion] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [vista, setVista] = useState<number | null>(null);
  const [perdidas, setPerdidas] = useState<Record<number, number>>({});

  useEffect(() => {
    avisosActuales.current = avisos;
  });

  const posicion = useMemo(() => new Chess(fen), [fen]);
  const esMiTurno = posicion.turn() === miLetra && !fin && !pensando;
  const ultima = historial.at(-1) ?? null;
  const calificaciones = useMemo(
    () => Object.fromEntries(Object.entries(perdidas).map(([indice, perdida]) => [indice, calificarPerdida(perdida)])) as Record<number, Calificacion>,
    [perdidas],
  );

  const evaluar = useCallback(async () => {
    const fenActual = partida.current.fen();
    try {
      const { puntos, mate } = await analizar(fenActual, 500);
      if (fenActual === partida.current.fen()) setEvaluacion(puntosParaBlancas(fenActual, puntos, mate));
    } catch {
      setEvaluacion(null);
    }
  }, []);

  const revisar = useCallback(
    async (movimiento: Move, indice: number) => {
      try {
        const [antes, despues] = await Promise.all([analizar(movimiento.before, TIEMPO_REVISION_MS), analizar(movimiento.after, TIEMPO_REVISION_MS)]);
        if (partida.current.history({ verbose: true })[indice]?.after !== movimiento.after) return;
        const signo = color === 'white' ? 1 : -1;
        const perdida = perdidaDeVentaja(
          signo * puntosParaBlancas(movimiento.before, antes.puntos, antes.mate),
          signo * puntosParaBlancas(movimiento.after, despues.puntos, despues.mate),
        );
        const calificacion = calificarPerdida(perdida);
        setPerdidas((actuales) => ({ ...actuales, [indice]: perdida }));
        avisosActuales.current.alCalificar?.(calificacion, movimiento);
        if (avisarErrores && (calificacion === 'error' || calificacion === 'grave')) {
          setAviso('Esa jugada deja algo colgando. Puedes deshacerla y pensarlo otra vez.');
        }
      } catch {
        setAviso(null);
      }
    },
    [color, avisarErrores],
  );

  const mover = useCallback(
    (jugada: Jugada, autor: 'jugador' | 'rival'): Move | null => {
      let movimiento: Move;
      try {
        movimiento = partida.current.move({ from: jugada.from, to: jugada.to, promotion: jugada.promocion ?? 'q' });
      } catch {
        return null;
      }
      const historialNuevo = partida.current.history({ verbose: true });
      setFen(partida.current.fen());
      setHistorial(historialNuevo);
      setVista(null);
      avisosActuales.current.alMover?.(movimiento, autor);
      if (autor === 'jugador') void revisar(movimiento, historialNuevo.length - 1);
      const terminada = finDe(partida.current);
      if (terminada) {
        setFin(terminada);
        avisosActuales.current.alTerminar?.(terminada);
      }
      if (conEvaluacion) void evaluar();
      return movimiento;
    },
    [conEvaluacion, evaluar, revisar],
  );

  const lanzarRival = useCallback(() => {
    if (partida.current.turn() === miLetra || finDe(partida.current)) return;
    const turno = ++turnoGuardado.current;
    const inicio = performance.now();
    const copia = new Chess(fenInicial);
    const previas = [copia.fen()];
    partida.current.history().forEach((san) => {
      copia.move(san);
      previas.push(copia.fen());
    });
    jugadaDelRival(rival, partida.current.fen(), previas.slice(0, -1), eloJugador)
      .then(async (uci) => {
        const espera = PAUSA_MINIMA_MS - (performance.now() - inicio);
        if (espera > 0) await new Promise((resolver) => window.setTimeout(resolver, espera));
        if (turno !== turnoGuardado.current) return;
        if (!mover(uciAJugada(uci), 'rival')) throw new Error('El rival no ha encontrado una jugada. Pulsa Reintentar.');
        setPensando(false);
        const preparada = premovimientoGuardado.current;
        premovimientoGuardado.current = null;
        setPremovimiento(null);
        if (preparada && mover(preparada, 'jugador')) {
          setPensando(true);
          window.setTimeout(lanzarSiguiente.current, 0);
        }
      })
      .catch((error: unknown) => {
        if (turno !== turnoGuardado.current) return;
        setPensando(false);
        avisosActuales.current.alError?.(error instanceof Error ? error.message : 'El rival no ha podido jugar.');
      });
  }, [fenInicial, miLetra, rival, eloJugador, mover]);

  useEffect(() => {
    lanzarSiguiente.current = lanzarRival;
  });

  useEffect(() => {
    lanzarSiguiente.current();
  }, []);

  useEffect(() => {
    if (conEvaluacion) void evaluar();
  }, [conEvaluacion, evaluar]);

  function pedirRival() {
    if (partida.current.turn() === miLetra || finDe(partida.current)) return;
    setPensando(true);
    lanzarRival();
  }

  function jugar(jugada: Jugada): boolean {
    if (fin) return false;
    if (vista !== null) setVista(null);
    if (partida.current.turn() !== miLetra || pensando) {
      premovimientoGuardado.current = jugada;
      setPremovimiento(jugada);
      return false;
    }
    const movimiento = mover(jugada, 'jugador');
    if (!movimiento) return false;
    setPista(null);
    setAviso(null);
    pedirRival();
    return true;
  }

  function cancelarRival() {
    turnoGuardado.current++;
    setPensando(false);
    premovimientoGuardado.current = null;
    setPremovimiento(null);
    setPista(null);
    setAviso(null);
  }

  function mostrarPosicion() {
    setFen(partida.current.fen());
    setHistorial(partida.current.history({ verbose: true }));
    setVista(null);
    if (conEvaluacion) void evaluar();
  }

  function deshacer() {
    const hayMias = partida.current.history({ verbose: true }).some((movimiento) => movimiento.color === miLetra);
    if (fin?.motivo === 'abandono' || !hayMias) return;
    cancelarRival();
    setFin(null);
    partida.current.undo();
    if (partida.current.turn() !== miLetra) partida.current.undo();
    const quedan = partida.current.history().length;
    setPerdidas((actuales) => Object.fromEntries(Object.entries(actuales).filter(([indice]) => Number(indice) < quedan)));
    mostrarPosicion();
    avisosActuales.current.alDeshacer?.();
  }

  async function pedirPista() {
    if (!esMiTurno) return;
    setBuscandoPista(true);
    try {
      const { mejor } = await analizar(partida.current.fen(), 900);
      const jugada = uciAJugada(mejor);
      setPista([jugada.from, jugada.to]);
    } catch {
      avisosActuales.current.alError?.('No se ha podido calcular la pista.');
    } finally {
      setBuscandoPista(false);
    }
  }

  function abandonar() {
    if (fin) return;
    cancelarRival();
    const terminada: FinPartida = { motivo: 'abandono', ganador: color === 'white' ? 'black' : 'white' };
    setFin(terminada);
    avisosActuales.current.alTerminar?.(terminada);
  }

  function reiniciar() {
    cancelarRival();
    partida.current = new Chess(fenInicial);
    setFin(null);
    setEvaluacion(null);
    setPerdidas({});
    mostrarPosicion();
    pedirRival();
  }

  function verJugada(indice: number | null) {
    if (indice === null || indice >= historial.length - 1) {
      setVista(null);
      return;
    }
    setVista(Math.max(-1, indice));
  }

  const fenVista = useMemo(() => {
    if (vista === null) return fen;
    const copia = new Chess(fenInicial);
    historial.slice(0, vista + 1).forEach((movimiento) => copia.move(movimiento.san));
    return copia.fen();
  }, [vista, fen, fenInicial, historial]);

  return {
    posicion,
    fen,
    fenVista,
    vista,
    historial,
    ultima: vista === null ? ultima : (historial[vista] ?? null),
    fin,
    pensando,
    esMiTurno,
    premovimiento,
    pista,
    buscandoPista,
    evaluacion,
    aviso,
    calificaciones,
    precision: precisionMedia(Object.values(perdidas)),
    puedeDeshacer: historial.some((movimiento) => movimiento.color === miLetra) && fin?.motivo !== 'abandono',
    jugar,
    deshacer,
    reintentarRival: pedirRival,
    pedirPista,
    abandonar,
    reiniciar,
    verJugada,
    quitarPremovimiento: () => {
      premovimientoGuardado.current = null;
      setPremovimiento(null);
    },
    cerrarAviso: () => setAviso(null),
  };
}

export type Partida = ReturnType<typeof usePartida>;
