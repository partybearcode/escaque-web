import { ListaColecciones } from '@/components/coleccion/ListaColecciones';
import { PageHeader } from '@/components/layout/PageHeader';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { StateMessage } from '@/components/ui/StateMessage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePaginas } from '@/hooks/usePaginas';
import { misColecciones } from '@/services/coleccionService';
import styles from './MisColecciones.module.css';

const contar = (n: number) => (n === 1 ? '1 colección' : `${n} colecciones`);

export function MisColecciones() {
  useDocumentTitle('Mis colecciones');
  const paginas = usePaginas(misColecciones);

  return (
    <>
      <PageHeader
        titulo="Mis colecciones"
        subtitulo="Agrupa puzzles para repasarlos a tu ritmo y elige si los demás pueden verlos."
        acciones={
          <ButtonLink to="/mis-colecciones/nueva" icon="plus">
            Nueva colección
          </ButtonLink>
        }
      />

      <section className={styles.seccion} aria-labelledby="titulo-cuenta">
        <div className={styles.cabecera}>
          <h2 id="titulo-cuenta">En tu cuenta</h2>
          {!paginas.cargando && <span className={styles.cuenta}>{contar(paginas.total)}</span>}
        </div>
        <ListaColecciones
          paginas={paginas}
          vacio={
            <StateMessage
              icono="colecciones"
              titulo="Todavía no has creado ninguna colección"
              accion={
                <ButtonLink to="/mis-colecciones/nueva" icon="plus">
                  Crear mi primera colección
                </ButtonLink>
              }
            >
              Junta los puzzles que quieras repasar. Puedes hacerla pública para que la vean los demás.
            </StateMessage>
          }
        />
      </section>

      <ButtonLink to="/mis-colecciones/nueva" className={styles.flotante} aria-label="Nueva colección">
        <Icon name="plus" size={26} />
      </ButtonLink>
    </>
  );
}
