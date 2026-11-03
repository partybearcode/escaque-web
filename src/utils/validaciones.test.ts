import { describe, expect, it } from 'vitest';
import {
  mascaraNombreUsuario,
  seguridadContrasena,
  validarContrasena,
  validarEmail,
  validarNombreUsuario,
  validarUrlOpcional,
} from './validaciones';

describe('validación de formularios', () => {
  it('acepta un correo válido y rechaza uno sin dominio', () => {
    expect(validarEmail('raul@escaque.es')).toBeUndefined();
    expect(validarEmail('raul@escaque')).toBeDefined();
    expect(validarEmail('')).toBe('Escribe tu correo');
  });

  it('exige 8 caracteres con letra y número en la contraseña', () => {
    expect(validarContrasena('corta1')).toBe('Mínimo 8 caracteres');
    expect(validarContrasena('sinnumeros')).toBeDefined();
    expect(validarContrasena('alfil2024')).toBeUndefined();
    expect(validarContrasena('a1'.repeat(37))).toBe('Máximo 72 caracteres');
  });

  it('aplica la máscara del nombre de usuario', () => {
    expect(mascaraNombreUsuario('Raúl Arroyo!')).toBe('raularroyo');
    expect(validarNombreUsuario('ra')).toBe('Mínimo 3 caracteres');
    expect(validarNombreUsuario('raul_99')).toBeUndefined();
    expect(mascaraNombreUsuario('raul.arroyo')).toBe('raularroyo');
    expect(validarNombreUsuario('raul.99')).toBe('Solo minúsculas, números y guion bajo');
  });

  it('la URL de portada es opcional pero debe ser http o https', () => {
    expect(validarUrlOpcional('')).toBeUndefined();
    expect(validarUrlOpcional('https://img.es/a.png')).toBeUndefined();
    expect(validarUrlOpcional('ftp://img.es/a.png')).toBeDefined();
    expect(validarUrlOpcional('portada')).toBeDefined();
  });

  it('puntúa la seguridad de la contraseña', () => {
    expect(seguridadContrasena('')).toBe(0);
    expect(seguridadContrasena('abc')).toBe(1);
    expect(seguridadContrasena('Alfil2024!largo')).toBe(4);
  });
});
