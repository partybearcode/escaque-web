import type { Usuario } from '@/types';

const CLAVE = 'escaque.sesion';

interface Sesion {
  token: string;
  usuario: Usuario;
}

function leer(): Sesion | null {
  const texto = sessionStorage.getItem(CLAVE) ?? localStorage.getItem(CLAVE);
  if (!texto) return null;
  try {
    return JSON.parse(texto) as Sesion;
  } catch {
    return null;
  }
}

function almacenActual(): Storage {
  return localStorage.getItem(CLAVE) ? localStorage : sessionStorage;
}

export const sesionGuardada = {
  token: () => leer()?.token ?? null,
  usuario: () => leer()?.usuario ?? null,
  guardar(token: string, usuario: Usuario, recordar: boolean) {
    this.borrar();
    (recordar ? localStorage : sessionStorage).setItem(CLAVE, JSON.stringify({ token, usuario }));
  },
  actualizarUsuario(usuario: Usuario) {
    const actual = leer();
    if (actual) almacenActual().setItem(CLAVE, JSON.stringify({ ...actual, usuario }));
  },
  borrar() {
    sessionStorage.removeItem(CLAVE);
    localStorage.removeItem(CLAVE);
  },
};
