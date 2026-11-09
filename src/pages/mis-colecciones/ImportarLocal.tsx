import { Link, useNavigate } from 'react-router-dom';
import { ImportarPgn, type DatosImportacion } from '@/components/pgn/ImportarPgn';
import { Alert } from '@/components/ui/Alert';
import { Icon } from '@/components/ui/Icon';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { guardarColeccion, MAXIMO_PUZZLES_LOCALES } from '@/services/coleccionesLocales';
import styles from './MisColecciones.module.css';

export function ImportarLocal() {
  useDocumentTitle('Importar PGN');
  const navigate = useNavigate();

  async function guardar({ nombre, puzzles }: DatosImportacion) {
    const guardada = guardarColeccion(nombre, '', puzzles);
    return { mensaje: `"${guardada.nombre}" tiene ${guardada.numPuzzles} puzzles y ya la puedes jugar.`, enlace: `/coleccion/${guardada.id}` };
  }

  return (
    <>
      <nav aria-label="Ruta" className={styles.migas}>
        <Link to="/mis-colecciones">Mis colecciones</Link>
        <Icon name="chevron" size={18} />
        <span aria-current="page">Importar PGN</span>
      </nav>
      <div className={styles.cabeceraPagina}>
        <h1>Importar PGN</h1>
        <p>Cada partida del PGN se convierte en un puzzle y los repetidos se descartan. La colección se guarda solo en este navegador.</p>
      </div>
      <ImportarPgn
        textoBoton={(n) => (n > 0 ? `Guardar ${n.toLocaleString('es-ES')} puzzles` : 'Guardar puzzles')}
        ayudaDestino={`Se guarda en este navegador, con ${MAXIMO_PUZZLES_LOCALES} puzzles como mucho.`}
        aviso={
          <Alert tipo="info" titulo="Solo en este navegador">
            No se sube al servidor y sus intentos no cuentan para tu rating. Solo un administrador puede publicar colecciones para todos.
          </Alert>
        }
        guardar={guardar}
        alCancelar={() => navigate('/mis-colecciones')}
      />
    </>
  );
}
