import type { Errores } from '@/hooks/useForm';
import { sinVacios } from '@/utils/validaciones';

export const MAXIMO_NOMBRE = 60;
export const MAXIMO_DESCRIPCION = 500;

export interface ValoresColeccion extends Record<string, string | boolean> {
  nombre: string;
  descripcion: string;
  publica: boolean;
}

export function validarColeccion(v: ValoresColeccion): Errores<ValoresColeccion> {
  const nombre = v.nombre.trim();
  return sinVacios({
    nombre: nombre.length < 3 || nombre.length > MAXIMO_NOMBRE ? `El nombre es obligatorio (3 a ${MAXIMO_NOMBRE} caracteres)` : undefined,
    descripcion: v.descripcion.length > MAXIMO_DESCRIPCION ? `Máximo ${MAXIMO_DESCRIPCION} caracteres` : undefined,
  });
}
