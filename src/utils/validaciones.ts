const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NOMBRE_USUARIO = /^[a-z0-9_]{3,30}$/;

export function validarEmail(valor: string): string | undefined {
  if (!valor.trim()) return 'Escribe tu correo';
  if (!EMAIL.test(valor.trim())) return 'El correo debe tener el formato nombre@dominio.es';
  return undefined;
}

export function validarNombreUsuario(valor: string): string | undefined {
  if (!valor) return 'Escribe un nombre de usuario';
  if (valor.length < 3) return 'Mínimo 3 caracteres';
  if (!NOMBRE_USUARIO.test(valor)) return 'Solo minúsculas, números y guion bajo';
  return undefined;
}

export function validarContrasena(valor: string): string | undefined {
  if (!valor) return 'Escribe una contraseña';
  if (valor.length < 8) return 'Mínimo 8 caracteres';
  if (valor.length > 72) return 'Máximo 72 caracteres';
  if (!/[a-zA-Z]/.test(valor) || !/\d/.test(valor)) return 'Usa al menos una letra y un número';
  return undefined;
}

export function validarUrlOpcional(valor: string): string | undefined {
  if (!valor.trim()) return undefined;
  try {
    const url = new URL(valor.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return 'La dirección debe empezar por https://';
    return undefined;
  } catch {
    return 'Escribe una dirección completa, por ejemplo https://imagenes.es/portada.png';
  }
}

export function validarLongitud(valor: string, min: number, max: number, campo: string): string | undefined {
  const texto = valor.trim();
  if (min > 0 && !texto) return `Escribe ${campo}`;
  if (texto.length < min) return `Mínimo ${min} caracteres`;
  if (texto.length > max) return `Máximo ${max} caracteres`;
  return undefined;
}

export type NivelSeguridad = 0 | 1 | 2 | 3 | 4;

export function seguridadContrasena(valor: string): NivelSeguridad {
  if (!valor) return 0;
  let puntos = 0;
  if (valor.length >= 8) puntos++;
  if (valor.length >= 12) puntos++;
  if (/[a-z]/.test(valor) && /[A-Z]/.test(valor)) puntos++;
  if (/\d/.test(valor) && /[^a-zA-Z0-9]/.test(valor)) puntos++;
  return Math.max(1, puntos) as NivelSeguridad;
}

export function mascaraNombreUsuario(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 30);
}

export function mascaraEmail(valor: string): string {
  return valor.replace(/\s/g, '').toLowerCase();
}

export function sinVacios<T extends Record<string, string | undefined>>(errores: T): Partial<T> {
  return Object.fromEntries(Object.entries(errores).filter(([, valor]) => valor)) as Partial<T>;
}
