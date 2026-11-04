import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/context/ToastContext';
import { FormularioColeccion } from './FormularioColeccion';
import { validarColeccion } from './validarColeccion';

const respuesta = {
  id: 7,
  nombre: 'Mis mates',
  descripcion: '',
  publica: true,
  oficial: false,
  importada: false,
  autorNombre: 'raul',
  numPuzzles: 0,
  resueltos: 0,
  fenPortada: null,
  ratingMedio: 0,
  dificultad: 'FACIL',
  temaPrincipal: null,
};

describe('FormularioColeccion', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('valida el nombre y la descripción', () => {
    expect(validarColeccion({ nombre: ' ', descripcion: '', publica: false })).toEqual({ nombre: 'El nombre es obligatorio (3 a 60 caracteres)' });
    expect(
      validarColeccion({
        nombre: 'ab',
        descripcion: 'x'.repeat(501),
        publica: false,
      }),
    ).toEqual({
      nombre: 'El nombre es obligatorio (3 a 60 caracteres)',
      descripcion: 'Máximo 500 caracteres',
    });
    expect(validarColeccion({ nombre: 'Mis mates', descripcion: '', publica: true })).toEqual({});
  });

  it('no envía la colección sin nombre', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(
      <ToastProvider>
        <FormularioColeccion alGuardar={vi.fn()} alCancelar={vi.fn()} />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Guardar colección' }));

    expect(await screen.findByText('El nombre es obligatorio (3 a 60 caracteres)')).toBeInTheDocument();
    expect(screen.getByText('Revisa el campo marcado')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('crea la colección y la devuelve', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(respuesta), { status: 201 }));
    vi.stubGlobal('fetch', fetch);
    const alGuardar = vi.fn();
    render(
      <ToastProvider>
        <FormularioColeccion alGuardar={alGuardar} alCancelar={vi.fn()} />
      </ToastProvider>,
    );

    fireEvent.change(screen.getByRole('textbox', { name: /^Nombre/ }), {
      target: { name: 'nombre', value: 'Mis mates' },
    });
    fireEvent.click(screen.getByRole('switch', { name: /Colección pública/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar colección' }));

    await vi.waitFor(() => expect(alGuardar).toHaveBeenCalledWith(expect.objectContaining({ id: 7, nombre: 'Mis mates', publica: true })));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      nombre: 'Mis mates',
      descripcion: '',
      publica: true,
    });
  });

  it('pone en el campo el error que devuelve el servidor', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            detail: 'Revisa los campos marcados',
            errores: { nombre: 'Ya tienes una colección con ese nombre' },
          }),
          { status: 400 },
        ),
      ),
    );
    render(
      <ToastProvider>
        <FormularioColeccion alGuardar={vi.fn()} alCancelar={vi.fn()} />
      </ToastProvider>,
    );

    fireEvent.change(screen.getByRole('textbox', { name: /^Nombre/ }), {
      target: { name: 'nombre', value: 'Repetida' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar colección' }));

    expect(await screen.findByText('Ya tienes una colección con ese nombre')).toBeInTheDocument();
  });
});
