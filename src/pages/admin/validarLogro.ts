import type { Errores } from '@/hooks/useForm';
import { TIPOS_LOGRO } from '@/services/logroService';
import { sinVacios } from '@/utils/validaciones';

export interface ValoresLogro extends Record<string, string> {
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  umbral: string;
  xpRecompensa: string;
}

export const MAX_NOMBRE = 50;
export const MAX_DESCRIPCION = 255;

function conTexto(texto: string, max: number, siVacio: string): string | undefined {
  if (!texto.trim()) return siVacio;
  return texto.trim().length > max ? `Como mucho ${max} caracteres` : undefined;
}

function enRango(texto: string, min: number, max: number, mensaje: string): string | undefined {
  const valor = Number(texto);
  if (!texto.trim()) return 'Este campo es obligatorio';
  return Number.isInteger(valor) && valor >= min && valor <= max ? undefined : mensaje;
}

export function validarLogro(v: ValoresLogro): Errores<ValoresLogro> {
  return sinVacios({
    codigo: /^[A-Z0-9_]{3,30}$/.test(v.codigo) ? undefined : 'De 3 a 30 caracteres en mayúsculas, números o guion bajo',
    nombre: conTexto(v.nombre, MAX_NOMBRE, 'Escribe el nombre del logro'),
    descripcion: conTexto(v.descripcion, MAX_DESCRIPCION, 'Explica cómo se consigue'),
    tipo: TIPOS_LOGRO.some(({ valor }) => valor === v.tipo) ? undefined : 'Elige un tipo',
    umbral: enRango(v.umbral, 1, 100000, 'Un número entero de 1 a 100000'),
    xpRecompensa: enRango(v.xpRecompensa, 0, 10000, 'Un número entero de 0 a 10000'),
  });
}
