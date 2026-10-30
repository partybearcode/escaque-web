import type { Coleccion } from '@/types';

export interface Filtros {
  texto: string;
  tema: string;
  dificultad: string;
}

export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function filtrarColecciones(colecciones: Coleccion[], { texto, tema, dificultad }: Filtros): Coleccion[] {
  const buscado = normalizar(texto);
  return colecciones.filter(
    (c) =>
      (!buscado || normalizar(`${c.nombre} ${c.descripcion}`).includes(buscado)) &&
      (!tema || c.tema === tema) &&
      (!dificultad || c.dificultad === dificultad),
  );
}
