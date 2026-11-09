import { useEffect, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { useJuegoPiezas, useTemaTablero } from '@/context/AjustesContext';
import { turnoDe } from '@/utils/ajedrez';
import { piezasDelJuego, type JuegoPiezas } from './juegosPiezas';
import { estilosTema, type TemaTablero } from './temasTablero';

interface MiniTableroProps {
  fen: string;
  ancho?: number;
  tema?: TemaTablero;
  piezas?: JuegoPiezas;
}

export function MiniTablero({ fen, ancho, tema, piezas }: MiniTableroProps) {
  const caja = useRef<HTMLDivElement>(null);
  const [medido, setMedido] = useState(0);
  const temaElegido = useTemaTablero();
  const colores = estilosTema(tema ?? temaElegido);
  const juegoElegido = useJuegoPiezas();

  useEffect(() => {
    if (ancho || !caja.current) return;
    const observador = new ResizeObserver(([entrada]) => setMedido(Math.floor(entrada.contentRect.width)));
    observador.observe(caja.current);
    return () => observador.disconnect();
  }, [ancho]);

  const tamano = ancho ?? medido;

  return (
    <div ref={caja} aria-hidden="true" style={{ width: ancho ?? '100%', contain: ancho ? undefined : 'inline-size', pointerEvents: 'none' }}>
      {tamano > 0 && (
        <Chessboard
          position={fen}
          boardWidth={tamano}
          boardOrientation={turnoDe(fen)}
          arePiecesDraggable={false}
          showBoardNotation={false}
          animationDuration={0}
          customLightSquareStyle={colores.claras}
          customDarkSquareStyle={colores.oscuras}
          customPieces={piezasDelJuego(piezas ?? juegoElegido)}
          customBoardStyle={{ borderRadius: '6px', boxShadow: '0 4px 10px rgb(0 0 0 / 18%)' }}
        />
      )}
    </div>
  );
}
