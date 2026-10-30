import { useSearchParams } from 'react-router-dom';
import { ColeccionCard } from '@/components/coleccion/ColeccionCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FilterChip } from '@/components/ui/FilterChip';
import { Icon } from '@/components/ui/Icon';
import { StateMessage } from '@/components/ui/StateMessage';
import { COLECCIONES, TEMAS } from '@/data/colecciones';
import { DIFICULTADES } from '@/data/dificultades';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { Dificultad } from '@/types';
import { filtrarColecciones } from './filtrarColecciones';
import rejilla from '@/components/coleccion/RejillaColecciones.module.css';
import styles from './Explorar.module.css';

export function Explorar() {
  useDocumentTitle('Explorar colecciones');
  const [params, setParams] = useSearchParams();
  const texto = params.get('texto') ?? '';
  const tema = params.get('tema') ?? '';
  const dificultad = params.get('dificultad') ?? '';

  const resultado = filtrarColecciones(COLECCIONES, { texto, tema, dificultad });
  const hayFiltros = Boolean(texto || tema || dificultad);

  function cambiarFiltro(clave: string, valor: string) {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(clave, valor);
    else nuevos.delete(clave);
    setParams(nuevos, { replace: true });
  }

  const quitarFiltros = () => setParams({}, { replace: true });

  return (
    <>
      <PageHeader titulo="Explorar colecciones" subtitulo="Busca por nombre o filtra por tema y dificultad para elegir qué entrenar." />

      <div className={styles.buscador} role="search">
        <Icon name="search" className={styles.iconoBuscar} />
        <label htmlFor="buscar" className="visually-hidden">
          Buscar colecciones
        </label>
        <input
          id="buscar"
          type="search"
          className={styles.entrada}
          placeholder="Busca por nombre o descripción, por ejemplo: mate"
          value={texto}
          maxLength={60}
          onChange={(evento) => cambiarFiltro('texto', evento.target.value)}
        />
        {texto && (
          <button type="button" className={styles.limpiar} onClick={() => cambiarFiltro('texto', '')} aria-label="Borrar búsqueda">
            <Icon name="close" />
          </button>
        )}
      </div>

      <div className={styles.distribucion}>
        <aside className={styles.panel} aria-label="Filtros">
          <h2 className={styles.panelTitulo}>
            <Icon name="grid" size={18} /> Filtros
          </h2>
          <fieldset className={styles.filtros}>
            <legend className={styles.leyenda}>Tema</legend>
            <div className={styles.chips}>
              <FilterChip texto="Todos" activo={!tema} onClick={() => cambiarFiltro('tema', '')} />
              {TEMAS.map((t) => (
                <FilterChip
                  key={t.codigo}
                  texto={t.nombre}
                  activo={tema === t.codigo}
                  onClick={() => cambiarFiltro('tema', tema === t.codigo ? '' : t.codigo)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.filtros}>
            <legend className={styles.leyenda}>Dificultad</legend>
            <div className={styles.chips}>
              <FilterChip texto="Todas" activo={!dificultad} onClick={() => cambiarFiltro('dificultad', '')} />
              {(Object.keys(DIFICULTADES) as Dificultad[]).map((clave) => (
                <FilterChip
                  key={clave}
                  texto={DIFICULTADES[clave].nombre}
                  activo={dificultad === clave}
                  onClick={() => cambiarFiltro('dificultad', dificultad === clave ? '' : clave)}
                />
              ))}
            </div>
          </fieldset>

          {hayFiltros && (
            <Button variant="fantasma" pequeno icon="refresh" onClick={quitarFiltros}>
              Limpiar filtros
            </Button>
          )}
        </aside>

        <section aria-labelledby="titulo-resultados">
          <h2 id="titulo-resultados" className="visually-hidden">
            Resultados
          </h2>
          <div className={styles.resumen} aria-live="polite">
            <span>
              {resultado.length} {resultado.length === 1 ? 'colección' : 'colecciones'}
              {hayFiltros && ' con estos filtros'}
            </span>
          </div>

          {resultado.length === 0 ? (
            <StateMessage
              icono="search"
              titulo="No hay colecciones con estos filtros"
              accion={
                <Button variant="secundario" onClick={quitarFiltros}>
                  Quitar filtros
                </Button>
              }
            >
              Prueba con otra palabra o cambia el tema o la dificultad.
            </StateMessage>
          ) : (
            <ul className={rejilla.rejilla}>
              {resultado.map((coleccion) => (
                <li key={coleccion.id}>
                  <ColeccionCard coleccion={coleccion} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
