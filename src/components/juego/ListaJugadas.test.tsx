import { fireEvent, render, screen } from '@testing-library/react';
import { Chess } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { ListaJugadas } from './ListaJugadas';

function historialDe(jugadas: string[], fen?: string) {
  const partida = new Chess(fen);
  jugadas.forEach((jugada) => partida.move(jugada));
  return partida.history({ verbose: true });
}

describe('ListaJugadas', () => {
  it('avisa cuando todavía no hay jugadas', () => {
    render(<ListaJugadas historial={[]} vista={null} blancasEmpiezan alVer={vi.fn()} />);
    expect(screen.getByText('Todavía no hay jugadas')).toBeInTheDocument();
  });

  it('agrupa las jugadas por turno y marca la última', () => {
    render(<ListaJugadas historial={historialDe(['e4', 'e5', 'Nf3'])} vista={null} blancasEmpiezan alVer={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Cf3' })).toHaveAttribute('aria-current', 'true');
  });

  it('deja un hueco cuando empiezan las negras', () => {
    const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
    render(<ListaJugadas historial={historialDe(['e5'], fen)} vista={null} blancasEmpiezan={false} alVer={vi.fn()} />);
    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('pide ver la jugada pulsada y vuelve al final con la última', () => {
    const alVer = vi.fn();
    render(<ListaJugadas historial={historialDe(['e4', 'e5'])} vista={null} blancasEmpiezan alVer={alVer} />);
    fireEvent.click(screen.getByRole('button', { name: 'e4' }));
    fireEvent.click(screen.getByRole('button', { name: 'e5' }));
    expect(alVer).toHaveBeenNthCalledWith(1, 0);
    expect(alVer).toHaveBeenNthCalledWith(2, null);
  });
});
