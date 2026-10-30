import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { COLECCIONES } from '@/data/colecciones';
import styles from './PuzzleDelDia.module.css';

function puzzleDelDia(): { fen: string; enlace: string } {
  const todos = COLECCIONES.flatMap((c) => c.puzzles.map((puzzle, i) => ({ fen: puzzle.fen, enlace: `/puzzle/${c.id}/${i + 1}` })));
  return todos[new Date().getDate() % todos.length];
}

export function PuzzleDelDia() {
  const { fen, enlace } = puzzleDelDia();
  const juegan = fen.split(' ')[1] === 'b' ? 'Juegan negras' : 'Juegan blancas';
  const hoy = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = hoy.charAt(0).toUpperCase() + hoy.slice(1);

  return (
    <section className={styles.tarjeta} aria-labelledby="titulo-puzzle-dia">
      <div className={styles.tablero}>
        <MiniTablero fen={fen} />
      </div>
      <div className={styles.texto}>
        <Badge tono="dorado">Puzzle del día</Badge>
        <h2 id="titulo-puzzle-dia" className={styles.titulo}>
          {juegan} y ganan
        </h2>
        <p className={styles.fecha}>{fecha}</p>
        <p className={styles.descripcion}>Encuentra la jugada que decide la partida. Cada día hay una posición nueva.</p>
        <ButtonLink to={enlace} icon="star">
          Resolver
        </ButtonLink>
      </div>
    </section>
  );
}
