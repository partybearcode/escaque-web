import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Puzzle } from '@/types';
import { usePuzzle } from './usePuzzle';

const INICIAL = 'rnbqkbnr/ppppp2p/8/5pp1/4P3/2N5/PPPP1PPP/R1BQKBNR w - - 0 1';
const puzzle = { id: 1, fen: INICIAL, solucion: 'd1h5', rating: 1000, temas: [] } as unknown as Puzzle;
const dosJugadas = { ...puzzle, fen: 'r5k1/5pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1', solucion: 'a1a8 g8h7 a8a1' } as Puzzle;

describe('usePuzzle', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('enseña la jugada fallada y después la deshace', () => {
    const alFallar = vi.fn();
    const { result } = renderHook(() => usePuzzle(puzzle, { alFallar }));
    act(() => {
      result.current.jugar({ from: 'e4', to: 'e5' });
    });
    expect(result.current.estado).toBe('fallo');
    expect(result.current.fallos).toBe(1);
    expect(result.current.fallida).toEqual({ from: 'e4', to: 'e5' });
    expect(result.current.fen).not.toBe(INICIAL);
    expect(alFallar).toHaveBeenCalledOnce();
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(result.current.fen).toBe(INICIAL);
    expect(result.current.esperandoRival).toBe(false);
  });

  it('da la pista en dos pasos: primero la pieza y después la flecha', () => {
    const { result } = renderHook(() => usePuzzle(puzzle));
    act(() => result.current.pedirPista());
    expect(result.current.casillaPista).toBe('d1');
    expect(result.current.flechaPista).toBeNull();
    act(() => result.current.pedirPista());
    expect(result.current.flechaPista).toEqual(['d1', 'h5']);
    act(() => result.current.pedirPista());
    expect(result.current.pistas).toBe(2);
  });

  it('resuelve el puzzle y avisa', () => {
    const alResolver = vi.fn();
    const { result } = renderHook(() => usePuzzle(puzzle, { alResolver }));
    act(() => {
      result.current.jugar({ from: 'd1', to: 'h5' });
    });
    expect(result.current.estado).toBe('resuelto');
    expect(alResolver).toHaveBeenCalledOnce();
  });

  it('responde el rival y deja deshacer la pareja de jugadas', () => {
    const alMover = vi.fn();
    const { result } = renderHook(() => usePuzzle(dosJugadas, { alMover }));
    act(() => {
      result.current.jugar({ from: 'a1', to: 'a8' });
    });
    expect(result.current.esperandoRival).toBe(true);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(alMover).toHaveBeenLastCalledWith(expect.objectContaining({ san: 'Kh7' }), 'rival');
    expect(result.current.puedeDeshacer).toBe(true);
    act(() => result.current.deshacer());
    expect(result.current.fen).toBe(dosJugadas.fen);
  });
});
