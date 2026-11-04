import { useDatos } from './useDatos';
import { leerTemas } from '@/services/puzzleService';

export function useTemas() {
  const { datos } = useDatos(leerTemas);
  const temas = datos ?? [];
  const nombreTema = (codigo: string | null) => temas.find((tema) => tema.codigo === codigo)?.nombre ?? '';
  return { temas, nombreTema };
}
