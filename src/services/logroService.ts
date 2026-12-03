import { peticion } from './api';

export type TipoLogro = 'RESUELTOS' | 'RACHA' | 'RATING';

export interface LogroAdmin {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: TipoLogro;
  umbral: number;
  xpRecompensa: number;
}

export type DatosLogro = Omit<LogroAdmin, 'id'>;

export const TIPOS_LOGRO: { valor: TipoLogro; texto: string; unidad: [string, string]; ayuda: string }[] = [
  { valor: 'RESUELTOS', texto: 'Puzzles resueltos', unidad: ['puzzle resuelto', 'puzzles resueltos'], ayuda: 'Puzzles que tiene que resolver.' },
  { valor: 'RACHA', texto: 'Racha de días', unidad: ['día seguido', 'días seguidos'], ayuda: 'Días seguidos que tiene que jugar.' },
  { valor: 'RATING', texto: 'Rating alcanzado', unidad: ['de rating', 'de rating'], ayuda: 'Rating que tiene que alcanzar.' },
];

export function describirUmbral({ tipo, umbral }: Pick<LogroAdmin, 'tipo' | 'umbral'>): string {
  const unidad = TIPOS_LOGRO.find(({ valor }) => valor === tipo)?.unidad ?? ['', ''];
  return `${umbral.toLocaleString('es-ES')} ${umbral === 1 ? unidad[0] : unidad[1]}`;
}

export function listarLogros(): Promise<LogroAdmin[]> {
  return peticion<LogroAdmin[]>('/logros');
}

export function crearLogro(datos: DatosLogro): Promise<LogroAdmin> {
  return peticion<LogroAdmin>('/logros', { metodo: 'POST', cuerpo: datos });
}

export function editarLogro(id: number, datos: DatosLogro): Promise<LogroAdmin> {
  return peticion<LogroAdmin>(`/logros/${id}`, { metodo: 'PUT', cuerpo: datos });
}

export function borrarLogro(id: number): Promise<void> {
  return peticion<void>(`/logros/${id}`, { metodo: 'DELETE' });
}
