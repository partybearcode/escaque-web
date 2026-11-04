import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Badge } from '@/components/ui/Badge';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { DIFICULTADES, dificultadDeRating } from '@/data/dificultades';
import { useDatos } from '@/hooks/useDatos';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useTemas } from '@/hooks/useTemas';
import { leerColeccion, leerPuzzles } from '@/services/coleccionService';
import type { Coleccion, Puzzle } from '@/types';
import { textoTurno, turnoDe } from '@/utils/ajedrez';
import { progresoColeccion, resueltosEn } from '@/utils/progreso';
import styles from './ColeccionDetalle.module.css';

const POR_PAGINA = 30;

export function ColeccionDetalle() {
  const id = Number(useParams().id);
  const cargar = useCallback(() => Promise.all([leerColeccion(id), leerPuzzles(id)]), [id]);
  const { datos, error, cargando, recargar } = useDatos(cargar);
  useDocumentTitle(datos?.[0].nombre ?? 'Colección');

  if (cargando) {
    return (
      <div className={styles.cargando} role="status">
        <Spinner /> Cargando la colección
      </div>
    );
  }

  if (error || !datos) {
    return (
      <StateMessage
        icono="search"
        titulo="No hemos podido abrir esta colección"
        nivelTitulo={1}
        accion={
          <div className={styles.accionesEstado}>
            <Button variant="secundario" icon="refresh" onClick={recargar}>
              Reintentar
            </Button>
            <ButtonLink to="/explorar" icon="back">
              Volver a explorar
            </ButtonLink>
          </div>
        }
      >
        {error}
      </StateMessage>
    );
  }

  return <Detalle key={id} coleccion={datos[0]} puzzles={datos[1]} />;
}

function Detalle({ coleccion, puzzles }: { coleccion: Coleccion; puzzles: Puzzle[] }) {
  const { nombreTema } = useTemas();
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const ratingMedio = puzzles.length ? Math.round(puzzles.reduce((suma, p) => suma + p.rating, 0) / puzzles.length) : 0;
  const nivel = DIFICULTADES[puzzles.length ? dificultadDeRating(ratingMedio) : coleccion.dificultad];
  const resueltos = resueltosEn(coleccion.id);
  const { hechos, porcentaje } = progresoColeccion({
    ...coleccion,
    numPuzzles: puzzles.length,
  });
  const siguiente = puzzles.findIndex((p) => !resueltos.includes(p.id)) + 1 || 1;

  return (
    <>
      <nav aria-label="Ruta" className={styles.migas}>
        <Link to="/explorar">Explorar</Link>
        <Icon name="chevron" size={18} />
        <span aria-current="page">{coleccion.nombre}</span>
      </nav>

      <section className={styles.cabecera}>
        <div className={styles.portada}>{coleccion.fenPortada ? <MiniTablero fen={coleccion.fenPortada} /> : <Icon name="grid" size={56} />}</div>
        <div className={styles.info}>
          <div className={styles.insignias}>
            <Badge tono={nivel.tono}>{nivel.nombre}</Badge>
            {coleccion.tema && <Badge>{nombreTema(coleccion.tema)}</Badge>}
            {coleccion.local && <Badge tono="dorado">Solo en este navegador</Badge>}
            {!coleccion.local && !coleccion.publica && (
              <Badge tono="dorado">
                <Icon name="star" size={14} /> Privada
              </Badge>
            )}
          </div>
          <h1 className={styles.titulo}>{coleccion.nombre}</h1>
          {coleccion.descripcion && <p className={styles.descripcion}>{coleccion.descripcion}</p>}
          <p className={styles.meta}>
            {puzzles.length} puzzles. Rating medio {ratingMedio || 'sin datos'}.
            {coleccion.oficial ? ' Colección oficial de Escaque.' : coleccion.autorNombre ? ` Creada por ${coleccion.autorNombre}.` : ''}
          </p>
          {puzzles.length > 0 && (
            <div className={styles.progreso}>
              <BarraProgreso valor={porcentaje} etiqueta="Puzzles resueltos" />
              <span>
                {hechos} de {puzzles.length} resueltos
              </span>
            </div>
          )}
          <div className={styles.botones}>
            {puzzles.length > 0 && (
              <ButtonLink to={`/puzzle/${coleccion.id}/${siguiente}`} icon="play" className={styles.empezar}>
                {hechos > 0 && hechos < puzzles.length ? `Continuar en el puzzle ${siguiente}` : 'Empezar'}
              </ButtonLink>
            )}
          </div>
        </div>
      </section>

      <div className={styles.cabeceraPuzzles}>
        <h2 className={styles.subtitulo}>
          Puzzles <span className={styles.cuenta}>{puzzles.length}</span>
        </h2>
      </div>
      {puzzles.length === 0 ? (
        <StateMessage icono="grid" titulo="Esta colección todavía no tiene puzzles">
          Vuelve más tarde.
        </StateMessage>
      ) : (
        <>
          <ol className={styles.lista}>
            {puzzles.slice(0, visibles).map((puzzle, indice) => {
              const numero = indice + 1;
              const temas = puzzle.temas.map((t) => t.nombre).join(', ');
              return (
                <li key={puzzle.id} className={styles.fila}>
                  <span className={styles.numero}>{String(numero).padStart(2, '0')}</span>
                  <MiniTablero fen={puzzle.fen} ancho={64} />
                  <div className={styles.filaTexto}>
                    <Link to={`/puzzle/${coleccion.id}/${numero}`} className={styles.enlace}>
                      Puzzle {numero}
                    </Link>
                    <span>
                      {temas && `${temas}. `}
                      {textoTurno(turnoDe(puzzle.fen))}
                    </span>
                  </div>
                  {resueltos.includes(puzzle.id) ? (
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
          {visibles < puzzles.length && (
            <div className={styles.verMas}>
              <button type="button" className={styles.verRestantes} onClick={() => setVisibles((n) => n + POR_PAGINA)}>
                {puzzles.length - visibles > POR_PAGINA ? `Ver ${POR_PAGINA} más` : `Ver los ${puzzles.length - visibles} restantes`}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
