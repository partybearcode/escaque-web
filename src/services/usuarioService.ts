import type { Dificultad, Rol, Usuario } from '@/types';
import { peticion } from './api';

export type NivelApi = 'FACIL' | 'MEDIA' | 'DIFICIL';

export interface UsuarioApi {
  id: number;
  nombreUsuario: string;
  email: string;
  rol?: Rol;
  rating: number;
  rachaActual: number;
  nivelPreferido?: NivelApi;
  creadoEn: string;
}

export function aUsuario(datos: UsuarioApi): Usuario {
  return {
    nombreUsuario: datos.nombreUsuario,
    email: datos.email,
    rol: datos.rol ?? 'JUGADOR',
    nivelElegido: (datos.nivelPreferido ?? 'MEDIA').toLowerCase() as Dificultad,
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

export async function actualizarPerfil(cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>): Promise<Usuario> {
  const cuerpo = { nombreUsuario: cambios.nombreUsuario, email: cambios.email, nivelPreferido: aNivelApi(cambios.nivelElegido) };
  return aUsuario(await peticion<UsuarioApi>('/usuarios/me', { metodo: 'PUT', cuerpo }));
}

export function eliminarCuenta(): Promise<void> {
  return peticion<void>('/usuarios/me', { metodo: 'DELETE' });
}

export interface Estadisticas {
  rating: number;
  xp: number;
  nivel: number;
  rachaActual: number;
  rachaMaxima: number;
  intentos: number;
  resueltos: number;
  porcentajeAcierto: number;
}

export interface Logro {
  codigo: string;
  nombre: string;
  descripcion: string;
  conseguidoEn: string;
}

export function leerEstadisticas(): Promise<Estadisticas> {
  return peticion<Estadisticas>('/usuarios/me/estadisticas');
}

export function leerLogros(): Promise<Logro[]> {
  return peticion<Logro[]>('/usuarios/me/logros');
}

export function cambiarContrasena(actual: string, nueva: string): Promise<void> {
  return peticion<void>('/usuarios/me/contrasena', { metodo: 'PUT', cuerpo: { contrasenaActual: actual, contrasenaNueva: nueva } });
}
