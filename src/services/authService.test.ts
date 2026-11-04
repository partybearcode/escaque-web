import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi } from './api';
import { camposOcupados, comprobarDisponibilidad, entrar, erroresDeCampos, OCUPADO, registrar } from './authService';

describe('servicio de cuentas', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('envía el nivel en mayúsculas y adapta el usuario que devuelve el backend', async () => {
    const usuarioApi = { id: 7, nombreUsuario: 'raul', email: 'raul@escaque.es', rating: 1200, rachaActual: 2, nivelPreferido: 'MEDIA', creadoEn: '2026-11-03T10:00:00' };
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ token: 'jwt', usuario: usuarioApi }), { status: 201 }));
    vi.stubGlobal('fetch', fetch);

    const acceso = await registrar({ nombreUsuario: 'raul', email: 'raul@escaque.es', contrasena: 'ajedrez2026', nivelElegido: 'media' });

    expect(JSON.parse(fetch.mock.calls[0][1].body).nivelPreferido).toBe('MEDIA');
    expect(acceso).toEqual({ token: 'jwt', usuario: expect.objectContaining({ nombreUsuario: 'raul', nivelElegido: 'media', racha: 2 }) });
  });

  it('marca los campos ocupados', () => {
    expect(camposOcupados({ emailLibre: false, nombreUsuarioLibre: true })).toEqual({ email: OCUPADO.email });
    expect(camposOcupados({ emailLibre: true, nombreUsuarioLibre: true })).toEqual({});
  });

  it('traduce un conflicto 409 al campo que corresponde', () => {
    expect(erroresDeCampos(new ErrorApi('Ya existe una cuenta con ese email', 409))).toEqual({ email: OCUPADO.email });
    expect(erroresDeCampos(new ErrorApi('Ese nombre de usuario ya está en uso', 409))).toEqual({ nombreUsuario: OCUPADO.nombreUsuario });
    expect(erroresDeCampos(new Error('otro'))).toEqual({});
  });

  it('entra con correo y contraseña y devuelve el token', async () => {
    const usuarioApi = { id: 7, nombreUsuario: 'raul', email: 'raul@escaque.es', rating: 1200, rachaActual: 0, nivelPreferido: 'FACIL', creadoEn: '2026-11-03T10:00:00' };
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ token: 'jwt', usuario: usuarioApi }), { status: 200 }));
    vi.stubGlobal('fetch', fetch);

    const acceso = await entrar('raul@escaque.es', 'ajedrez2026');

    expect(fetch.mock.calls[0][0]).toMatch(/\/auth\/login$/);
    expect(acceso.token).toBe('jwt');
  });

  it('lanza un error 401 si las credenciales no son correctas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Email o contraseña incorrectos' }), { status: 401 })));

    await expect(entrar('raul@escaque.es', 'mala')).rejects.toMatchObject({ estado: 401 });
  });

  it('si el servidor no tiene la comprobación de disponibilidad deja seguir', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'No encontrado' }), { status: 404 })));

    await expect(comprobarDisponibilidad({ email: 'raul@escaque.es' })).resolves.toEqual({ emailLibre: true, nombreUsuarioLibre: true });
  });
});
