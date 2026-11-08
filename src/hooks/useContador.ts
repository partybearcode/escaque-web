import { useEffect, useState } from 'react';

const DURACION_MS = 900;

function animacionesReducidas(): boolean {
  return document.documentElement.dataset.animaciones === 'reducidas' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

export function useContador(objetivo: number, desde = 0): number {
  const [valor, setValor] = useState(() => (animacionesReducidas() ? objetivo : desde));

  useEffect(() => {
    let marco = 0;
    const inicio = performance.now();
    const duracion = animacionesReducidas() ? 0 : DURACION_MS;
    function avanzar(ahora: number) {
      const progreso = duracion ? Math.min(1, (ahora - inicio) / duracion) : 1;
      const suavizado = 1 - Math.pow(1 - progreso, 3);
      setValor(Math.round(desde + (objetivo - desde) * suavizado));
      if (progreso < 1) marco = requestAnimationFrame(avanzar);
    }
    marco = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(marco);
  }, [objetivo, desde]);

  return valor;
}
