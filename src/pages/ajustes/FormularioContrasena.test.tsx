import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/context/ToastContext';
import { FormularioContrasena } from './FormularioContrasena';

function escribir(name: string, value: string) {
  fireEvent.change(document.querySelector(`input[name="${name}"]`)!, { target: { name, value } });
}

function pintar(alTerminar = vi.fn()) {
  render(
    <ToastProvider>
      <FormularioContrasena alTerminar={alTerminar} />
    </ToastProvider>,
  );
  return alTerminar;
}

describe('FormularioContrasena', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('no envía si la contraseña nueva no se repite igual', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    pintar();
    escribir('contrasenaActual', 'ajedrez2026');
    escribir('contrasenaNueva', 'torres2027');
    escribir('repetir', 'torres2028');
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
    expect(await screen.findByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('marca la contraseña actual cuando el servidor dice que no es correcta', async () => {
    const problema = { detail: 'Revisa los datos', errores: { contrasenaActual: 'La contraseña actual no es correcta' } };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(problema), { status: 400 })));
    const alTerminar = pintar();
    escribir('contrasenaActual', 'ajedrez2026');
    escribir('contrasenaNueva', 'torres2027');
    escribir('repetir', 'torres2027');
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
    expect(await screen.findByText('La contraseña actual no es correcta')).toBeInTheDocument();
    expect(alTerminar).not.toHaveBeenCalled();
  });
});
