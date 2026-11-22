import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { DIFICULTADES, dificultadDeRating } from '@/data/dificultades';
import type { EstadoPuzzle, usePuzzle } from '@/hooks/usePuzzle';
import type { Coleccion, Puzzle } from '@/types';
import type { ResultadoIntento as Resultado } from '@/services/intentoService';
import type { EnvioIntento } from '../useIntento';
import type { Bando } from '@/utils/ajedrez';
import { formatoTiempo, textoDias } from '@/utils/tiempo';
import { sanEnEspanol } from '@/utils/ajedrez';
import { useContador } from '@/hooks/useContador';
import { ListaJugadas } from './ListaJugadas';
import { PasoAutomatico } from './PasoAutomatico';
import { InfoTurno } from './InfoTurno';
import styles from './PanelPuzzle.module.css';

const TITULOS_PISTA = ['Tu turno', 'Pista', 'Segunda pista'];
const TEXTOS_PISTA = [
  'Toca una pieza y después su casilla. Si fallas, podrás intentarlo otra vez.',
  'La pieza que tienes que mover parpadea en el tablero.',
  'La flecha marca la jugada. Hazla para seguir.',
];

interface PanelPuzzleProps {
  coleccion: Coleccion;
  puzzle: Puzzle;
  envio: EnvioIntento;
  juego: ReturnType<typeof usePuzzle>;
  turno: Bando;
  siguiente: string | null;
}

export function PanelPuzzle({ coleccion, puzzle, juego, envio, turno, siguiente }: PanelPuzzleProps) {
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
      titulo: juego.esperandoRival ? 'Bien jugado' : TITULOS_PISTA[juego.nivelPista],
      texto: juego.esperandoRival ? 'Ahora mueve tu rival.' : TEXTOS_PISTA[juego.nivelPista],
    },
    fallo: {
      tipo: styles.error,
      icono: 'close',
      titulo: 'Esa no es la jugada',
      texto: 'Tu rival tiene una defensa. Hemos deshecho tu jugada: inténtalo otra vez.',
    },
    resuelto: {
      tipo: styles.exito,
      icono: 'check',
      titulo: `¡Correcto! ${sanEnEspanol(jugadas.at(-1) ?? '')}`,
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
  const conMensaje = estado === 'fallo' || (estado === 'jugando' && (juego.esperandoRival || juego.nivelPista > 0));

  return (
    <section className={conMensaje ? `${styles.panel} ${styles.conMensaje}` : styles.panel} aria-labelledby="titulo-puzzle">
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
        <ListaJugadas jugadas={jugadas} blancasEmpiezan={turno === 'white'} />
      </div>

      {envio.estado === 'guardado' ? (
        <Marcador resultado={envio.resultado} segundos={juego.segundos} />
      ) : (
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
      )}

      {terminado && envio.estado !== 'guardado' && <ResultadoIntento envio={envio} />}

      {terminado ? (
        <div className={styles.final}>
          {siguiente ? (
            <>
              {estado === 'resuelto' && <PasoAutomatico destino={siguiente} />}
              <ButtonLink to={siguiente} icon="play" bloque className={styles.siguiente}>
                Siguiente puzzle
              </ButtonLink>
            </>
          ) : (
            <ButtonLink to="/explorar" bloque className={styles.siguiente}>
              Elegir otra colección
            </ButtonLink>
          )}
          <div className={styles.acciones}>
            <Button variant="secundario" icon="refresh" onClick={juego.empezar}>
              Repetir
            </Button>
            <ButtonLink to={`/jugar?fen=${encodeURIComponent(juego.fen)}`} variant="secundario" icon="play" className={styles.soloAncho}>
              Contra la máquina
            </ButtonLink>
            <ButtonLink to={`/coleccion/${coleccion.id}`} variant="fantasma" className={styles.soloAncho}>
              Volver a la colección
            </ButtonLink>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.acciones}>
            <Button variant="secundario" icon="bulb" onClick={juego.pedirPista} disabled={juego.nivelPista >= 2 || juego.esperandoRival}>
              {juego.nivelPista === 0 ? 'Pista' : 'Otra pista'}
            </Button>
            <Button variant="secundario" icon="back" onClick={juego.deshacer} disabled={!juego.puedeDeshacer}>
              Deshacer
            </Button>
            <Button variant="fantasma" icon="eye" onClick={juego.verSolucion} disabled={juego.esperandoRival}>
              Ver solución
            </Button>
          </div>
          <div className={styles.acciones}>
            <ButtonLink to={`/jugar?fen=${encodeURIComponent(puzzle.fen)}`} variant="fantasma" icon="play">
              Contra la máquina
            </ButtonLink>
            {siguiente && (
              <ButtonLink to={siguiente} variant="fantasma" icon="skip">
                Saltar puzzle
              </ButtonLink>
            )}
          </div>
        </>
      )}

      <p className={`${styles.atajos} ${styles.soloAncho}`}>Atajos: H pista, U deshacer, R repetir, N siguiente</p>
    </section>
  );
}

function ResultadoIntento({ envio }: { envio: EnvioIntento }) {
  if (envio.estado === 'jugando') return null;
  let texto: ReactNode = null;
  if (envio.estado === 'enviando') texto = 'Guardando el intento en tu cuenta.';
  if (envio.estado === 'local') texto = 'Esta colección es local: el intento no cuenta para tu rating.';
  if (envio.estado === 'sinCuenta')
    texto = (
      <>
        <Link to="/registro">Crea una cuenta</Link> o <Link to="/login">entra</Link> para que tus aciertos sumen rating.
      </>
    );
  if (envio.estado === 'error') texto = `No se ha guardado el intento: ${envio.mensaje}`;
  return (
    <p className={styles.resultado} role="status">
      <Icon name="info" size={18} />
      <span>{texto}</span>
    </p>
  );
}

function Marcador({ resultado, segundos }: { resultado: Resultado; segundos: number }) {
  const { ratingAntes, ratingDespues, xpGanada, rachaActual } = resultado;
  const cambio = ratingDespues - ratingAntes;
  const xp = useContador(xpGanada);
  const rating = useContador(ratingDespues, ratingAntes);
  const dias = textoDias(rachaActual);
  return (
    <>
      <dl className={styles.marcador} role="status">
        <div className={styles.soloAncho}>
          <dt>
            <Icon name="clock" size={14} /> Tiempo
          </dt>
          <dd>{formatoTiempo(segundos)}</dd>
        </div>
        <div>
          <dt>
            <Icon name="star" size={14} /> Experiencia
          </dt>
          <dd className={styles.oro}>+{xp} XP</dd>
        </div>
        <div>
          <dt>
            <Icon name="trophy" size={14} /> Rating
          </dt>
          <dd className={styles.verde}>
            {rating.toLocaleString('es-ES')} ({cambio >= 0 ? `+${cambio}` : cambio})
          </dd>
        </div>
        <div className={styles.soloMovilDato}>
          <dt>
            <Icon name="fire" size={14} /> Racha
          </dt>
          <dd>{dias}</dd>
        </div>
      </dl>
      <p className={`${styles.racha} ${styles.soloAncho}`}>
        <Icon name="fire" size={18} /> Racha de {dias} mantenida
      </p>
    </>
  );
}
