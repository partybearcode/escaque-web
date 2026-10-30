import { useEffect, useRef } from 'react';

export function useAtajos(atajos: Record<string, () => void>) {
  const actuales = useRef(atajos);

  useEffect(() => {
    actuales.current = atajos;
  });

  useEffect(() => {
    function alPulsarTecla(evento: KeyboardEvent) {
      if (evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement) return;
      actuales.current[evento.key.toLowerCase()]?.();
    }
    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, []);
}
