export type Dificultad = 'facil' | 'media' | 'dificil';

export interface Tema {
  codigo: string;
  nombre: string;
}

export interface Puzzle {
  fen: string;
  solucion: string;
}

export interface Coleccion {
  id: number;
  nombre: string;
  descripcion: string;
  tema: string;
  dificultad: Dificultad;
  numPuzzles: number;
  puzzles: Puzzle[];
}

export interface Usuario {
  nombreUsuario: string;
  email: string;
  nivelElegido: Dificultad;
  rating: number;
  racha: number;
  creadoEn: string;
}
