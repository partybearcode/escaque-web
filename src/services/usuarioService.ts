import type { Dificultad, Usuario } from '@/types';
import { peticion } from './api';

type NivelApi = 'FACIL' | 'MEDIA' | 'DIFICIL';

export interface UsuarioApi {
  id: number;
  nombreUsuario: string;
  email: string;
  rating: number;
  rachaActual: number;
  nivelPreferido: NivelApi;
  creadoEn: string;
}

export function aUsuario(datos: UsuarioApi): Usuario {
  return {
    nombreUsuario: datos.nombreUsuario,
    email: datos.email,
    nivelElegido: datos.nivelPreferido.toLowerCase() as Dificultad,
    rating: datos.rating,
    racha: datos.rachaActual,
    creadoEn: datos.creadoEn,
  };
}

export function aNivelApi(nivel: Dificultad): NivelApi {
  return nivel.toUpperCase() as NivelApi;
}

export async function leerPerfil(): Promise<Usuario> {
  return aUsuario(await peticion<UsuarioApi>('/usuarios/me'));
}
