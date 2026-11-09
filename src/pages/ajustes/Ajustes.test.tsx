import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AjustesProvider } from '@/context/AjustesContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Ajustes } from './Ajustes';

function pintar() {
  render(
    <ToastProvider>
      <AuthProvider>
        <AjustesProvider>
          <MemoryRouter>
            <Ajustes />
          </MemoryRouter>
        </AjustesProvider>
      </AuthProvider>
    </ToastProvider>,
  );
}

function guardados() {
  return JSON.parse(localStorage.getItem('escaque.ajustes') ?? '{}');
}

describe('Ajustes', () => {
  it('tiene las opciones de accesibilidad del Figma', () => {
    pintar();
    for (const nombre of ['Modo oscuro', 'Texto grande', 'Lector de pantalla', 'Reducir animaciones', 'Sonido de las piezas', 'Vibrar al fallar']) {
      expect(screen.getByRole('switch', { name: nombre })).toBeInTheDocument();
    }
  });

  it('aplica el texto grande y lo guarda en este equipo', () => {
    pintar();
    fireEvent.click(screen.getByRole('switch', { name: 'Texto grande' }));
    expect(document.documentElement.dataset.texto).toBe('grande');
    expect(guardados().textoGrande).toBe(true);
  });

  it('cambia los colores del tablero y la velocidad con el teclado', () => {
    pintar();
    fireEvent.click(screen.getByRole('radio', { name: 'Madera' }));
    expect(guardados().temaTablero).toBe('madera');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Normal' }), { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'Rápida' })).toHaveAttribute('aria-checked', 'true');
    expect(guardados().velocidad).toBe('rapida');
  });

  it('cambia el juego de piezas y lo usa en la vista previa', () => {
    pintar();
    fireEvent.click(screen.getByRole('radio', { name: 'Mérida' }));
    expect(guardados().piezas).toBe('merida');
    expect(screen.getByRole('radio', { name: 'Mérida' })).toHaveAttribute('aria-checked', 'true');
  });

  it('sin cuenta invita a entrar en lugar de mostrar las opciones de la cuenta', () => {
    pintar();
    expect(screen.queryByRole('button', { name: /Cambiar contraseña/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Entra' })).toHaveAttribute('href', '/login');
  });
});
