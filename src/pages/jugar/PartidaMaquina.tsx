import { useEffect, useState } from 'react';
import { Celebracion } from '@/components/juego/Celebracion';
import { BarraEvaluacion } from '@/components/juego/BarraEvaluacion';
import { CargaMotor } from '@/components/juego/CargaMotor';
import { TableroJuego } from '@/components/juego/TableroJuego';
import { StateMessage } from '@/components/ui/StateMessage';
import { Button } from '@/components/ui/Button';
import { useAjustes } from '@/context/AjustesContext';
import { useAuth } from '@/context/AuthContext';
import { fraseDelRival, type MomentoFrase } from '@/data/frasesBots';
import type { Rival } from '@/data/rivales';
import { useAtajos } from '@/hooks/useAtajos';
import { usePartida, type FinPartida } from '@/hooks/usePartida';
import { contarCalificaciones } from '@/utils/revision';
import { useTableroFisico } from '@/hooks/useTableroFisico';
import { Icon } from '@/components/ui/Icon';
import { prepararRival } from '@/services/motores';
import { describirJugada, type Bando } from '@/utils/ajedrez';
import { decir, reproducir, sonidoDeJugada, vibrar } from '@/utils/sonidos';
import { FilaJugador } from './FilaJugador';
import { FinSobreTablero } from './FinSobreTablero';
import { PanelPartida } from './PanelPartida';
import { textoFin } from './textoFin';
import styles from './Jugar.module.css';

export interface Configuracion {
  rival: Rival;
  color: Bando;
  fenInicial: string;
  avisarErrores: boolean;
  verVentaja: boolean;
  desdePuzzle: boolean;
}

interface PartidaMaquinaProps {
  configuracion: Configuracion;
  alCambiar(): void;
}

export function PartidaMaquina({ configuracion, alCambiar }: PartidaMaquinaProps) {
  const { ajustes } = useAjustes();
  const conSonido = ajustes.sonido;
  const [progreso, setProgreso] = useState<number | null>(null);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const { rival } = configuracion;

  useEffect(() => {
    let activo = true;
    prepararRival(rival, (parte) => activo && setProgreso(parte))
      .then(() => {
        if (!activo) return;
        setListo(true);
        if (conSonido) reproducir('inicio');
      })
      .catch(() => activo && setError('No hemos podido cargar el motor. Comprueba tu conexión e inténtalo de nuevo.'));
    return () => {
      activo = false;
    };
  }, [rival, intento, conSonido]);

  if (error) {
    return (
      <StateMessage
        icono="alert"
        titulo="El rival no ha llegado"
        accion={
          <Button
            icon="refresh"
            onClick={() => {
              setError(null);
              setIntento((n) => n + 1);
            }}
          >
            Reintentar
          </Button>
        }
      >
        {error}
      </StateMessage>
    );
  }

  if (!listo) return <CargaMotor progreso={rival.motor === 'maia' ? progreso : null} nombre={rival.nombre} />;
  return <Tablero configuracion={configuracion} alCambiar={alCambiar} />;
}

