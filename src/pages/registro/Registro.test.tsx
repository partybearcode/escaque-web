import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Registro } from './Registro';

const usuarioApi = { id: 7, nombreUsuario: 'raul', email: 'raul@escaque.es', rating: 1200, rachaActual: 0, nivelPreferido: 'FACIL', creadoEn: '2026-11-03T10:00:00' };

function responder(cuerpo: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(cuerpo), { status }));
}

function pintar() {
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter>
          <Registro />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

function rellenar() {
  const escribir = (campo: HTMLElement, name: string, value: string) => fireEvent.change(campo, { target: { name, value } });
  escribir(screen.getByRole('textbox', { name: /Nombre de usuario/ }), 'nombreUsuario', 'raul');
  escribir(screen.getByRole('textbox', { name: /Correo electrónico/ }), 'email', 'raul@escaque.es');
  escribir(screen.getByLabelText(/^Contraseña/, { selector: 'input' }), 'contrasena', 'ajedrez2026');
  escribir(screen.getByLabelText(/^Repite la contraseña/, { selector: 'input' }), 'repetir', 'ajedrez2026');
  fireEvent.click(screen.getByRole('checkbox', { name: /Acepto las condiciones/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('Registro', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('no crea la cuenta si el correo ya está registrado', async () => {
    const fetch = vi.fn((url: string) => responder(url.includes('disponibilidad') ? { emailLibre: false, nombreUsuarioLibre: true } : {}));
    vi.stubGlobal('fetch', fetch);
    pintar();

    rellenar();

    expect(await screen.findByText('Ese correo ya está registrado')).toBeInTheDocument();
    expect(fetch.mock.calls.some(([url]) => url.endsWith('/auth/registro'))).toBe(false);
  });

  it('crea la cuenta, guarda la sesión y avisa', async () => {
    const fetch = vi.fn((url: string) =>
      url.includes('disponibilidad') ? responder({ emailLibre: true, nombreUsuarioLibre: true }) : responder({ token: 'jwt', usuario: usuarioApi }, 201),
    );
    vi.stubGlobal('fetch', fetch);
    pintar();

    rellenar();

    expect(await screen.findByText(/Cuenta creada/)).toBeInTheDocument();
    await waitFor(() => expect(sessionStorage.getItem('escaque.sesion')).toContain('jwt'));
    expect(localStorage.getItem('escaque.sesion')).toBeNull();
  });
});
