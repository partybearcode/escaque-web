import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES } from '@/data/dificultades';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { leerProgreso } from '@/utils/progreso';
import { FormularioPerfil } from './FormularioPerfil';
import styles from './Perfil.module.css';

type Dialogo = 'editar' | 'salir' | 'borrar' | null;

export function Perfil() {
  useDocumentTitle('Mi perfil');
  const { usuario, cerrarSesion, eliminarCuenta } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [dialogo, setDialogo] = useState<Dialogo>(null);

  if (!usuario) return null;

  function salir() {
    cerrarSesion();
    mostrar('Has cerrado la sesión. Hasta pronto.', 'info');
    navigate('/');
  }

  function borrar() {
    eliminarCuenta();
    mostrar('Tu cuenta se ha eliminado.', 'info');
    navigate('/');
  }

  const nivel = DIFICULTADES[usuario.nivelElegido].nombre;
  const resueltos = leerProgreso().resueltos.length;
  const datos: { icono: IconName; etiqueta: string; valor: string; nota: string }[] = [
    { icono: 'trophy', etiqueta: 'Rating', valor: String(usuario.rating), nota: 'Sube con cada acierto' },
    { icono: 'checkCircle', etiqueta: 'Resueltos', valor: String(resueltos), nota: 'En este navegador' },
    { icono: 'fire', etiqueta: 'Racha', valor: `${usuario.racha} días`, nota: 'Entrena cada día' },
    { icono: 'grid', etiqueta: 'Nivel', valor: nivel, nota: 'El que elegiste al registrarte' },
  ];
  const alta = new Date(usuario.creadoEn).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <section className={styles.cabecera} aria-labelledby="titulo-perfil">
        <span className={styles.avatar} aria-hidden="true">
          {usuario.nombreUsuario.slice(0, 2).toUpperCase()}
        </span>
        <div className={styles.identidad}>
          <div className={styles.nombre}>
            <h1 id="titulo-perfil">{usuario.nombreUsuario}</h1>
            <Badge tono="dorado">
              <Icon name="star" size={14} /> Nivel {nivel.toLowerCase()}
            </Badge>
          </div>
          <p className={styles.alta}>
            Miembro desde el {alta}. {resueltos} {resueltos === 1 ? 'puzzle resuelto' : 'puzzles resueltos'}.
          </p>
        </div>
        <Button variant="secundario" icon="edit" onClick={() => setDialogo('editar')}>
          Editar perfil
        </Button>
      </section>

      <ul className={styles.datos} aria-label="Tu progreso">
        {datos.map(({ icono, etiqueta, valor, nota }, indice) => (
          <li key={etiqueta} className={styles.dato} style={{ animationDelay: `${indice * 70}ms` }}>
            <span className={styles.etiqueta}>
              <Icon name={icono} size={16} /> {etiqueta}
            </span>
            <span className={styles.valor}>{valor}</span>
            <span className={styles.notaDato}>{nota}</span>
          </li>
        ))}
      </ul>

      <section className={styles.cuenta} aria-labelledby="titulo-cuenta">
        <div>
          <h2 id="titulo-cuenta">Cuenta</h2>
          <p className={styles.texto}>Cerrar sesión borra la sesión guardada en este navegador. Eliminar la cuenta borra también tus datos y no se puede deshacer.</p>
        </div>
        <div className={styles.acciones}>
          <Button variant="secundario" icon="logout" onClick={() => setDialogo('salir')}>
            Cerrar sesión
          </Button>
          <Button variant="peligro" icon="trash" onClick={() => setDialogo('borrar')}>
            Eliminar cuenta
          </Button>
        </div>
      </section>

      <Modal abierto={dialogo === 'editar'} titulo="Editar perfil" onCerrar={() => setDialogo(null)}>
        <FormularioPerfil alGuardar={() => setDialogo(null)} />
      </Modal>
      <ConfirmDialog
        abierto={dialogo === 'salir'}
        titulo="¿Cerrar la sesión?"
        mensaje="Tendrás que volver a escribir tu correo y tu contraseña para entrar."
        textoConfirmar="Cerrar sesión"
        icono="logout"
        onConfirmar={salir}
        onCancelar={() => setDialogo(null)}
      />
      <ConfirmDialog
        abierto={dialogo === 'borrar'}
        titulo="¿Eliminar tu cuenta?"
        mensaje="Perderás tu rating, tu racha y tus datos. Esta acción no se puede deshacer."
        textoConfirmar="Eliminar"
        onConfirmar={borrar}
        onCancelar={() => setDialogo(null)}
      />
    </>
  );
}
