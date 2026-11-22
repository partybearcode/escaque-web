import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ControlSegmentado } from '@/components/ui/ControlSegmentado';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { useAjustes, type Velocidad } from '@/context/AjustesContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useEliminarCuenta } from '@/pages/perfil/useEliminarCuenta';
import { descargarJson, reunirMisDatos } from '@/services/misDatos';
import { borrarProgreso, totalResueltos } from '@/utils/progreso';
import { decir, reproducir, vibrar } from '@/utils/sonidos';
import { ConexionChessnut } from './ConexionChessnut';
import { FilaAccion } from './FilaAccion';
import { FormularioContrasena } from './FormularioContrasena';
import { SelectorPiezas } from './SelectorPiezas';
import { SelectorTema } from './SelectorTema';
import styles from './Ajustes.module.css';

type Dialogo = 'progreso' | 'contrasena' | 'cuenta' | 'restablecer' | null;

const POSICION_MUESTRA = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
const VELOCIDADES: { valor: Velocidad; texto: string }[] = [
  { valor: 'lenta', texto: 'Lenta' },
  { valor: 'normal', texto: 'Normal' },
  { valor: 'rapida', texto: 'Rápida' },
];

export function Ajustes() {
  useDocumentTitle('Ajustes');
  const { ajustes, cambiarAjuste, restablecer } = useAjustes();
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [resueltos, setResueltos] = useState(totalResueltos);
  const [descargando, setDescargando] = useState(false);
  const { eliminar, borrando } = useEliminarCuenta(() => setDialogo(null));

  function borrar() {
    borrarProgreso();
    setResueltos(0);
    setDialogo(null);
    mostrar('Progreso borrado. Las colecciones vuelven a empezar de cero.');
  }

  function volverAlPrincipio() {
    restablecer();
    setDialogo(null);
    mostrar('Ajustes restablecidos.');
  }

  async function descargar() {
    setDescargando(true);
    try {
      descargarJson(`escaque-${usuario!.nombreUsuario}.json`, await reunirMisDatos());
      mostrar('Tus datos se han descargado en un archivo JSON.');
    } catch (error) {
      mostrar((error as Error).message, 'error');
    } finally {
      setDescargando(false);
    }
  }

  return (
    <>
      <PageHeader titulo="Ajustes" subtitulo="Adapta Escaque a cómo te resulta más cómodo. Los cambios se aplican al momento y se guardan en este equipo." />
      <div className={styles.columnas}>
        <section className={styles.grupo} aria-labelledby="titulo-accesibilidad">
          <h2 id="titulo-accesibilidad" className={styles.titulo}>
            Accesibilidad y pantalla
          </h2>
          <Switch
            label="Modo oscuro"
            icono="moon"
            descripcion="Colores oscuros para descansar la vista."
            activado={ajustes.modoOscuro}
            onCambiar={(valor) => cambiarAjuste('modoOscuro', valor)}
          />
          <Switch
            label="Texto grande"
            icono="tune"
            descripcion="Aumenta el tamaño de la letra un 30 %."
            activado={ajustes.textoGrande}
            onCambiar={(valor) => cambiarAjuste('textoGrande', valor)}
          />
          <Switch
            label="Lector de pantalla"
            icono="eye"
            descripcion="Describe cada jugada y casilla en voz alta y deja escribir la jugada con el teclado."
            activado={ajustes.lectorTablero}
            onCambiar={(valor) => {
              cambiarAjuste('lectorTablero', valor);
              if (valor) decir('Lector de pantalla activado');
            }}
          />
          <Switch
            label="Reducir animaciones"
            icono="refresh"
            descripcion="Quita los movimientos rápidos de las piezas y de la página."
            activado={ajustes.reducirAnimaciones}
            onCambiar={(valor) => cambiarAjuste('reducirAnimaciones', valor)}
          />
          <Switch
            label="Sonido de las piezas"
            icono="play"
            descripcion="Suena al mover y al capturar."
            activado={ajustes.sonido}
            onCambiar={(valor) => {
              cambiarAjuste('sonido', valor);
              if (valor) reproducir('mover');
            }}
          />
          <Switch
            label="Vibrar al fallar"
            icono="alert"
            descripcion="Aviso táctil además del mensaje en pantalla, en el móvil."
            activado={ajustes.vibracion}
            onCambiar={(valor) => {
              cambiarAjuste('vibracion', valor);
              if (valor) vibrar(80);
            }}
          />
        </section>

        <section className={styles.grupo} aria-labelledby="titulo-tablero">
          <h2 id="titulo-tablero" className={styles.titulo}>
            Tablero
          </h2>
          <div className={styles.muestra}>
            <MiniTablero fen={POSICION_MUESTRA} />
            <p className={styles.texto}>Así se verán el tablero y las piezas en los puzzles y en las tarjetas.</p>
          </div>
          <SelectorTema valor={ajustes.temaTablero} onCambiar={(tema) => cambiarAjuste('temaTablero', tema)} />
          <SelectorPiezas valor={ajustes.piezas} onCambiar={(juego) => cambiarAjuste('piezas', juego)} />
          <Switch
            label="Coordenadas"
            icono="grid"
            descripcion="Letras y números en el borde del tablero."
            activado={ajustes.coordenadas}
            onCambiar={(valor) => cambiarAjuste('coordenadas', valor)}
          />
          <Switch
            label="Marcar jugadas posibles"
            icono="bulb"
            descripcion="Puntos en las casillas a las que puede ir la pieza que tocas."
            activado={ajustes.mostrarJugadas}
            onCambiar={(valor) => cambiarAjuste('mostrarJugadas', valor)}
          />
          <ControlSegmentado
            label="Velocidad de las piezas"
            descripcion="Lo que tarda una pieza en moverse."
            opciones={VELOCIDADES}
            valor={ajustes.velocidad}
            onCambiar={(valor) => cambiarAjuste('velocidad', valor)}
          />
          <Switch
            label="Pasar solo al siguiente"
            icono="skip"
            descripcion="Al resolver un puzzle, abre el siguiente a los 3 segundos."
            activado={ajustes.siguienteAutomatico}
            onCambiar={(valor) => cambiarAjuste('siguienteAutomatico', valor)}
          />
        </section>

        <section className={styles.grupo} aria-labelledby="titulo-cuenta">
          <h2 id="titulo-cuenta" className={styles.titulo}>
            Cuenta
          </h2>
          {usuario ? (
            <ul className={styles.lista}>
              <li>
                <FilaAccion icono="lock" texto="Cambiar contraseña" onClick={() => setDialogo('contrasena')} />
              </li>
              <li>
                <FilaAccion icono="subir" texto={descargando ? 'Preparando tus datos' : 'Descargar mis datos'} onClick={descargar} disabled={descargando} />
              </li>
              <li>
                <FilaAccion icono="trash" texto="Eliminar cuenta" peligro onClick={() => setDialogo('cuenta')} />
              </li>
            </ul>
          ) : (
            <p className={styles.texto}>
              <Link to="/login">Entra</Link> o <Link to="/registro">crea una cuenta</Link> para cambiar tu contraseña o descargar tus datos.
            </p>
          )}
        </section>

        <section className={styles.grupo} aria-labelledby="titulo-datos">
          <h2 id="titulo-datos" className={styles.titulo}>
            Datos en este equipo
          </h2>
          <p className={styles.texto}>
            Tu progreso se guarda en este navegador: ahora tienes {resueltos} {resueltos === 1 ? 'puzzle resuelto' : 'puzzles resueltos'}. Si lo borras, todas
            las colecciones vuelven a empezar de cero.
          </p>
          <div className={styles.botones}>
            <Button variant="secundario" icon="trash" onClick={() => setDialogo('progreso')} disabled={resueltos === 0}>
              Borrar progreso
            </Button>
            <Button variant="fantasma" icon="refresh" onClick={() => setDialogo('restablecer')}>
              Restablecer ajustes
            </Button>
          </div>
        </section>

        <ConexionChessnut />
      </div>

      <ConfirmDialog
        abierto={dialogo === 'progreso'}
        titulo="¿Borrar tu progreso?"
        mensaje="Se quitarán las marcas de resuelto de todos los puzzles. Esta acción no se puede deshacer."
        textoConfirmar="Borrar"
        onConfirmar={borrar}
        onCancelar={() => setDialogo(null)}
      />
      <ConfirmDialog
        abierto={dialogo === 'restablecer'}
        titulo="¿Restablecer los ajustes?"
        mensaje="Todas las opciones de esta página vuelven a como estaban al principio. Tu progreso no se borra."
        textoConfirmar="Restablecer"
        icono="refresh"
        onConfirmar={volverAlPrincipio}
        onCancelar={() => setDialogo(null)}
      />
      <ConfirmDialog
        abierto={dialogo === 'cuenta'}
        titulo="¿Eliminar tu cuenta?"
        mensaje="Perderás tu rating, tu racha y tus logros. Esta acción no se puede deshacer."
        textoConfirmar="Eliminar"
        cargando={borrando}
        onConfirmar={eliminar}
        onCancelar={() => setDialogo(null)}
      />
      <Modal abierto={dialogo === 'contrasena'} titulo="Cambiar contraseña" onCerrar={() => setDialogo(null)}>
        {dialogo === 'contrasena' && <FormularioContrasena alTerminar={() => setDialogo(null)} />}
      </Modal>
    </>
  );
}
