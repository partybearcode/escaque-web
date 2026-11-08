import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import { useAjustes } from '@/context/AjustesContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useEliminarCuenta } from '@/pages/perfil/useEliminarCuenta';
import { descargarJson, reunirMisDatos } from '@/services/misDatos';
import { borrarProgreso, totalResueltos } from '@/utils/progreso';
import { decir, reproducir, vibrar } from '@/utils/sonidos';
import { FilaAccion } from './FilaAccion';
import { FormularioContrasena } from './FormularioContrasena';
import styles from './Ajustes.module.css';

type Dialogo = 'progreso' | 'contrasena' | 'cuenta' | null;

export function Ajustes() {
  useDocumentTitle('Ajustes');
  const { ajustes, cambiarAjuste } = useAjustes();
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
          <Button variant="secundario" icon="trash" onClick={() => setDialogo('progreso')} disabled={resueltos === 0}>
            Borrar progreso
          </Button>
        </section>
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
