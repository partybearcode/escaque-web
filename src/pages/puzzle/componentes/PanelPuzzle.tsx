import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { DIFICULTADES, dificultadDeRating } from '@/data/dificultades';
import type { EstadoPuzzle, usePuzzle } from '@/hooks/usePuzzle';
import type { Coleccion, Puzzle } from '@/types';
import type { Bando } from '@/utils/ajedrez';
import { formatoTiempo } from '@/utils/tiempo';
import { InfoTurno } from './InfoTurno';
import styles from './PanelPuzzle.module.css';

interface PanelPuzzleProps {
  coleccion: Coleccion;
  puzzle: Puzzle;
  juego: ReturnType<typeof usePuzzle>;
  turno: Bando;
  siguiente: string | null;
}

export function PanelPuzzle({ coleccion, puzzle, juego, turno, siguiente }: PanelPuzzleProps) {
  const { estado, fallos, pistas } = juego;
  const terminado = estado === 'resuelto' || estado === 'visto';
  const mate = juego.posicion.isCheckmate();
  const { jugadas } = juego;
  const nivel = DIFICULTADES[dificultadDeRating(puzzle.rating)];

  let titulo = 'Encuentra la mejor jugada';
  if (estado === 'resuelto') titulo = `${mate ? '¡Mate!' : '¡Bien jugado!'} ${fallos === 0 && pistas === 0 ? 'Lo has visto a la primera' : 'Puzzle resuelto'}`;
  if (estado === 'visto') titulo = 'Esta era la solución';

  const mensajes: Record<EstadoPuzzle, { tipo: string; icono: IconName; titulo: string; texto: string }> = {
    jugando: {
      tipo: styles.info,
      icono: 'info',
      titulo: juego.esperandoRival ? 'Bien jugado' : 'Tu turno',
      texto: juego.esperandoRival ? 'Ahora mueve tu rival.' : 'Toca una pieza y después su casilla. Si fallas, podrás intentarlo otra vez.',
    },
    fallo: {
      tipo: styles.error,
      icono: 'close',
      titulo: 'Esa no es la jugada',
      texto: 'Tu rival tiene una defensa. Busca una jugada más fuerte.',
    },
    resuelto: {
      tipo: styles.exito,
      icono: 'check',
      titulo: `¡Correcto! ${jugadas.at(-1) ?? ''}`,
      texto: 'Sigue así y tu racha crecerá.',
    },
    visto: {
      tipo: styles.visto,
      icono: 'eye',
      titulo: 'Solución',
      texto: 'Repásala en el tablero y vuelve a intentarlo cuando quieras.',
    },
  };
  const mensaje = mensajes[estado];

  return (
    <section className={styles.panel} aria-labelledby="titulo-puzzle">
      <InfoTurno turno={turno} className={styles.soloAncho} />
      <h1 id="titulo-puzzle" className={styles.titulo}>
        {titulo}
      </h1>
      <div className={`${styles.insignias} ${styles.soloAncho}`}>
        <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
        {puzzle.temas[0] && <Badge tono="dorado">{puzzle.temas[0].nombre}</Badge>}
        <Badge>Rating {puzzle.rating}</Badge>
      </div>

      <div className={`${styles.mensaje} ${mensaje.tipo}`} role={estado === 'fallo' ? 'alert' : 'status'}>
        <Icon name={mensaje.icono} size={20} />
        <div>
          <p className={styles.mensajeTitulo}>{mensaje.titulo}</p>
          <p>{mensaje.texto}</p>
        </div>
        {estado === 'fallo' && (
          <button type="button" className={styles.cerrar} onClick={juego.reintentar} aria-label="Cerrar aviso">
            <Icon name="close" size={18} />
          </button>
        )}
      </div>

      <div className={`${styles.jugadas} ${styles.soloAncho}`}>
        <p className={styles.etiqueta}>Jugadas</p>
        <p className={styles.lista}>{jugadas.length ? jugadas.join('  ') : 'Todavía no hay jugadas'}</p>
      </div>

      <dl className={`${styles.datos} ${styles.soloAncho}`}>
        <div>
          <dt>
            <Icon name="clock" size={14} /> Tiempo
          </dt>
          <dd>{formatoTiempo(juego.segundos)}</dd>
        </div>
        <div>
          <dt>
            <Icon name="bulb" size={14} /> Pistas
          </dt>
          <dd>{pistas}</dd>
        </div>
        <div>
          <dt>
            <Icon name="close" size={14} /> Fallos
          </dt>
          <dd>{fallos}</dd>
        </div>
      </dl>

      {terminado ? (
        <div className={styles.final}>
          {siguiente ? (
            <ButtonLink to={siguiente} icon="play" bloque>
              Siguiente puzzle
            </ButtonLink>
          ) : (
            <ButtonLink to="/explorar" bloque>
              Elegir otra colección
            </ButtonLink>
          )}
          <div className={styles.acciones}>
            <Button variant="secundario" icon="refresh" onClick={juego.empezar}>
              Repetir
            </Button>
            <ButtonLink to={`/coleccion/${coleccion.id}`} variant="fantasma" className={styles.soloAncho}>
              Volver a la colección
            </ButtonLink>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.acciones}>
            <Button variant="secundario" icon="bulb" onClick={juego.pedirPista} disabled={Boolean(juego.casillaPista)}>
              Pista
            </Button>
            <Button variant="secundario" icon="back" onClick={juego.deshacer} disabled={!juego.puedeDeshacer}>
              Deshacer
            </Button>
            <Button variant="fantasma" icon="eye" onClick={juego.verSolucion} disabled={juego.esperandoRival}>
              Ver solución
            </Button>
          </div>
          {siguiente && (
            <ButtonLink to={siguiente} variant="fantasma" icon="skip" bloque>
              Saltar puzzle
            </ButtonLink>
          )}
        </>
      )}

      <p className={`${styles.atajos} ${styles.soloAncho}`}>Atajos: H pista, U deshacer, N siguiente</p>
    </section>
  );
}