function Tablero({ configuracion, alCambiar }: PartidaMaquinaProps) {
  const { rival, color, fenInicial, avisarErrores, verVentaja } = configuracion;
  const { ajustes } = useAjustes();
  const { usuario } = useAuth();
  const [anuncio, setAnuncio] = useState('');
  const [errorMotor, setErrorMotor] = useState<string | null>(null);
  const [nota, setNota] = useState<string | null>(null);
  const [finCerrado, setFinCerrado] = useState<FinPartida | null>(null);
  const [girado, setGirado] = useState(false);
  const [frase, setFrase] = useState<{ id: number; texto: string } | null>(() => ({ id: 0, texto: fraseDelRival(rival, 'inicio') }));

  useEffect(() => {
    if (!frase) return;
    const id = window.setTimeout(() => setFrase(null), 3600);
    return () => window.clearTimeout(id);
  }, [frase]);

  function decirRival(momento: MomentoFrase) {
    setFrase((anterior) => ({ id: (anterior?.id ?? 0) + 1, texto: fraseDelRival(rival, momento) }));
  }

  useEffect(() => {
    if (!nota) return;
    const id = window.setTimeout(() => setNota(null), 2600);
    return () => window.clearTimeout(id);
  }, [nota]);

  function anunciar(texto: string) {
    setAnuncio(texto);
    if (ajustes.lectorTablero) decir(texto);
  }

  const partida = usePartida({
    fenInicial,
    color,
    rival,
    eloJugador: usuario?.rating ?? 1500,
    conEvaluacion: verVentaja,
    avisarErrores,
    avisos: {
      alMover(movimiento, autor) {
        if (ajustes.sonido) reproducir(sonidoDeJugada(movimiento));
        if (autor === 'rival' && ajustes.vibracion && movimiento.san.includes('+')) vibrar(60);
        anunciar(`${autor === 'rival' ? `${rival.nombre} juega` : 'Juegas'} ${describirJugada(movimiento)}`);
        const jaque = movimiento.san.includes('+');
        const momento: MomentoFrase | null =
          autor === 'rival'
            ? jaque
              ? 'jaqueDado'
              : movimiento.captured
                ? 'capturaRival'
                : null
            : jaque
              ? 'jaqueRecibido'
              : movimiento.captured
                ? 'capturaJugador'
                : null;
        if (momento && Math.random() < 0.6) decirRival(momento);
      },
      alTerminar(fin) {
        const gano = 'ganador' in fin && fin.ganador === color;
        if (ajustes.sonido) reproducir(!('ganador' in fin) ? 'final' : gano ? 'acierto' : 'fallo');
        anunciar(textoFin(fin, color).titulo);
        decirRival(!('ganador' in fin) ? 'tablas' : gano ? 'ganaJugador' : 'ganaRival');
      },
      alCalificar(calificacion) {
        if (calificacion === 'grave') decirRival('errorJugador');
        else if (calificacion === 'mejor' && Math.random() < 0.15) decirRival('buenaJugador');
      },
      alDeshacer: () => decirRival('deshacer'),
      alError: setErrorMotor,
    },
  });

  const { historial, verJugada, vista } = partida;
  const ultimaDelRival = [...historial].reverse().find((movimiento) => movimiento.color !== color[0]) ?? null;
  const fisico = useTableroFisico({
    fen: partida.fen,
    activo: !partida.fin && vista === null,
    ultimaDelRival,
    alJugar: (jugada) => partida.jugar(jugada),
  });

  useAtajos({
    arrowleft: () => verJugada((vista ?? historial.length - 1) - 1),
    arrowright: () => verJugada((vista ?? historial.length - 1) + 1),
    h: () => void partida.pedirPista(),
    u: partida.deshacer,
    f: () => setGirado((actual) => !actual),
  });

  const rivalBando: Bando = color === 'white' ? 'black' : 'white';
  const orientacion: Bando = girado ? rivalBando : color;
  const gana = Boolean(partida.fin && 'ganador' in partida.fin && partida.fin.ganador === color);
  const filaRival = (
    <FilaJugador
      nombre={rival.nombre}
      retrato={rival.retrato}
      detalle={`ELO ${rival.elo}`}
      bando={rivalBando}
      historial={historial}
      pensando={partida.pensando}
      frase={frase}
    />
  );
  const filaJugador = (
    <FilaJugador nombre={usuario?.nombreUsuario ?? 'Tú'} detalle={usuario ? `Rating ${usuario.rating}` : 'Invitado'} bando={color} historial={historial} />
  );
  const misCalificaciones = Object.values(partida.calificaciones);

  return (
    <div className={styles.partida}>
      <div className={styles.columnaTablero}>
        {girado ? filaJugador : filaRival}
        <div className={styles.conBarra}>
          {verVentaja && <BarraEvaluacion puntos={partida.evaluacion} color={color} />}
          <div className={styles.tablero}>
            <TableroJuego
              partida={partida}
              color={color}
              orientacion={orientacion}
              alDescribir={anunciar}
              alRechazar={(texto) => {
                setNota(texto);
                anunciar(texto);
                if (ajustes.vibracion) vibrar(40);
              }}
            />
            {gana && !ajustes.reducirAnimaciones && <Celebracion />}
            {partida.fin && partida.fin !== finCerrado && (
              <FinSobreTablero
                fin={partida.fin}
                color={color}
                rival={rival.nombre}
                resumen={misCalificaciones.length ? contarCalificaciones(misCalificaciones) : null}
                precision={partida.precision}
                alRepetir={partida.reiniciar}
                alCambiar={alCambiar}
                alCerrar={() => setFinCerrado(partida.fin)}
              />
            )}
            {nota && (
              <p className={styles.notaTablero}>
                <Icon name="alert" size={16} />
                {nota}
              </p>
            )}
          </div>
        </div>
        {fisico.conectado && (
          <p className={styles.fisico} role="status">
            <Icon name="info" size={16} />
            {fisico.sincronizado
              ? 'Tablero Chessnut conectado: mueve las piezas en él.'
              : 'Coloca las piezas del tablero como en la pantalla. Las luces marcan la jugada del rival.'}
          </p>
        )}
        {girado ? filaRival : filaJugador}
      </div>
      <PanelPartida
        partida={partida}
        configuracion={configuracion}
        errorMotor={errorMotor}
        alCerrarError={() => setErrorMotor(null)}
        alCambiar={alCambiar}
        alGirar={() => setGirado((actual) => !actual)}
      />
      <p className="visually-hidden" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
