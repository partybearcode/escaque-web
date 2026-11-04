import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ColeccionCard } from '@/components/coleccion/ColeccionCard';
import { FormularioColeccion } from '@/components/coleccion/FormularioColeccion';
import type { ValoresColeccion } from '@/components/coleccion/validarColeccion';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAuth } from '@/context/AuthContext';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { leerColeccion } from '@/services/coleccionService';
import type { Coleccion } from '@/types';
import styles from './EditarColeccion.module.css';

const NUEVA: Coleccion = {
  id: 0,
  nombre: '',
  descripcion: '',
  numPuzzles: 0,
  dificultad: 'media',
  tema: null,
  ratingMedio: 0,
  fenPortada: null,
  resueltos: 0,
  publica: false,
  oficial: false,
  importada: false,
  autorNombre: null,
  local: false,
};

const sinCargar = () => Promise.resolve(null);

export function EditarColeccion() {
  const { id } = useParams();
  const cargar = useCallback(() => leerColeccion(Number(id)), [id]);
  const { datos, error, cargando, recargar } = useDatos<Coleccion | null>(id ? cargar : sinCargar);
  const { usuario } = useAuth();
  useDocumentTitle(id ? 'Editar colección' : 'Nueva colección');

  if (cargando) {
    return (
      <div className={styles.cargando} role="status">
        <Spinner /> Cargando la colección
      </div>
    );
  }

  if (id && (error || !datos || datos.local || datos.oficial || datos.autorNombre !== usuario?.nombreUsuario)) {
    return (
      <StateMessage
        icono="lock"
        titulo="No puedes editar esta colección"
        nivelTitulo={1}
        accion={
          error ? (
            <Button variant="secundario" icon="refresh" onClick={recargar}>
              Reintentar
            </Button>
          ) : (
            <ButtonLink to="/mis-colecciones" icon="back">
              Ir a mis colecciones
            </ButtonLink>
          )
        }
      >
        {error ?? 'Solo puedes cambiar las colecciones que has creado tú.'}
      </StateMessage>
    );
  }

  return <Edicion coleccion={datos ?? undefined} />;
}

function Edicion({ coleccion }: { coleccion?: Coleccion }) {
  const navigate = useNavigate();
  const [vista, setVista] = useState<Coleccion>(coleccion ?? NUEVA);
  const titulo = coleccion ? 'Editar colección' : 'Nueva colección';
  const volver = coleccion ? `/coleccion/${coleccion.id}` : '/mis-colecciones';

  const alCambiar = useCallback(
    ({ nombre, descripcion, publica }: ValoresColeccion) => setVista((actual) => ({ ...actual, nombre: nombre.trim() || 'Sin nombre', descripcion, publica })),
    [],
  );

  return (
    <>
      <nav aria-label="Ruta" className={styles.migas}>
        <Link to="/mis-colecciones">Mis colecciones</Link>
        <Icon name="chevron" size={18} />
        {coleccion && (
          <>
            <Link to={volver}>{coleccion.nombre}</Link>
            <Icon name="chevron" size={18} />
          </>
        )}
        <span aria-current="page">{titulo}</span>
      </nav>
      <div className={styles.cabecera}>
        <h1>{titulo}</h1>
        <p>Agrupa puzzles para repasarlos a tu ritmo. Los campos marcados con * son obligatorios.</p>
      </div>

      <div className={styles.distribucion}>
        <section className={styles.tarjeta} aria-label="Datos de la colección">
          <FormularioColeccion
            coleccion={coleccion}
            alCambiar={alCambiar}
            alGuardar={(guardada) => navigate(`/coleccion/${guardada.id}`, { replace: true })}
            alCancelar={() => navigate(volver)}
          />
        </section>
        <aside className={styles.vista} aria-label="Vista previa">
          <p className={styles.etiqueta}>Vista previa</p>
          <div className={styles.previa}>
            <ColeccionCard coleccion={vista} vistaPrevia />
          </div>
          <Alert tipo="info" titulo="Después de guardar">
            Podrás añadir puzzles desde el detalle de la colección con el botón Añadir puzzles.
          </Alert>
        </aside>
      </div>
    </>
  );
}
