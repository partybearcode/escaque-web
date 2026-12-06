export type Dificultad = 'facil' | 'media' | 'dificil';

export type Rol = 'JUGADOR' | 'ADMIN';

export interface Tema {
  codigo: string;
  nombre: string;
}

export interface Puzzle {
  id: number;
  fen: string;
  solucion: string;
  rating: number;
  fuente?: string | null;
  temas: Tema[];
  orden?: number;
}

export interface Coleccion {
  id: number;
  nombre: string;
  descripcion: string;
  numPuzzles: number;
  dificultad: Dificultad;
  tema: string | null;
  ratingMedio: number;
  fenPortada: string | null;
  resueltos: number | null;
  publica: boolean;
  oficial: boolean;
  importada: boolean;
  autorNombre: string | null;
  local: boolean;
}

export interface Pagina<T> {
  contenido: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
}

export interface Usuario {
  nombreUsuario: string;
  email: string;
  rol: Rol;
  nivelElegido: Dificultad;
  rating: number;
  racha: number;
  creadoEn: string;
}
