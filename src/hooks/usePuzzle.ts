import { Chess, type Square } from 'chess.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Puzzle } from '@/types';
import { comprobarJugada, separarSolucion, uciAJugada, type Jugada } from '@/utils/ajedrez';

export type EstadoPuzzle = 'jugando' | 'fallo' | 'resuelto' | 'visto';

const PAUSA_RIVAL_MS = 500;

export function usePuzzle(puzzle: Puzzle) {
  const solucion = separarSolucion(puzzle.solucion);
  const partida = useRef(new Chess(puzzle.fen));
  const [fen, setFen] = useState(puzzle.fen);
  const [jugadas, setJugadas] = useState<string[]>([]);
  const [paso, setPaso] = useState(0);
  const [estado, setEstado] = useState<EstadoPuzzle>('jugando');
  const [fallos, setFallos] = useState(0);
  const [pistas, setPistas] = useState(0);
  const [casillaPista, setCasillaPista] = useState<Square | null>(null);
  const [ultima, setUltima] = useState<Jugada | null>(null);
  const [esperandoRival, setEsperandoRival] = useState(false);
  const [segundos, setSegundos] = useState(0);

  const posicion = useMemo(() => new Chess(fen), [fen]);

  function mostrarPartida() {
    setFen(partida.current.fen());
    setJugadas(partida.current.history());
  }

  function empezar() {
    partida.current = new Chess(puzzle.fen);
    mostrarPartida();
    setPaso(0);
    setEstado('jugando');
    setFallos(0);
    setPistas(0);
    setCasillaPista(null);
    setUltima(null);
    setSegundos(0);
  }

  const terminado = estado === 'resuelto' || estado === 'visto';
  useEffect(() => {
    if (terminado) return;
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [terminado]);

  function hacer(uci: string) {
    const jugada = uciAJugada(uci);
    partida.current.move({ from: jugada.from, to: jugada.to, promotion: jugada.promocion });
    mostrarPartida();
    setUltima(jugada);
  }

  function jugar(jugada: Jugada): boolean {
    if (terminado || esperandoRival) return false;

    const resultado = comprobarJugada(partida.current, jugada, solucion[paso], paso === solucion.length - 1);
    if (resultado === 'ilegal') return false;
    if (resultado === 'incorrecta') {
      setFallos((n) => n + 1);
      setEstado('fallo');
      return false;
    }

    mostrarPartida();
    setUltima(jugada);
    setCasillaPista(null);
    if (resultado === 'resuelto') {
      setEstado('resuelto');
      return true;
    }

    setEstado('jugando');
    setEsperandoRival(true);
    window.setTimeout(() => {
      hacer(solucion[paso + 1]);
      setEsperandoRival(false);
      if (paso + 2 >= solucion.length) setEstado('resuelto');
      else setPaso(paso + 2);
    }, PAUSA_RIVAL_MS);
    return true;
  }

  function pedirPista() {
    if (terminado || casillaPista) return;
    setPistas((n) => n + 1);
    setCasillaPista(uciAJugada(solucion[paso]).from);
  }

  function deshacer() {
    if (terminado || esperandoRival || paso === 0) return;
    partida.current.undo();
    partida.current.undo();
    mostrarPartida();
    setUltima(null);
    setPaso(paso - 2);
    setEstado('jugando');
  }

  function verSolucion() {
    if (terminado || esperandoRival) return;
    solucion.slice(paso).forEach(hacer);
    setCasillaPista(null);
    setEstado('visto');
  }

  return {
    posicion,
    fen,
    jugadas,
    estado,
    fallos,
    pistas,
    segundos,
    casillaPista,
    ultima,
    esperandoRival,
    puedeDeshacer: paso > 0 && !terminado && !esperandoRival,
    jugar,
    pedirPista,
    deshacer,
    verSolucion,
    reintentar: () => setEstado('jugando'),
    empezar,
  };
}
