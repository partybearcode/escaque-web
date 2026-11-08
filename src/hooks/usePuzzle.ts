import { Chess, type Move, type Square } from 'chess.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Puzzle } from '@/types';
import { comprobarJugada, separarSolucion, uciAJugada, type Jugada } from '@/utils/ajedrez';

export type EstadoPuzzle = 'jugando' | 'fallo' | 'resuelto' | 'visto';
export type Autor = 'jugador' | 'rival';

export interface AvisosPuzzle {
  alMover?(movimiento: Move, autor: Autor): void;
  alFallar?(jugada: Jugada): void;
  alResolver?(): void;
  alPedirPista?(): void;
}

const PAUSA_RIVAL_MS = 550;
const PAUSA_FALLO_MS = 650;

export function usePuzzle(puzzle: Puzzle, avisos: AvisosPuzzle = {}) {
  const solucion = separarSolucion(puzzle.solucion);
  const partida = useRef(new Chess(puzzle.fen));
  const avisosActuales = useRef(avisos);
  const temporizadores = useRef<number[]>([]);
  const [fen, setFen] = useState(puzzle.fen);
  const [jugadas, setJugadas] = useState<string[]>([]);
  const [paso, setPaso] = useState(0);
  const [estado, setEstado] = useState<EstadoPuzzle>('jugando');
  const [fallos, setFallos] = useState(0);
  const [pistas, setPistas] = useState(0);
  const [nivelPista, setNivelPista] = useState(0);
  const [ultima, setUltima] = useState<Jugada | null>(null);
  const [fallida, setFallida] = useState<Jugada | null>(null);
  const [esperandoRival, setEsperandoRival] = useState(false);
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    avisosActuales.current = avisos;
  });

  useEffect(() => () => temporizadores.current.forEach((id) => window.clearTimeout(id)), []);

  const posicion = useMemo(() => new Chess(fen), [fen]);
  const terminado = estado === 'resuelto' || estado === 'visto';
  const siguienteJugada = solucion[paso] ? uciAJugada(solucion[paso]) : null;

  useEffect(() => {
    if (terminado) return;
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [terminado]);

  function despues(ms: number, accion: () => void) {
    temporizadores.current.push(window.setTimeout(accion, ms));
  }

  function mostrarPartida() {
    setFen(partida.current.fen());
    setJugadas(partida.current.history());
  }

  function empezar() {
    temporizadores.current.forEach((id) => window.clearTimeout(id));
    partida.current = new Chess(puzzle.fen);
    mostrarPartida();
    setPaso(0);
    setEstado('jugando');
    setFallos(0);
    setPistas(0);
    setNivelPista(0);
    setUltima(null);
    setFallida(null);
    setEsperandoRival(false);
    setSegundos(0);
  }

  function hacer(uci: string, autor: Autor) {
    const jugada = uciAJugada(uci);
    const movimiento = partida.current.move({ from: jugada.from, to: jugada.to, promotion: jugada.promocion });
    mostrarPartida();
    setUltima(jugada);
    avisosActuales.current.alMover?.(movimiento, autor);
  }

  function mostrarFallo(jugada: Jugada) {
    const prueba = new Chess(partida.current.fen());
    prueba.move({ from: jugada.from, to: jugada.to, promotion: jugada.promocion ?? 'q' });
    setFen(prueba.fen());
    setFallida(jugada);
    setEsperandoRival(true);
    despues(PAUSA_FALLO_MS, () => {
      setFen(partida.current.fen());
      setEsperandoRival(false);
    });
  }

  function jugar(jugada: Jugada): boolean {
    if (terminado || esperandoRival) return false;

    const resultado = comprobarJugada(partida.current, jugada, solucion[paso], paso === solucion.length - 1);
    if (resultado === 'ilegal') return false;
    if (resultado === 'incorrecta') {
      setFallos((n) => n + 1);
      setEstado('fallo');
      mostrarFallo(jugada);
      avisosActuales.current.alFallar?.(jugada);
      return true;
    }

    const movimiento = partida.current.history({ verbose: true }).at(-1);
    mostrarPartida();
    setUltima(jugada);
    setFallida(null);
    setNivelPista(0);
    if (movimiento) avisosActuales.current.alMover?.(movimiento, 'jugador');
    if (resultado === 'resuelto') {
      setEstado('resuelto');
      avisosActuales.current.alResolver?.();
      return true;
    }

    setEstado('jugando');
    setEsperandoRival(true);
    despues(PAUSA_RIVAL_MS, () => {
      hacer(solucion[paso + 1], 'rival');
      setEsperandoRival(false);
      if (paso + 2 >= solucion.length) {
        setEstado('resuelto');
        avisosActuales.current.alResolver?.();
      } else setPaso(paso + 2);
    });
    return true;
  }

  function pedirPista() {
    if (terminado || esperandoRival || nivelPista >= 2) return;
    setPistas((n) => n + 1);
    setNivelPista(nivelPista + 1);
    setEstado('jugando');
    avisosActuales.current.alPedirPista?.();
  }

  function deshacer() {
    if (terminado || esperandoRival || paso === 0) return;
    partida.current.undo();
    partida.current.undo();
    mostrarPartida();
    setUltima(null);
    setFallida(null);
    setNivelPista(0);
    setPaso(paso - 2);
    setEstado('jugando');
  }

  function verSolucion() {
    if (terminado || esperandoRival) return;
    setFallida(null);
    setNivelPista(0);
    setEstado('visto');
    setEsperandoRival(true);
    solucion.slice(paso).forEach((uci, indice) => {
      despues(indice * PAUSA_RIVAL_MS, () => hacer(uci, indice % 2 === 0 ? 'jugador' : 'rival'));
    });
    despues(solucion.slice(paso).length * PAUSA_RIVAL_MS, () => setEsperandoRival(false));
  }

  function reintentar() {
    setEstado('jugando');
    setFallida(null);
  }

  const casillaPista: Square | null = nivelPista >= 1 && siguienteJugada && !terminado ? siguienteJugada.from : null;
  const flechaPista: [Square, Square] | null = nivelPista >= 2 && siguienteJugada && !terminado ? [siguienteJugada.from, siguienteJugada.to] : null;

  return {
    posicion,
    fen,
    jugadas,
    estado,
    fallos,
    pistas,
    nivelPista,
    segundos,
    casillaPista,
    flechaPista,
    ultima,
    fallida,
    esperandoRival,
    puedeDeshacer: paso > 0 && !terminado && !esperandoRival,
    jugar,
    pedirPista,
    deshacer,
    verSolucion,
    reintentar,
    empezar,
  };
}
