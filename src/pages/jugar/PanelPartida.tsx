import { useState } from 'react';
import { ListaJugadas } from '@/components/juego/ListaJugadas';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, type IconName } from '@/components/ui/Icon';
import { nombreDeApertura } from '@/data/aperturas';
import { textoElo } from '@/data/rivales';
import type { Partida } from '@/hooks/usePartida';
import { POSICION_INICIAL } from '@/utils/turno';
import { textoFin } from './textoFin';
import type { Configuracion } from './PartidaMaquina';
import styles from './Jugar.module.css';

const AYUDA_TURNO = 'Arrastra la pieza o tócala y toca la casilla.';

interface Mensaje {
  tipo: string;
  icono: IconName;
  titulo: string;
  texto: string;
  rol: 'status' | 'alert';
  importante: boolean;
}

interface PanelPartidaProps {
  partida: Partida;
  configuracion: Configuracion;
  errorMotor: string | null;
  alCerrarError(): void;
  alCambiar(): void;
  alGirar(): void;
}

export function PanelPartida({ partida, configuracion, errorMotor, alCerrarError, alCambiar, alGirar }: PanelPartidaProps) {
  const [confirmar, setConfirmar] = useState(false);
  const { rival, color, fenInicial } = configuracion;
  const { fin, historial, vista } = partida;
  const actual = vista ?? historial.length - 1;
  const apertura = fenInicial === POSICION_INICIAL ? nombreDeApertura(historial.map((movimiento) => movimiento.san)) : null;

  let mensaje: Mensaje;
  if (errorMotor) mensaje = { tipo: styles.error, icono: 'alert', titulo: 'El rival no ha podido jugar', texto: errorMotor, rol: 'alert', importante: true };
  else if (fin) {
    const resultado = textoFin(fin, color);
    mensaje = {
      tipo: styles[resultado.tipo],
      icono: resultado.tipo === 'exito' ? 'trophy' : 'info',
      titulo: resultado.titulo,
      texto: resultado.texto,
      rol: 'status',
      importante: false,
    };
  } else if (partida.aviso) mensaje = { tipo: styles.aviso, icono: 'alert', titulo: 'Cuidado', texto: partida.aviso, rol: 'alert', importante: true };
  else if (vista !== null)
    mensaje = {
      tipo: styles.info,
      icono: 'eye',
      titulo: 'Repasando la partida',
      texto: 'Pulsa la flecha derecha para volver.',
      rol: 'status',
      importante: false,
    };
  else if (partida.pensando)
    mensaje = {
      tipo: styles.info,
      icono: 'clock',
      titulo: `Piensa ${rival.nombre}`,
      texto: partida.premovimiento ? 'Tu jugada preparada se hará en cuanto mueva.' : 'Puedes dejar preparada tu jugada.',
      rol: 'status',
      importante: false,
    };
  else if (partida.pista)
    mensaje = { tipo: styles.info, icono: 'bulb', titulo: 'Pista', texto: 'La flecha marca la mejor jugada.', rol: 'status', importante: true };
  else mensaje = { tipo: styles.info, icono: 'info', titulo: 'Tu turno', texto: AYUDA_TURNO, rol: 'status', importante: false };

  return (
    <section className={mensaje.importante ? `${styles.panel} ${styles.conAviso}` : styles.panel} aria-labelledby="titulo-partida">
      <h1 id="titulo-partida" className={styles.tituloPartida}>
        {configuracion.desdePuzzle ? 'Puzzle contra' : 'Partida contra'} {rival.nombre}
      </h1>
      <p className={styles.subtitulo}>
        {rival.motor === 'maia' ? 'Bot Maia 3' : 'Stockfish 19'}, ELO {textoElo(rival)}. Juegas con {color === 'white' ? 'blancas' : 'negras'}.
      </p>

      <div key={mensaje.titulo} className={`${styles.mensaje} ${mensaje.tipo} ${mensaje.importante ? '' : styles.rutina}`} role={mensaje.rol}>
        <Icon name={mensaje.icono} size={20} />
        <div>
          <p className={styles.mensajeTitulo}>{mensaje.titulo}</p>
          <p>{mensaje.texto}</p>
        </div>
        {errorMotor && (
          <Button
            variant="secundario"
            pequeno
            icon="refresh"
            onClick={() => {
              alCerrarError();
              partida.reintentarRival();
            }}
          >
            Reintentar
          </Button>
        )}
      </div>

      <div className={styles.jugadas}>
        <p className={styles.etiqueta}>Jugadas</p>
        {apertura && (
          <p key={apertura} className={styles.apertura}>
            <Icon name="colecciones" size={16} />
            <span>{apertura}</span>
          </p>
        )}
        <ListaJugadas
          historial={historial}
          vista={vista}
          blancasEmpiezan={fenInicial.split(' ')[1] === 'w'}
          calificaciones={partida.calificaciones}
          alVer={partida.verJugada}
        />
        <div className={styles.navegacion}>
          <button type="button" onClick={() => partida.verJugada(-1)} disabled={actual < 0} aria-label="Ir al principio" className={styles.haciaAtras}>
            <Icon name="chevron" size={18} />
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" onClick={() => partida.verJugada(actual - 1)} disabled={actual < 0} aria-label="Jugada anterior" className={styles.haciaAtras}>
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" onClick={() => partida.verJugada(actual + 1)} disabled={vista === null} aria-label="Jugada siguiente">
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" onClick={() => partida.verJugada(null)} disabled={vista === null} aria-label="Ir a la última jugada">
            <Icon name="chevron" size={18} />
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" onClick={alGirar} aria-label="Girar el tablero" title="Girar el tablero">
            <Icon name="flip" size={18} />
          </button>
        </div>
      </div>

      {fin ? (
        <div className={styles.acciones}>
          <Button icon="refresh" onClick={partida.reiniciar}>
            Otra partida
          </Button>
          {fin.motivo !== 'abandono' && (
            <Button variant="secundario" icon="back" onClick={partida.deshacer} disabled={!partida.puedeDeshacer}>
              Deshacer
            </Button>
          )}
          <Button variant="fantasma" icon="user" onClick={alCambiar}>
            Cambiar de rival
          </Button>
        </div>
      ) : (
        <div className={styles.acciones}>
          <Button
            variant="secundario"
            icon="bulb"
            onClick={() => void partida.pedirPista()}
            disabled={!partida.esMiTurno || partida.buscandoPista}
            cargando={partida.buscandoPista}
          >
            Pista
          </Button>
          <Button variant="secundario" icon="back" onClick={partida.deshacer} disabled={!partida.puedeDeshacer}>
            Deshacer
          </Button>
          <Button variant="fantasma" icon="close" onClick={() => setConfirmar(true)}>
            Abandonar
          </Button>
        </div>
      )}
      {configuracion.desdePuzzle && (
        <ButtonLink to="/explorar" variant="fantasma" icon="colecciones" bloque className={styles.volverPuzzles}>
          Volver a los puzzles
        </ButtonLink>
      )}
      <p className={styles.atajos}>Atajos: flechas para repasar, H pista, U deshacer, F girar el tablero</p>

      <ConfirmDialog
        abierto={confirmar}
        titulo="¿Abandonar la partida?"
        mensaje={`La partida contará como ganada por ${rival.nombre}. Podrás empezar otra enseguida.`}
        textoConfirmar="Abandonar"
        icono="close"
        onConfirmar={() => {
          setConfirmar(false);
          partida.abandonar();
        }}
        onCancelar={() => setConfirmar(false)}
      />
    </section>
  );
}
