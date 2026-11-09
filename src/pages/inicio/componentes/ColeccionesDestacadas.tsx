import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ListaColecciones } from '@/components/coleccion/ListaColecciones';
import { useAuth } from '@/context/AuthContext';
import { usePaginas } from '@/hooks/usePaginas';
import { buscarColecciones } from '@/services/coleccionService';
import styles from './Seccion.module.css';

export function ColeccionesDestacadas() {
  const { usuario } = useAuth();
  const nivel = usuario?.nivelElegido ?? 'facil';
  const cargarPagina = useCallback(() => buscarColecciones({ texto: '', tema: '', dificultad: nivel }, 0, 4), [nivel]);
  const paginas = usePaginas(cargarPagina);

  return (
    <section aria-labelledby="titulo-para-ti">
      <div className={styles.cabecera}>
        <h2 id="titulo-para-ti">Para ti</h2>
        <Link to={`/explorar?dificultad=${nivel}`} className={styles.verTodo}>
          Ver todas
        </Link>
      </div>
      <ListaColecciones paginas={{ ...paginas, hayMas: false }} vacio={<p>Todavía no hay colecciones de tu nivel.</p>} cuatro />
    </section>
  );
}
