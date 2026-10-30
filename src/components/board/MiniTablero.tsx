import { useEffect, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { COLORES_TABLERO } from './boardColors';

interface MiniTableroProps {
  fen: string;
  ancho?: number;
}

export function MiniTablero({ fen, ancho }: MiniTableroProps) {
  const caja = useRef<HTMLDivElement>(null);
  const [medido, setMedido] = useState(0);

  useEffect(() => {
    if (ancho || !caja.current) return;
    const observador = new ResizeObserver(([entrada]) => setMedido(Math.floor(entrada.contentRect.width)));
    observador.observe(caja.current);
    return () => observador.disconnect();
  }, [ancho]);

  const turno = fen.split(' ')[1] === 'b' ? 'black' : 'white';
  const tamano = ancho ?? medido;

  return (
    <div ref={caja} aria-hidden="true" style={{ width: ancho ?? '100%', pointerEvents: 'none' }}>
      {tamano > 0 && (
        <Chessboard
          position={fen}
          boardWidth={tamano}
          boardOrientation={turno}
          arePiecesDraggable={false}
          showBoardNotation={false}
          animationDuration={0}
          customLightSquareStyle={COLORES_TABLERO.claras}
          customDarkSquareStyle={COLORES_TABLERO.oscuras}
          customBoardStyle={{ borderRadius: '6px', boxShadow: '0 4px 10px rgb(0 0 0 / 18%)' }}
        />
      )}
    </div>
  );
}
