import type { BadgeTono } from '@/components/ui/Badge';
import type { Dificultad } from '@/types';

export const DIFICULTADES: Record<Dificultad, { nombre: string; tono: BadgeTono; ratingMin: number; ratingMax: number }> = {
  facil: { nombre: 'Fácil', tono: 'verde', ratingMin: 100, ratingMax: 1199 },
  media: { nombre: 'Media', tono: 'azul', ratingMin: 1200, ratingMax: 1349 },
  dificil: { nombre: 'Difícil', tono: 'dorado', ratingMin: 1350, ratingMax: 3500 },
};

export function dificultadDeRating(rating: number): Dificultad {
  if (rating < DIFICULTADES.media.ratingMin) return 'facil';
  return rating < DIFICULTADES.dificil.ratingMin ? 'media' : 'dificil';
}
