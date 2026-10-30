import { Link } from 'react-router-dom';
import { ColeccionCard } from '@/components/coleccion/ColeccionCard';
import { useAuth } from '@/context/AuthContext';
import { COLECCIONES } from '@/data/colecciones';
import rejilla from '@/components/coleccion/RejillaColecciones.module.css';
import styles from './Seccion.module.css';

export function ColeccionesDestacadas() {
  const { usuario } = useAuth();
  const nivel = usuario?.nivelElegido ?? 'facil';
  const colecciones = COLECCIONES.filter((c) => c.dificultad === nivel).slice(0, 4);

  return (
    <section aria-labelledby="titulo-para-ti">
      <div className={styles.cabecera}>
        <h2 id="titulo-para-ti">Para ti</h2>
        <Link to="/explorar" className={styles.verTodo}>
          Ver todas
        </Link>
      </div>
      <ul className={`${rejilla.rejilla} ${rejilla.cuatro}`}>
        {colecciones.map((coleccion) => (
          <li key={coleccion.id}>
            <ColeccionCard coleccion={coleccion} />
          </li>
        ))}
      </ul>
    </section>
  );
}
