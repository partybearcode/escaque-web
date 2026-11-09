import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorApi, peticion, servidor } from './api';
import { sesionGuardada } from './sesionGuardada';

function responder(estado: number, cuerpo?: unknown) {
  return vi.fn().mockResolvedValue(new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado }));
}

const usuario = { nombreUsuario: 'raul', email: 'raul@escaque.es', rol: 'JUGADOR' as const, nivelElegido: 'facil' as const, rating: 1200, racha: 0, creadoEn: '2026-11-03' };

describe('peticion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sesionGuardada.borrar();
  });

  it('devuelve los datos y envía el token si hay sesión', async () => {
    const fetch = responder(200, { ok: true });
    vi.stubGlobal('fetch', fetch);
    sesionGuardada.guardar('abc', usuario, false);

    await expect(peticion('/usuarios/me')).resolves.toEqual({ ok: true });
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });

  it('convierte el error del backend en ErrorApi con los errores de cada campo', async () => {
    vi.stubGlobal('fetch', responder(400, { detail: 'Revisa los campos marcados', errores: { email: 'El email no es válido' } }));

    const error = await peticion('/auth/registro', { metodo: 'POST', cuerpo: {} }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error).toMatchObject({ estado: 400, message: 'Revisa los campos marcados', errores: { email: 'El email no es válido' } });
  });

  it('marca el servidor como caído si no responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const error = (await peticion('/temas').catch((e: unknown) => e)) as ErrorApi;
    expect(error.estado).toBe(0);
    expect(error.sinServidor).toBe(true);
    expect(servidor.estado()).toBe('caido');
  });

  it('usa el mismo ordenador que la página en el puerto 8080', async () => {
    const fetch = responder(200, []);
    vi.stubGlobal('fetch', fetch);

    await peticion('/temas');
    expect(fetch.mock.calls[0][0]).toBe(`http://${window.location.hostname}:8080/api/temas`);
  });

  it('un error 500 no marca el servidor como caído', async () => {
    vi.stubGlobal('fetch', responder(200, []));
    await peticion('/temas');
    vi.stubGlobal('fetch', responder(500, {}));

    await peticion('/temas').catch(() => null);
    expect(servidor.estado()).toBe('disponible');
  });

  it('una respuesta 204 no tiene cuerpo', async () => {
    vi.stubGlobal('fetch', responder(204));
    await expect(peticion('/usuarios/me', { metodo: 'DELETE' })).resolves.toBeUndefined();
  });
});

describe('sesionGuardada', () => {
  it('usa sessionStorage salvo que se pida recordar', () => {
    sesionGuardada.guardar('t1', usuario, false);
    expect(sessionStorage.getItem('escaque.sesion')).not.toBeNull();
    sesionGuardada.guardar('t2', usuario, true);
    expect(sessionStorage.getItem('escaque.sesion')).toBeNull();
    expect(sesionGuardada.token()).toBe('t2');
    sesionGuardada.borrar();
    expect(sesionGuardada.usuario()).toBeNull();
  });
});
