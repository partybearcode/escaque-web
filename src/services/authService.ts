import type { Dificultad, Usuario } from '@/types';
import { ErrorApi, peticion } from './api';
import { aNivelApi, aUsuario, type UsuarioApi } from './usuarioService';

interface RespuestaAuth {
  token: string;
  usuario: UsuarioApi;
}

export interface Acceso {
  token: string;
  usuario: Usuario;
}

export interface DatosRegistro {
  nombreUsuario: string;
  email: string;
  contrasena: string;
  nivelElegido: Dificultad;
}

export interface Disponibilidad {
  emailLibre: boolean;
  nombreUsuarioLibre: boolean;
}

export const OCUPADO = {
  email: 'Ya hay una cuenta con este correo. Si es tuya, inicia sesión.',
  nombreUsuario: 'Ese nombre de usuario ya está cogido. Prueba con otro.',
};

export type CampoCuenta = 'email' | 'nombreUsuario' | 'contrasena';

export function camposOcupados({ emailLibre, nombreUsuarioLibre }: Disponibilidad): Partial<Record<CampoCuenta, string>> {
  return {
    ...(emailLibre ? {} : { email: OCUPADO.email }),
    ...(nombreUsuarioLibre ? {} : { nombreUsuario: OCUPADO.nombreUsuario }),
  };
}

export function erroresDeCampos(error: unknown): Partial<Record<CampoCuenta, string>> {
  if (!(error instanceof ErrorApi)) return {};
  if (error.estado !== 409) return error.errores;
  return error.message.includes('email') ? { email: OCUPADO.email } : { nombreUsuario: OCUPADO.nombreUsuario };
}

function aAcceso({ token, usuario }: RespuestaAuth): Acceso {
  return { token, usuario: aUsuario(usuario) };
}

export function comprobarDisponibilidad(datos: { email?: string; nombreUsuario?: string }): Promise<Disponibilidad> {
  const parametros = new URLSearchParams();
  if (datos.email) parametros.set('email', datos.email);
  if (datos.nombreUsuario) parametros.set('nombreUsuario', datos.nombreUsuario);
  return peticion<Disponibilidad>(`/auth/disponibilidad?${parametros}`).catch((error: unknown) => {
    if (error instanceof ErrorApi && error.estado === 404) return { emailLibre: true, nombreUsuarioLibre: true };
    throw error;
  });
}

export async function registrar({ nivelElegido, ...datos }: DatosRegistro): Promise<Acceso> {
  return aAcceso(await peticion<RespuestaAuth>('/auth/registro', { metodo: 'POST', cuerpo: { ...datos, nivelPreferido: aNivelApi(nivelElegido) } }));
}

export async function entrar(email: string, contrasena: string): Promise<Acceso> {
  return aAcceso(await peticion<RespuestaAuth>('/auth/login', { metodo: 'POST', cuerpo: { email, contrasena } }));
}
