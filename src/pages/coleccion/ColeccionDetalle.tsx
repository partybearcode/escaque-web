import { Link, useParams } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { StateMessage } from '@/components/ui/StateMessage';
import { buscarColeccion, nombreTema } from '@/data/colecciones';
import { DIFICULTADES } from '@/data/dificultades';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { clavePuzzle, leerProgreso } from '@/utils/progreso';
import styles from './ColeccionDetalle.module.css';

export function ColeccionDetalle() {
  const coleccion = buscarColeccion(Number(useParams().id));
  useDocumentTitle(coleccion?.nombre ?? 'Colección no encontrada');

  if (!coleccion) {
    return (
      <StateMessage
        icono="search"
        titulo="No encontramos esa colección"
        accion={
          <ButtonLink to="/explorar" icon="back">
            Volver a explorar
          </ButtonLink>
        }
      >
        Puede que el enlace esté mal escrito o que la colección ya no exista.
      </StateMessage>
    );
  }

  const nivel = DIFICULTADES[coleccion.dificultad];
  const { resueltos } = leerProgreso();
  const estaResuelto = (numero: number) => resueltos.includes(clavePuzzle(coleccion.id, numero));
  const hechos = coleccion.puzzles.filter((_, i) => estaResuelto(i + 1)).length;
  const total = coleccion.puzzles.length;
  const siguiente = coleccion.puzzles.findIndex((_, i) => !estaResuelto(i + 1)) + 1 || 1;

  return (
    <>
      <nav aria-label="Ruta" className={styles.migas}>
        <Link to="/explorar">Explorar</Link>
        <Icon name="chevron" size={18} />
        <span aria-current="page">{coleccion.nombre}</span>
      </nav>

      <section className={styles.cabecera}>
        <div className={styles.portada}>
          <MiniTablero fen={coleccion.puzzles[0].fen} />
        </div>
        <div className={styles.info}>
          <div className={styles.insignias}>
            <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
            <Badge>{nombreTema(coleccion.tema)}</Badge>
          </div>
          <h1 className={styles.titulo}>{coleccion.nombre}</h1>
          <p className={styles.descripcion}>{coleccion.descripcion}</p>
          <p className={styles.meta}>
            {coleccion.numPuzzles} puzzles en la colección completa. En esta versión puedes resolver los {total} primeros.
          </p>
          <div className={styles.progreso}>
            <BarraProgreso valor={Math.round((hechos / total) * 100)} etiqueta="Puzzles resueltos" />
            <span>
              {hechos} de {total} resueltos
            </span>
          </div>
          <ButtonLink to={`/puzzle/${coleccion.id}/${siguiente}`} icon="play" className={styles.empezar}>
            {hechos > 0 && hechos < total ? `Continuar en el puzzle ${siguiente}` : 'Empezar'}
          </ButtonLink>
        </div>
      </section>

      <h2 className={styles.subtitulo}>Puzzles</h2>
      <ol className={styles.lista}>
        {coleccion.puzzles.map((puzzle, indice) => {
          const numero = indice + 1;
          return (
            <li key={puzzle.fen} className={styles.fila}>
              <span className={styles.numero}>{String(numero).padStart(2, '0')}</span>
              <MiniTablero fen={puzzle.fen} ancho={64} />
              <div className={styles.filaTexto}>
                <Link to={`/puzzle/${coleccion.id}/${numero}`} className={styles.enlace}>
                  Puzzle {numero}
                </Link>
                <span>
                  {nombreTema(coleccion.tema)}. {puzzle.fen.split(' ')[1] === 'b' ? 'Juegan negras' : 'Juegan blancas'}
                </span>
              </div>
              {estaResuelto(numero) ? (
                <Badge tono="verde">
                  <Icon name="check" size={14} /> Resuelto
                </Badge>
              ) : (
                <Badge tono="azul">
                  <Icon name="star" size={14} /> Nuevo
                </Badge>
              )}
              <span className={styles.jugar} aria-hidden="true">
                <Icon name="play" size={18} /> Jugar
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
