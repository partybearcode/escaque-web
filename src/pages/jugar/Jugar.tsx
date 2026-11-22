import { lazy, Suspense, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { SelectorRival } from '@/components/juego/SelectorRival';
import { CargandoPagina } from '@/components/layout/CargandoPagina';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ControlSegmentado } from '@/components/ui/ControlSegmentado';
import { Switch } from '@/components/ui/Switch';
import { buscarRival, textoElo, type Rival } from '@/data/rivales';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { fenValida, POSICION_INICIAL, turnoDe, type Bando } from '@/utils/turno';
import type { Configuracion } from './PartidaMaquina';
import styles from './Jugar.module.css';

const PartidaMaquina = lazy(() => import('./PartidaMaquina').then((modulo) => ({ default: modulo.PartidaMaquina })));

type EleccionColor = Bando | 'azar';

export function Jugar() {
  useDocumentTitle('Jugar contra la máquina');
  const [params, setParams] = useSearchParams();
  const fenPuzzle = fenValida(params.get('fen'));
  const fenMal = Boolean(params.get('fen')) && !fenPuzzle;
  const [rival, setRival] = useState<Rival>(buscarRival(params.get('rival')));
  const [color, setColor] = useState<EleccionColor>(fenPuzzle ? turnoDe(fenPuzzle) : 'white');
  const [avisarErrores, setAvisarErrores] = useState(true);
  const [verVentaja, setVerVentaja] = useState(false);
  const [configuracion, setConfiguracion] = useState<Configuracion | null>(null);

  function empezar() {
    const bando: Bando = color === 'azar' ? (Math.random() < 0.5 ? 'white' : 'black') : color;
    const nuevos = new URLSearchParams(params);
    nuevos.set('rival', rival.id);
    setParams(nuevos, { replace: true });
    setConfiguracion({ rival, color: bando, fenInicial: fenPuzzle ?? POSICION_INICIAL, avisarErrores, verVentaja, desdePuzzle: Boolean(fenPuzzle) });
    window.scrollTo(0, 0);
  }

  function cambiarRival() {
    setConfiguracion(null);
    window.scrollTo(0, 0);
  }

  if (configuracion) {
    return (
      <Suspense fallback={<CargandoPagina />}>
        <PartidaMaquina key={JSON.stringify(configuracion)} configuracion={configuracion} alCambiar={cambiarRival} />
      </Suspense>
    );
  }

  return (
    <div className={styles.seleccion}>
      <PageHeader
        titulo={fenPuzzle ? 'Juega el puzzle contra la máquina' : 'Jugar contra la máquina'}
        subtitulo={fenPuzzle ? 'Sigue desde la posición del puzzle y comprueba si sabes ganarla.' : 'Elige un rival por su ELO y juega una partida sin prisas.'}
      />
      {fenMal && (
        <Alert tipo="aviso" titulo="No hemos podido leer la posición">
          Empezarás desde la posición inicial.
        </Alert>
      )}
      <div className={styles.distribucion}>
        <SelectorRival elegido={rival} alElegir={setRival} />
        <section className={styles.opciones} aria-labelledby="titulo-opciones">
          <h2 id="titulo-opciones" className={styles.titulo}>
            Opciones
          </h2>
          <div key={rival.id} className={styles.rivalElegido}>
            <Avatar nombre={rival.nombre} imagen={rival.retrato} tamano="grande" />
            <div>
              <p className={styles.rivalNombre}>{rival.nombre}</p>
              <p className={styles.rivalElo}>
                {rival.motor === 'maia' ? 'Bot Maia 3' : 'Stockfish 19'}, ELO {textoElo(rival)}
              </p>
              <p className={styles.texto}>{rival.descripcion}</p>
            </div>
          </div>
          {fenPuzzle && (
            <div className={styles.vistaPrevia}>
              <MiniTablero fen={fenPuzzle} />
            </div>
          )}
          {fenPuzzle ? (
            <p className={styles.texto}>Juegas con {turnoDe(fenPuzzle) === 'white' ? 'blancas' : 'negras'}, como en el puzzle.</p>
          ) : (
            <ControlSegmentado<EleccionColor>
              label="Juegas con"
              opciones={[
                { valor: 'white', texto: 'Blancas' },
                { valor: 'black', texto: 'Negras' },
                { valor: 'azar', texto: 'Al azar' },
              ]}
              valor={color}
              onCambiar={setColor}
            />
          )}
          <Switch
            label="Avisarme si dejo algo colgando"
            descripcion="Después de tu jugada te avisamos si pierdes material y puedes deshacerla."
            icono="alert"
            activado={avisarErrores}
            onCambiar={setAvisarErrores}
          />
          <Switch
            label="Barra de ventaja"
            descripcion="Muestra quién va ganando según Stockfish."
            icono="tune"
            activado={verVentaja}
            onCambiar={setVerVentaja}
          />
          <Button icon="play" bloque onClick={empezar} className={styles.empezar}>
            Jugar contra {rival.nombre}
          </Button>
        </section>
      </div>
    </div>
  );
}
