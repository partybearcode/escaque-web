import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Explorar } from './Explorar';

const coleccion = {
  id: 1,
  nombre: 'Unidad 3',
  descripcion: null,
  publica: true,
  oficial: true,
  importada: false,
  autorNombre: null,
  numPuzzles: 20,
  resueltos: null,
  fenPortada: null,
};

function respuesta(url: string) {
  if (url.includes('/temas')) return new Response(JSON.stringify([{ codigo: 'mate_en_2', nombre: 'Mate en 2' }]));
  const vacia = url.includes('texto=zzz');
  const cuerpo = { content: vacia ? [] : [coleccion], number: 0, totalPages: 1, totalElements: vacia ? 0 : 1 };
  return new Response(JSON.stringify(cuerpo));
}

function pintar(ruta = '/explorar') {
  const fetch = vi.fn((url: string) => Promise.resolve(respuesta(url)));
  vi.stubGlobal('fetch', fetch);
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <Explorar />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>,
  );
  return fetch;
}

const peticionesColecciones = (fetch: ReturnType<typeof pintar>) => fetch.mock.calls.map(([url]) => String(url)).filter((url) => url.includes('/colecciones?'));

describe('Explorar', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('muestra el número de resultados que devuelve el servidor', async () => {
    pintar();
    expect(await screen.findByText('1 colección')).toBeInTheDocument();
  });

  it('no busca con un texto no válido y explica por qué', async () => {
    const fetch = pintar('/explorar?texto=a');
    expect(await screen.findByText('Revisa la búsqueda')).toBeInTheDocument();
    expect(peticionesColecciones(fetch)).toHaveLength(0);
  });

  it('valida el rango de puzzles antes de aplicarlo', async () => {
    const fetch = pintar();
    await screen.findByText('1 colección');
    fireEvent.change(screen.getByRole('textbox', { name: 'Mínimo' }), { target: { value: '50' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Máximo' }), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(await screen.findByText('El máximo no puede ser menor que el mínimo')).toBeInTheDocument();
    expect(peticionesColecciones(fetch).some((url) => url.includes('minPuzzles'))).toBe(false);
  });

  it('aplica el rango, lo confirma y lo envía al servidor', async () => {
    const fetch = pintar();
    await screen.findByText('1 colección');
    fireEvent.change(screen.getByRole('textbox', { name: 'Mínimo' }), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(await screen.findByText('Filtro aplicado: desde 10 puzzles')).toBeInTheDocument();
    await waitFor(() => expect(peticionesColecciones(fetch).some((url) => url.includes('minPuzzles=10'))).toBe(true));
  });

  it('quita un filtro activo sin perder los demás', async () => {
    const fetch = pintar('/explorar?dificultad=facil&minPuzzles=10&maxPuzzles=50');
    fireEvent.click(await screen.findByRole('button', { name: 'Quitar filtro Puzzles: De 10 a 50 puzzles' }));
    expect(screen.getByRole('button', { name: /Quitar filtro Dificultad/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Quitar filtro Puzzles/ })).not.toBeInTheDocument();
    await waitFor(() => {
      const ultima = peticionesColecciones(fetch).at(-1) ?? '';
      expect(ultima).toContain('dificultad=');
      expect(ultima).not.toContain('minPuzzles');
    });
  });

  it('avisa cuando no hay resultados', async () => {
    pintar('/explorar?texto=zzz');
    expect(await screen.findByText('No hay colecciones con estos filtros')).toBeInTheDocument();
  });

  it('muestra el error de conexión con la opción de reintentar', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/explorar']}>
            <Explorar />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>,
    );
    expect(await screen.findByText('No hemos podido cargar las colecciones')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
