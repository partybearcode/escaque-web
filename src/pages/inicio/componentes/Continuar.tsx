import { MiniTablero } from '@/components/board/MiniTablero';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { COLECCIONES, buscarColeccion } from '@/data/colecciones';
import { leerProgreso, progresoColeccion } from '@/utils/progreso';
import styles from './Continuar.module.css';

export function Continuar() {
  const { usuario } = useAuth();
  const { ultimo } = leerProgreso();
  const anterior = ultimo ? buscarColeccion(ultimo.coleccionId) : undefined;
  const nivel = usuario?.nivelElegido ?? 'facil';
  const coleccion = anterior ?? COLECCIONES.find((c) => c.dificultad === nivel) ?? COLECCIONES[0];
  const numero = anterior && ultimo ? ultimo.numero : 1;
  const { hechos, total, porcentaje } = progresoColeccion(coleccion);

  return (
    <section className={styles.tarjeta} aria-labelledby="titulo-continuar">
      <div className={styles.tablero}>
        <MiniTablero fen={coleccion.puzzles[numero - 1].fen} />
      </div>
      <div className={styles.texto}>
        <h2 id="titulo-continuar" className={styles.titulo}>
          {anterior ? 'Continuar' : 'Empieza por aquí'}
        </h2>
        <p className={styles.coleccion}>
          {coleccion.nombre}, puzzle {numero} de {total}
        </p>
        <BarraProgreso valor={porcentaje} etiqueta={`Progreso en ${coleccion.nombre}`} />
        <p className={styles.resueltos}>
          {hechos} de {total} resueltos
        </p>
        <ButtonLink to={`/puzzle/${coleccion.id}/${numero}`} variant="secundario" icon="play" pequeno>
          {anterior ? 'Seguir' : 'Empezar'}
        </ButtonLink>
      </div>
    </section>
  );
}
