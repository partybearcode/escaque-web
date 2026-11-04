import { useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextField } from '@/components/ui/TextField';
import { leerPgn, type PuzzlePgn, type ResultadoPgn } from '@/utils/pgn';
import styles from './ImportarPgn.module.css';

const TAMANO_MAXIMO = 20 * 1024 * 1024;

export interface DatosImportacion {
  nombre: string;
  fuente: string;
  puzzles: PuzzlePgn[];
}

export interface Guardado {
  mensaje: string;
  enlace: string;
}

interface ImportarPgnProps {
  textoBoton(puzzles: number): string;
  ayudaDestino: string;
  aviso: ReactNode;
  guardar(datos: DatosImportacion, alAvanzar: (porcentaje: number) => void): Promise<Guardado>;
  alCancelar(): void;
}

type Fase = 'vacio' | 'leyendo' | 'leido' | 'guardando' | 'guardado';

function errorDeFichero(fichero: File): string | null {
  if (!fichero.name.toLowerCase().endsWith('.pgn')) return 'El fichero tiene que terminar en .pgn';
  if (fichero.size > TAMANO_MAXIMO) return 'El fichero no puede pasar de 20 MB';
  return null;
}

function tamano(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

const numero = (n: number) => n.toLocaleString('es-ES');

export function ImportarPgn({ textoBoton, ayudaDestino, aviso, guardar, alCancelar }: ImportarPgnProps) {
  const entrada = useRef<HTMLInputElement>(null);
  const [fichero, setFichero] = useState<File | null>(null);
  const [nombre, setNombre] = useState('');
  const [fase, setFase] = useState<Fase>('vacio');
  const [progreso, setProgreso] = useState(0);
  const [lectura, setLectura] = useState<ResultadoPgn | null>(null);
  const [encima, setEncima] = useState(false);
  const [intento, setIntento] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardado, setGuardado] = useState<Guardado | null>(null);
  const limpio = nombre.trim();
  const errorNombre = intento && limpio.length < 3 ? 'Escribe un nombre de al menos 3 caracteres' : undefined;
  const puzzles = lectura?.puzzles.length ?? 0;
  const ocupado = fase === 'leyendo' || fase === 'guardando';

  async function analizar(elegido: File) {
    const fallo = errorDeFichero(elegido);
    setGuardado(null);
    setLectura(null);
    setFichero(elegido);
    setError(fallo);
    if (fallo) {
      setFase('vacio');
      return;
    }
    if (!limpio) setNombre(elegido.name.replace(/\.pgn$/i, '').slice(0, 60));
    setFase('leyendo');
    setProgreso(0);
    try {
      const resultado = await leerPgn(await elegido.text(), (hechas, total) => setProgreso(Math.round((hechas / total) * 100)));
      setLectura(resultado);
      setFase('leido');
      if (resultado.puzzles.length === 0) setError('No hay ningún puzzle: cada partida necesita la etiqueta FEN con la posición y al menos una jugada.');
    } catch {
      setFase('vacio');
      setError('No se ha podido leer el fichero.');
    }
  }

  function soltar(evento: DragEvent) {
    evento.preventDefault();
    setEncima(false);
    const elegido = evento.dataTransfer.files[0];
    if (elegido && !ocupado) analizar(elegido);
  }

  async function publicar(evento: FormEvent) {
    evento.preventDefault();
    setIntento(true);
    if (!lectura || !fichero || puzzles === 0 || limpio.length < 3) return;
    setFase('guardando');
    setProgreso(0);
    setError(null);
    try {
      setGuardado(await guardar({ nombre: limpio, fuente: fichero.name.slice(0, 100), puzzles: lectura.puzzles }, setProgreso));
      setFase('guardado');
    } catch (e) {
      setFase('leido');
      setError(e instanceof Error ? e.message : 'No se ha podido guardar.');
    }
  }

  function reiniciar() {
    if (fase === 'vacio' && !fichero) {
      alCancelar();
      return;
    }
    setFichero(null);
    setLectura(null);
    setNombre('');
    setFase('vacio');
    setError(null);
    setGuardado(null);
    setIntento(false);
    if (entrada.current) entrada.current.value = '';
  }

  return (
    <div className={styles.distribucion}>
      <form className={styles.formulario} onSubmit={publicar} noValidate>
        <label
          className={[styles.zona, encima && styles.encima, ocupado && styles.bloqueada].filter(Boolean).join(' ')}
          onDragOver={(e) => {
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={soltar}
        >
          <Icon name="subir" size={36} className={styles.iconoSubir} />
          <strong>Arrastra aquí un archivo .pgn o pulsa para elegirlo</strong>
          <span>Máximo 20 MB - codificación UTF-8</span>
          <input
            ref={entrada}
            type="file"
            accept=".pgn"
            className="visually-hidden"
            disabled={ocupado}
            onChange={(e) => e.target.files?.[0] && analizar(e.target.files[0])}
          />
        </label>

        {fichero && (
          <div className={styles.fichero}>
            <Icon name="colecciones" size={22} className={styles.iconoFichero} />
            <div className={styles.datosFichero}>
              <span className={styles.nombreFichero}>
                {fichero.name} - {tamano(fichero.size)}
              </span>
              {fase !== 'vacio' && <BarraProgreso valor={fase === 'leyendo' || fase === 'guardando' ? progreso : 100} etiqueta="Progreso del fichero" />}
            </div>
            {fase !== 'vacio' && (
              <span className={styles.porcentaje} role="status">
                {fase === 'guardando' ? `Guardando ${progreso} %` : `${fase === 'leyendo' ? progreso : 100} %`}
              </span>
            )}
          </div>
        )}

        {error && (
          <Alert tipo="error" titulo="No se puede importar">
            {error}
          </Alert>
        )}
        {guardado && (
          <Alert tipo="exito" titulo="Importación terminada" accion={<Link to={guardado.enlace}>Ver la colección</Link>}>
            {guardado.mensaje}
          </Alert>
        )}

        <TextField
          label="Colección destino"
          name="nombre"
          icono="colecciones"
          required
          maxLength={60}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          error={errorNombre}
          correcto={limpio.length >= 3 && !errorNombre}
          ayuda={ayudaDestino}
          disabled={ocupado}
        />

        <div className={styles.botones}>
          <Button variant="secundario" onClick={reiniciar} disabled={fase === 'guardando'}>
            {fase === 'guardado' ? 'Importar otro' : 'Cancelar'}
          </Button>
          <Button type="submit" icon="check" cargando={fase === 'guardando'} disabled={fase !== 'leido' || puzzles === 0}>
            {textoBoton(puzzles)}
          </Button>
        </div>
      </form>

      <aside className={styles.resultado} aria-labelledby="titulo-analisis">
        <h2 id="titulo-analisis">Resultado del análisis</h2>
        <dl className={styles.cifras}>
          <div>
            <dt>Partidas leídas</dt>
            <dd>{lectura ? numero(lectura.partidas) : '-'}</dd>
          </div>
          <div>
            <dt>Puzzles únicos</dt>
            <dd className={styles.unicos}>{lectura ? numero(puzzles) : '-'}</dd>
          </div>
          <div>
            <dt>Duplicados descartados</dt>
            <dd>{lectura ? numero(lectura.partidas - puzzles - lectura.descartadas.length) : '-'}</dd>
          </div>
          <div>
            <dt>Errores</dt>
            <dd>{lectura ? numero(lectura.descartadas.length) : '-'}</dd>
          </div>
        </dl>
        {lectura && lectura.descartadas.length > 0 && (
          <details className={styles.motivos}>
            <summary>Ver por qué se han descartado</summary>
            <ul>
              {lectura.descartadas.slice(0, 20).map((motivo) => (
                <li key={motivo}>{motivo}</li>
              ))}
              {lectura.descartadas.length > 20 && <li>Y {lectura.descartadas.length - 20} más.</li>}
            </ul>
          </details>
        )}
        {aviso}
      </aside>
    </div>
  );
}
