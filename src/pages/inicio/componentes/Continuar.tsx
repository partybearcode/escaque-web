import { useCallback } from 'react';
import { MiniTablero } from '@/components/board/MiniTablero';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { useDatos } from '@/hooks/useDatos';
import { puzzleParaSeguir } from '@/services/coleccionService';
import { leerProgreso, progresoColeccion } from '@/utils/progreso';
import styles from './Continuar.module.css';

export function Continuar() {
  const { usuario } = useAuth();
  const nivel = usuario?.nivelElegido ?? 'facil';
  const cargar = useCallback(() => puzzleParaSeguir(leerProgreso().ultimo, nivel), [nivel]);
  const { datos, error, recargar } = useDatos(cargar);

  if (!datos) {
    return (
      <section className={styles.tarjeta} aria-labelledby="titulo-continuar">
        <div className={styles.tablero}>{!error && <Spinner />}</div>
        <div className={styles.texto}>
          <h2 id="titulo-continuar" className={styles.titulo}>
            Empieza por aquí
          </h2>
          {error ? (
            <>
              <p className={styles.coleccion}>{error}</p>
              <Button variant="secundario" icon="refresh" pequeno onClick={recargar}>
                Reintentar
              </Button>
            </>
          ) : (
            <>
              <p className={styles.coleccion}>Buscando una colección para ti</p>
              <span className={styles.huecoBarra} aria-hidden="true" />
              <p className={styles.resueltos}>Preparando tu progreso</p>
              <Button variant="secundario" pequeno cargando>
                Empezar
              </Button>
            </>
          )}
        </div>
      </section>
    );
  }

  const { coleccion, numero, fen, seguir } = datos;
  const { hechos, total, porcentaje } = progresoColeccion(coleccion);

  return (
    <section className={styles.tarjeta} aria-labelledby="titulo-continuar">
      <div className={styles.tablero}>
        <MiniTablero fen={fen} />
      </div>
      <div className={styles.texto}>
        <h2 id="titulo-continuar" className={styles.titulo}>
          {seguir ? 'Continuar' : 'Empieza por aquí'}
        </h2>
        <p className={styles.coleccion}>
          {coleccion.nombre}, puzzle {numero} de {total}
        </p>
        <BarraProgreso valor={porcentaje} etiqueta={`Progreso en ${coleccion.nombre}`} />
        <p className={styles.resueltos}>
          {hechos} de {total} resueltos
        </p>
        <ButtonLink to={`/puzzle/${coleccion.id}/${numero}`} variant="secundario" icon="play" pequeno>
          {seguir ? 'Seguir' : 'Empezar'}
          <span className="visually-hidden">
            {' '}
            el puzzle {numero} de {coleccion.nombre}
          </span>
        </ButtonLink>
      </div>
    </section>
  );
}
