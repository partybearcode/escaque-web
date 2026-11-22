import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useDatos } from '@/hooks/useDatos';
import { puzzleDelDia } from '@/services/coleccionService';
import { textoTurno, turnoDe } from '@/utils/turno';
import styles from './PuzzleDelDia.module.css';

export function PuzzleDelDia() {
  const { datos, error, cargando, recargar } = useDatos(puzzleDelDia);
  const hoy = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const fecha = hoy.charAt(0).toUpperCase() + hoy.slice(1);

  return (
    <section className={styles.tarjeta} aria-labelledby="titulo-puzzle-dia" aria-busy={cargando}>
      <div className={styles.tablero}>{datos ? <MiniTablero fen={datos.fen} /> : <Spinner />}</div>
      <div className={styles.texto}>
        <Badge tono="dorado">Puzzle del día</Badge>
        <h2 id="titulo-puzzle-dia" className={styles.titulo}>
          {datos ? `${textoTurno(turnoDe(datos.fen))} y ganan` : 'Puzzle del día'}
        </h2>
        <p className={styles.fecha}>{fecha}</p>
        {error ? (
          <>
            <p className={styles.descripcion}>{error}</p>
            <Button variant="secundario" icon="refresh" onClick={recargar}>
              Reintentar
            </Button>
          </>
        ) : (
          <>
            <p className={styles.descripcion}>Encuentra la jugada que decide la partida. Cada día hay una posición nueva.</p>
            {datos ? (
              <ButtonLink to={`/puzzle/${datos.coleccion.id}/${datos.numero}`} icon="star">
                Resolver
              </ButtonLink>
            ) : (
              <Button cargando>Resolver</Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
