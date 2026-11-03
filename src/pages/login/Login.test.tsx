import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Login } from './Login';

function pintar() {
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
}

describe('Login', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('no envía el formulario vacío y marca los campos obligatorios', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    pintar();

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Escribe tu correo')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu contraseña')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('avisa si el correo o la contraseña no son correctos', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Email o contraseña incorrectos' }), { status: 401 })));
    pintar();

    fireEvent.change(screen.getByRole('textbox', { name: /Correo electrónico/ }), { target: { name: 'email', value: 'raul@escaque.es' } });
    fireEvent.change(screen.getByLabelText('Contraseña', { exact: false, selector: 'input' }), { target: { name: 'contrasena', value: 'ajedrez2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText(/El correo o la contraseña no son correctos/)).toBeInTheDocument();
  });
});
