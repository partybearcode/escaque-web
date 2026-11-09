import { useCallback, useState } from 'react';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES } from '@/data/dificultades';
import { usePaginas } from '@/hooks/usePaginas';
import { useTemas } from '@/hooks/useTemas';
import { anadirPuzzle } from '@/services/coleccionService';
import { buscarPuzzles, type FiltrosPuzzles } from '@/services/puzzleService';
import type { Dificultad, Puzzle } from '@/types';
import { textoTurno, turnoDe } from '@/utils/ajedrez';
import styles from './AnadirPuzzles.module.css';

interface AnadirPuzzlesProps {
  coleccionId: number;
  yaEstan: number[];
  alAnadir(puzzle: Puzzle): void;
}

export function AnadirPuzzles({ coleccionId, yaEstan, alAnadir }: AnadirPuzzlesProps) {
  const { temas } = useTemas();
  const [tema, setTema] = useState('');
  const [dificultad, setDificultad] = useState<Dificultad | ''>('');
  const rango = dificultad ? DIFICULTADES[dificultad] : { ratingMin: 100, ratingMax: 3500 };

  return (
    <div className={styles.contenedor}>
      <div className={styles.filtros}>
        <Select
          label="Tema"
          name="tema"
          opciones={[{ valor: '', texto: 'Todos los temas' }, ...temas.map((t) => ({ valor: t.codigo, texto: t.nombre }))]}
          value={tema}
          onChange={(evento) => setTema(evento.target.value)}
        />
        <Select
          label="Dificultad"
          name="dificultad"
          opciones={[{ valor: '', texto: 'Todas' }, ...(Object.keys(DIFICULTADES) as Dificultad[]).map((d) => ({ valor: d, texto: DIFICULTADES[d].nombre }))]}
          value={dificultad}
          onChange={(evento) => setDificultad(evento.target.value as Dificultad | '')}
        />
      </div>
      <Resultados
        key={`${tema}|${dificultad}`}
        filtros={{ tema, ratingMin: rango.ratingMin, ratingMax: rango.ratingMax }}
        coleccionId={coleccionId}
        yaEstan={yaEstan}
        alAnadir={alAnadir}
      />
    </div>
  );
}

function Resultados({ filtros, coleccionId, yaEstan, alAnadir }: AnadirPuzzlesProps & { filtros: FiltrosPuzzles }) {
  const { mostrar } = useToast();
  const [filtrosFijos] = useState(filtros);
  const [anadiendo, setAnadiendo] = useState<number | null>(null);
  const cargarPagina = useCallback((pagina: number) => buscarPuzzles(filtrosFijos, pagina, 8), [filtrosFijos]);
  const { elementos, cargando, error, hayMas, cargarMas, total } = usePaginas(cargarPagina);

  async function anadir(puzzle: Puzzle) {
    setAnadiendo(puzzle.id);
    try {
      await anadirPuzzle(coleccionId, puzzle.id);
      alAnadir(puzzle);
      mostrar('Puzzle añadido a la colección.');
    } catch (e) {
      mostrar(e instanceof Error ? e.message : 'No se ha podido añadir el puzzle.', 'error');
    } finally {
      setAnadiendo(null);
    }
  }

  return (
    <>
      <p className={styles.resumen} aria-live="polite">
        {cargando && elementos.length === 0 ? 'Buscando puzzles' : `${total} puzzles encontrados`}
      </p>
      {error && <p className={styles.error}>{error}</p>}
      <ul className={styles.lista}>
        {elementos.map((puzzle) => {
          const esta = yaEstan.includes(puzzle.id);
          return (
            <li key={puzzle.id} className={styles.fila}>
              <MiniTablero fen={puzzle.fen} ancho={64} />
              <div className={styles.texto}>
                <strong>Puzzle {puzzle.id}</strong>
                <span>
                  {puzzle.temas.map((t) => t.nombre).join(', ') || 'Sin tema'}. {textoTurno(turnoDe(puzzle.fen))}. Rating {puzzle.rating}
                </span>
              </div>
              <Button
                variant={esta ? 'fantasma' : 'secundario'}
                icon={esta ? 'check' : 'plus'}
                pequeno
                disabled={esta}
                cargando={anadiendo === puzzle.id}
                onClick={() => anadir(puzzle)}
                aria-label={esta ? `El puzzle ${puzzle.id} ya está en la colección` : `Añadir el puzzle ${puzzle.id}`}
              >
                {esta ? 'Ya está' : 'Añadir'}
              </Button>
            </li>
          );
        })}
      </ul>
      {cargando && elementos.length > 0 && (
        <p className={styles.resumen} role="status">
          <Spinner size={18} /> Cargando
        </p>
      )}
      {!cargando && hayMas && (
        <Button variant="fantasma" icon="plus" onClick={cargarMas} bloque>
          Ver más puzzles
        </Button>
      )}
    </>
  );
}
