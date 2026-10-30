import type { Usuario } from '@/types';

const CLAVE_CUENTAS = 'escaque.cuentas';
const CLAVE_SESION = 'escaque.sesion';

interface Cuenta {
  usuario: Usuario;
  hashContrasena: string;
}

export class ErrorCuenta extends Error {
  readonly campo?: 'email' | 'nombreUsuario';

  constructor(mensaje: string, campo?: 'email' | 'nombreUsuario') {
    super(mensaje);
    this.name = 'ErrorCuenta';
    this.campo = campo;
  }
}

async function resumir(texto: string): Promise<string> {
  const datos = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest('SHA-256', datos);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function leerCuentas(): Cuenta[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CUENTAS) ?? '[]') as Cuenta[];
  } catch {
    return [];
  }
}

function guardarCuentas(cuentas: Cuenta[]): void {
  localStorage.setItem(CLAVE_CUENTAS, JSON.stringify(cuentas));
}

export async function crearCuenta(datos: Omit<Usuario, 'rating' | 'racha' | 'creadoEn'>, contrasena: string): Promise<Usuario> {
  const cuentas = leerCuentas();
  if (cuentas.some((c) => c.usuario.email === datos.email)) {
    throw new ErrorCuenta('Ya hay una cuenta con ese correo. Inicia sesión o usa otro correo.', 'email');
  }
  if (cuentas.some((c) => c.usuario.nombreUsuario === datos.nombreUsuario)) {
    throw new ErrorCuenta('Ese nombre de usuario ya está cogido. Prueba con otro.', 'nombreUsuario');
  }
  const usuario: Usuario = { ...datos, rating: 1200, racha: 0, creadoEn: new Date().toISOString() };
  guardarCuentas([...cuentas, { usuario, hashContrasena: await resumir(contrasena) }]);
  return usuario;
}

export async function comprobarCredenciales(email: string, contrasena: string): Promise<Usuario> {
  const cuenta = leerCuentas().find((c) => c.usuario.email === email);
  if (!cuenta || cuenta.hashContrasena !== (await resumir(contrasena))) {
    throw new ErrorCuenta('El correo o la contraseña no son correctos.');
  }
  return cuenta.usuario;
}

export function actualizarCuenta(emailAnterior: string, usuario: Usuario): void {
  const cuentas = leerCuentas();
  if (usuario.email !== emailAnterior && cuentas.some((c) => c.usuario.email === usuario.email)) {
    throw new ErrorCuenta('Ya hay otra cuenta con ese correo.', 'email');
  }
  guardarCuentas(cuentas.map((c) => (c.usuario.email === emailAnterior ? { ...c, usuario } : c)));
}

export function borrarCuenta(email: string): void {
  guardarCuentas(leerCuentas().filter((c) => c.usuario.email !== email));
}

export const sesion = {
  leer(): Usuario | null {
    const texto = localStorage.getItem(CLAVE_SESION) ?? sessionStorage.getItem(CLAVE_SESION);
    return texto ? (JSON.parse(texto) as Usuario) : null;
  },
  guardar(usuario: Usuario, recordar: boolean): void {
    this.borrar();
    (recordar ? localStorage : sessionStorage).setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  actualizar(usuario: Usuario): void {
    const almacen = localStorage.getItem(CLAVE_SESION) ? localStorage : sessionStorage;
    almacen.setItem(CLAVE_SESION, JSON.stringify(usuario));
  },
  borrar(): void {
    localStorage.removeItem(CLAVE_SESION);
    sessionStorage.removeItem(CLAVE_SESION);
  },
};
