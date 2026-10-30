import type { BadgeTono } from '@/components/ui/Badge';
import type { Dificultad } from '@/types';

export const DIFICULTADES: Record<Dificultad, { nombre: string; tono: BadgeTono }> = {
  facil: { nombre: 'Fácil', tono: 'verde' },
  media: { nombre: 'Media', tono: 'azul' },
  dificil: { nombre: 'Difícil', tono: 'dorado' },
};
