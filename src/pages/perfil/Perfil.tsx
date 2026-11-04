import { startTransition, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BotonCerrarSesion } from '@/components/layout/BotonCerrarSesion';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES } from '@/data/dificultades';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FormularioPerfil } from './FormularioPerfil';
import { LogrosPerfil } from './LogrosPerfil';
import { ResumenPerfil } from './ResumenPerfil';
import styles from './Perfil.module.css';

type Dialogo = 'editar' | 'borrar' | null;

export function Perfil() {
  useDocumentTitle('Mi perfil');
  const { usuario, cerrarSesion, eliminarCuenta } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [borrando, setBorrando] = useState(false);

  if (!usuario) return null;

  async function borrar() {
    setBorrando(true);
    try {
      await eliminarCuenta();
      startTransition(() => {
        navigate('/', { replace: true });
        cerrarSesion();
      });
      mostrar('Tu cuenta se ha eliminado.', 'info');
    } catch (error) {
      setDialogo(null);
      mostrar((error as Error).message, 'error');
    } finally {
      setBorrando(false);
    }
  }

  const nivel = DIFICULTADES[usuario.nivelElegido].nombre;
  const alta = new Date(usuario.creadoEn).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <section className={styles.cabecera} aria-labelledby="titulo-perfil">
        <Avatar nombre={usuario.nombreUsuario} grande />
        <div className={styles.identidad}>
          <div className={styles.nombre}>
            <h1 id="titulo-perfil">{usuario.nombreUsuario}</h1>
            <Badge tono="dorado">
              <Icon name="star" size={14} /> Nivel {nivel.toLowerCase()}
            </Badge>
          </div>
          <p className={styles.alta}>
            {usuario.email}. Miembro desde el {alta}.
          </p>
        </div>
        <Button variant="secundario" icon="edit" onClick={() => setDialogo('editar')}>
          Editar perfil
        </Button>
      </section>

      <ResumenPerfil />
      <LogrosPerfil />

      <section className={styles.cuenta} aria-labelledby="titulo-cuenta">
        <div>
          <h2 id="titulo-cuenta">Cuenta</h2>
          <p className={styles.texto}>
            {usuario.rol === 'ADMIN' && 'Como administrador puedes importar PGN al servidor. '}
            Cerrar sesión borra la sesión guardada en este navegador. Eliminar la cuenta borra tus datos del servidor y no se puede deshacer.
          </p>
        </div>
        <div className={styles.acciones}>
          {usuario.rol === 'ADMIN' && (
            <ButtonLink to="/admin" variant="secundario" icon="settings">
              Administración
            </ButtonLink>
          )}
          <BotonCerrarSesion />
          <Button variant="peligro" icon="trash" onClick={() => setDialogo('borrar')}>
            Eliminar cuenta
          </Button>
        </div>
      </section>

      <Modal abierto={dialogo === 'editar'} titulo="Editar perfil" onCerrar={() => setDialogo(null)}>
        <FormularioPerfil alGuardar={() => setDialogo(null)} />
      </Modal>
      <ConfirmDialog
        abierto={dialogo === 'borrar'}
        titulo="¿Eliminar tu cuenta?"
        mensaje="Perderás tu rating, tu racha y tus logros. Esta acción no se puede deshacer."
        textoConfirmar="Eliminar"
        cargando={borrando}
        onConfirmar={borrar}
        onCancelar={() => setDialogo(null)}
      />
    </>
  );
}
