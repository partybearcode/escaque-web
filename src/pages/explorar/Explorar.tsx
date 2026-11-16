import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiltrosActivos, type FiltroActivo } from '@/components/busqueda/FiltrosActivos';
import { ListaColecciones } from '@/components/coleccion/ListaColecciones';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FilterChip } from '@/components/ui/FilterChip';
import { Icon } from '@/components/ui/Icon';
import { Select } from '@/components/ui/Select';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES } from '@/data/dificultades';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePaginas } from '@/hooks/usePaginas';
import { useRetardo } from '@/hooks/useRetardo';
import { useTemas } from '@/hooks/useTemas';
import { buscarColecciones, type FiltrosColecciones } from '@/services/coleccionService';
import type { Dificultad } from '@/types';
import { MAX_BUSQUEDA, ORDENES, ordenDe, rangoValido, textoRango, validarBusqueda } from '@/utils/filtrosBusqueda';
import { RangoPuzzles } from './RangoPuzzles';
import styles from './Explorar.module.css';

export function Explorar() {
  useDocumentTitle('Explorar colecciones');
  const [params, setParams] = useSearchParams();
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const { temas } = useTemas();
  const texto = params.get('texto') ?? '';
  const tema = params.get('tema') ?? '';
  const dificultad = (params.get('dificultad') ?? '') as Dificultad | '';
  const rango = rangoValido(params.get('minPuzzles'), params.get('maxPuzzles'));
  const orden = ordenDe(params.get('orden'));
  const textoBuscado = useRetardo(texto);
  const errorBusqueda = validarBusqueda(texto);
  const errorBuscado = validarBusqueda(textoBuscado);
  const nombreTema = (codigo: string) => temas.find((t) => t.codigo === codigo)?.nombre ?? codigo;

  const activos: FiltroActivo[] = [];
  if (texto.trim() && !errorBusqueda) activos.push({ clave: 'texto', nombre: 'Búsqueda', valor: texto.trim() });
  if (tema) activos.push({ clave: 'tema', nombre: 'Tema', valor: nombreTema(tema) });
  if (dificultad && DIFICULTADES[dificultad]) activos.push({ clave: 'dificultad', nombre: 'Dificultad', valor: DIFICULTADES[dificultad].nombre });
  if (rango.min !== null || rango.max !== null) activos.push({ clave: 'puzzles', nombre: 'Puzzles', valor: textoRango(rango.min, rango.max) });
  const hayFiltros = activos.length > 0 || Boolean(texto);

  function cambiar(cambios: Record<string, string | null>) {
    const nuevos = new URLSearchParams(params);
    Object.entries(cambios).forEach(([clave, valor]) => (valor ? nuevos.set(clave, valor) : nuevos.delete(clave)));
    setParams(nuevos, { replace: true });
  }

  function elegir(clave: 'tema' | 'dificultad', valor: string, nombre: string, texto: string) {
    cambiar({ [clave]: valor });
    mostrar(valor ? `Filtro aplicado: ${nombre} ${texto}` : `Filtro de ${nombre.toLowerCase()} quitado`, valor ? 'exito' : 'info');
  }

  function aplicarRango(min: number | null, max: number | null) {
    cambiar({ minPuzzles: min === null ? null : String(min), maxPuzzles: max === null ? null : String(max) });
    if (min === null && max === null) mostrar('Filtro de número de puzzles quitado', 'info');
    else mostrar(`Filtro aplicado: ${textoRango(min, max).toLowerCase()}`);
  }

  function quitar(clave: string) {
    const filtro = activos.find((activo) => activo.clave === clave);
    cambiar(clave === 'puzzles' ? { minPuzzles: null, maxPuzzles: null } : { [clave]: null });
    if (filtro) mostrar(`Filtro quitado: ${filtro.nombre}. Los demás siguen activos.`, 'info');
  }

  function quitarFiltros() {
    setParams(orden === 'recomendadas' ? {} : { orden }, { replace: true });
    mostrar('Has quitado todos los filtros', 'info');
  }

  function ordenar(valor: string) {
    cambiar({ orden: valor === 'recomendadas' ? null : valor });
    mostrar(`Ordenadas por: ${ORDENES.find((o) => o.valor === valor)?.texto.toLowerCase()}`, 'info');
  }

  const filtros: FiltrosColecciones = { texto: textoBuscado, tema, dificultad, minPuzzles: rango.min, maxPuzzles: rango.max, orden };

  return (
    <>
      <PageHeader titulo="Explorar colecciones" subtitulo="Busca por nombre o filtra por tema y dificultad para elegir qué entrenar." />

      <div role="search">
        <div className={styles.buscador}>
          <Icon name="search" className={styles.iconoBuscar} />
          <label htmlFor="buscar" className="visually-hidden">
            Buscar colecciones por nombre
          </label>
          <input
            id="buscar"
            type="search"
            className={styles.entrada}
            placeholder="Busca por nombre, por ejemplo: unidad 3"
            value={texto}
            maxLength={MAX_BUSQUEDA}
            aria-invalid={Boolean(errorBusqueda)}
            aria-describedby="ayuda-buscar"
            onChange={(evento) => cambiar({ texto: evento.target.value })}
          />
          {texto && (
            <button type="button" className={styles.limpiar} onClick={() => cambiar({ texto: null })} aria-label="Borrar búsqueda">
              <Icon name="close" />
            </button>
          )}
        </div>
        <p id="ayuda-buscar" className={errorBusqueda ? styles.errorBuscar : styles.ayudaBuscar}>
          {errorBusqueda ? (
            <>
              <Icon name="alert" size={16} /> {errorBusqueda}
            </>
          ) : (
            `Busca desde 2 letras. Puedes usar letras, números y espacios.`
          )}
        </p>
      </div>

      <div className={styles.distribucion}>
        <aside className={styles.panel} aria-label="Filtros">
          <h2 className={styles.panelTitulo}>
            <Icon name="grid" size={18} /> Filtros
          </h2>
          <fieldset className={styles.filtros}>
            <legend className={styles.leyenda}>Tema</legend>
            <div className={styles.chips}>
              <FilterChip texto="Todos" activo={!tema} onClick={() => elegir('tema', '', 'Tema', '')} />
              {temas.map((t) => (
                <FilterChip
                  key={t.codigo}
                  texto={t.nombre}
                  activo={tema === t.codigo}
                  onClick={() => elegir('tema', tema === t.codigo ? '' : t.codigo, 'Tema', t.nombre)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.filtros}>
            <legend className={styles.leyenda}>Dificultad</legend>
            <div className={styles.chips}>
              <FilterChip texto="Todas" activo={!dificultad} onClick={() => elegir('dificultad', '', 'Dificultad', '')} />
              {(Object.keys(DIFICULTADES) as Dificultad[]).map((clave) => (
                <FilterChip
                  key={clave}
                  texto={DIFICULTADES[clave].nombre}
                  activo={dificultad === clave}
                  onClick={() => elegir('dificultad', dificultad === clave ? '' : clave, 'Dificultad', DIFICULTADES[clave].nombre)}
                />
              ))}
            </div>
          </fieldset>

          <RangoPuzzles key={`${rango.min}|${rango.max}`} min={rango.min} max={rango.max} alAplicar={aplicarRango} />

          {hayFiltros && (
            <Button variant="fantasma" pequeno icon="refresh" onClick={quitarFiltros} className={styles.limpiarFiltros}>
              Limpiar filtros
            </Button>
          )}
        </aside>

        <section aria-labelledby="titulo-resultados">
          <h2 id="titulo-resultados" className="visually-hidden">
            Resultados
          </h2>
          <FiltrosActivos filtros={activos} alQuitar={quitar} alQuitarTodos={quitarFiltros} />
          {!usuario && (
            <p className={styles.nota}>
              <Icon name="info" size={16} /> Estás viendo las colecciones públicas.{' '}
              <Link to="/login" state={{ desde: '/explorar' }}>
                Inicia sesión
              </Link>{' '}
              para guardar tu progreso en cada una.
            </p>
          )}
          {errorBuscado ? (
            <StateMessage
              icono="alert"
              titulo="Revisa la búsqueda"
              accion={
                <Button variant="secundario" onClick={() => cambiar({ texto: null })}>
                  Borrar búsqueda
                </Button>
              }
            >
              {errorBuscado}. Cuando la corrijas verás los resultados.
            </StateMessage>
          ) : (
            <Resultados
              key={`${textoBuscado.trim()}|${tema}|${dificultad}|${rango.min}|${rango.max}|${orden}`}
              filtros={filtros}
              hayFiltros={hayFiltros}
              orden={orden}
              alOrdenar={ordenar}
              quitarFiltros={quitarFiltros}
            />
          )}
        </section>
      </div>
    </>
  );
}

interface ResultadosProps {
  filtros: FiltrosColecciones;
  hayFiltros: boolean;
  orden: string;
  alOrdenar(valor: string): void;
  quitarFiltros(): void;
}

function Resultados({ filtros, hayFiltros, orden, alOrdenar, quitarFiltros }: ResultadosProps) {
  const [filtrosFijos] = useState(filtros);
  const cargarPagina = useCallback((pagina: number) => buscarColecciones(filtrosFijos, pagina), [filtrosFijos]);
  const paginas = usePaginas(cargarPagina);
  const buscando = paginas.cargando && paginas.pagina < 0;

  let resumen = `${paginas.total} ${paginas.total === 1 ? 'colección' : 'colecciones'}${hayFiltros ? ' con estos filtros' : ''}`;
  if (buscando) resumen = 'Buscando colecciones';
  else if (paginas.error && paginas.elementos.length === 0) resumen = 'No se ha podido buscar';

  return (
    <>
      <div className={styles.resumen}>
        <span role="status" aria-live="polite">
          {resumen}
        </span>
        <div className={styles.orden}>
          <Select label="Ordenar por" name="orden" value={orden} opciones={ORDENES} onChange={(evento) => alOrdenar(evento.target.value)} />
        </div>
      </div>
      <ListaColecciones
        paginas={paginas}
        vacio={
          <StateMessage
            icono="search"
            titulo="No hay colecciones con estos filtros"
            accion={
              hayFiltros && (
                <Button variant="secundario" onClick={quitarFiltros}>
                  Quitar filtros
                </Button>
              )
            }
          >
            Prueba con otra palabra, cambia el tema o la dificultad o amplía el número de puzzles.
          </StateMessage>
        }
      />
    </>
  );
}
