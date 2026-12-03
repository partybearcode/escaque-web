import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useToast } from '@/context/ToastContext';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { borrarLogro, describirUmbral, listarLogros, TIPOS_LOGRO, type LogroAdmin } from '@/services/logroService';
import { FormularioLogro } from './FormularioLogro';
import styles from './GestionLogros.module.css';

type Dialogo = { tipo: 'nuevo' } | { tipo: 'editar'; logro: LogroAdmin } | { tipo: 'borrar'; logro: LogroAdmin } | null;

function ordenar(lista: LogroAdmin[]): LogroAdmin[] {
  const posicion = (logro: LogroAdmin) => TIPOS_LOGRO.findIndex(({ valor }) => valor === logro.tipo);
  return [...lista].sort((a, b) => posicion(a) - posicion(b) || a.umbral - b.umbral);
}

export function GestionLogros() {
  useDocumentTitle('Logros');
  const { datos, error, cargando, recargar } = useDatos(listarLogros);
  const [cambios, setCambios] = useState<LogroAdmin[] | null>(null);
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [borrando, setBorrando] = useState(false);
  const { mostrar } = useToast();
  const logros = ordenar(cambios ?? datos ?? []);

  function guardado(logro: LogroAdmin) {
    setCambios([...logros.filter((l) => l.id !== logro.id), logro]);
    setDialogo(null);
  }

  async function confirmarBorrado() {
    if (dialogo?.tipo !== 'borrar') return;
    const { logro } = dialogo;
    setBorrando(true);
    try {
      await borrarLogro(logro.id);
      setCambios(logros.filter((l) => l.id !== logro.id));
      mostrar(`Logro "${logro.nombre}" eliminado.`);
      setDialogo(null);
    } catch (e) {
      mostrar(e instanceof Error ? e.message : 'No se ha podido eliminar el logro.', 'error');
    } finally {
      setBorrando(false);
    }
  }

  return (
    <>
      <div className={styles.cabecera}>
        <div>
          <h1>
            Logros{' '}
            <Badge tono="dorado">
              <Icon name="trophy" size={14} /> Admin
            </Badge>
          </h1>
          <p>Los jugadores los consiguen al llegar al umbral de su tipo y ganan la experiencia indicada.</p>
        </div>
        <Button icon="plus" onClick={() => setDialogo({ tipo: 'nuevo' })}>
          Nuevo logro
        </Button>
      </div>

      {cargando && !cambios ? (
        <div className={styles.cargando} role="status">
          <Spinner /> Cargando los logros
        </div>
      ) : error && !cambios ? (
        <StateMessage
          icono="wifiOff"
          titulo="No se han podido cargar los logros"
          accion={
            <Button variant="secundario" icon="refresh" onClick={recargar}>
              Reintentar
            </Button>
          }
        >
          {error}
        </StateMessage>
      ) : logros.length === 0 ? (
        <StateMessage icono="trophy" titulo="Todavía no hay logros">
          Crea el primero con el botón Nuevo logro.
        </StateMessage>
      ) : (
        <ul className={styles.lista} aria-label={logros.length === 1 ? '1 logro' : `${logros.length} logros`}>
          {logros.map((logro) => (
            <li key={logro.id} className={styles.logro}>
              <span className={styles.icono} aria-hidden="true">
                <Icon name="trophy" size={22} />
              </span>
              <div className={styles.texto}>
                <strong>{logro.nombre}</strong>
                <span>{logro.descripcion}</span>
                <div className={styles.etiquetas}>
                  <Badge tono="verde">{describirUmbral(logro)}</Badge>
                  <Badge tono="dorado">{logro.xpRecompensa} XP</Badge>
                  <Badge>{logro.codigo}</Badge>
                </div>
              </div>
              <div className={styles.acciones}>
                <Button variant="secundario" pequeno icon="edit" onClick={() => setDialogo({ tipo: 'editar', logro })} aria-label={`Editar ${logro.nombre}`}>
                  Editar
                </Button>
                <Button variant="secundario" pequeno icon="trash" onClick={() => setDialogo({ tipo: 'borrar', logro })} aria-label={`Eliminar ${logro.nombre}`}>
                  Eliminar
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        abierto={dialogo?.tipo === 'nuevo' || dialogo?.tipo === 'editar'}
        titulo={dialogo?.tipo === 'editar' ? 'Editar logro' : 'Nuevo logro'}
        onCerrar={() => setDialogo(null)}
      >
        {(dialogo?.tipo === 'nuevo' || dialogo?.tipo === 'editar') && (
          <FormularioLogro
            key={dialogo.tipo === 'editar' ? dialogo.logro.id : 'nuevo'}
            logro={dialogo.tipo === 'editar' ? dialogo.logro : null}
            alGuardar={guardado}
            alCancelar={() => setDialogo(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        abierto={dialogo?.tipo === 'borrar'}
        titulo="¿Eliminar el logro?"
        mensaje={
          dialogo?.tipo === 'borrar'
            ? `Se borrará "${dialogo.logro.nombre}" y los jugadores que lo tenían dejarán de tenerlo. Esta acción no se puede deshacer.`
            : ''
        }
        textoConfirmar="Eliminar"
        cargando={borrando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setDialogo(null)}
      />
    </>
  );
}
