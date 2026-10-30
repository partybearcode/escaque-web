import { ButtonLink } from '@/components/ui/Button';
import { buscarColeccion } from '@/data/colecciones';
import { leerProgreso } from '@/utils/progreso';
import styles from './Continuar.module.css';

export function Continuar() {
  const { ultimo } = leerProgreso();
  const coleccion = ultimo ? buscarColeccion(ultimo.coleccionId) : undefined;
  if (!ultimo || !coleccion) return null;

  return (
    <section className={styles.tarjeta} aria-labelledby="titulo-continuar">
      <div>
        <h2 id="titulo-continuar" className={styles.titulo}>
          Continuar
        </h2>
        <p className={styles.texto}>
          {coleccion.nombre}, puzzle {ultimo.numero} de {coleccion.puzzles.length}
        </p>
      </div>
      <ButtonLink to={`/puzzle/${coleccion.id}/${ultimo.numero}`} variant="secundario">
        Seguir
      </ButtonLink>
    </section>
  );
}
