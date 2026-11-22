import { sesionGuardada } from './sesionGuardada';

const URL_API =
  import.meta.env.VITE_API_URL ||
  (window.location.protocol === 'https:' ? `${window.location.origin}/api` : `${window.location.protocol}//${window.location.hostname}:8080/api`);
const ESPERA_MAXIMA_MS = 10000;

const MENSAJES_POR_ESTADO: Record<number, string> = {
  400: 'Hay datos que no son válidos. Revisa los campos marcados.',
  401: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No hemos encontrado lo que buscabas.',
  409: 'Esos datos ya están en uso.',
};

export class ErrorApi extends Error {
  readonly estado: number;
  readonly errores: Record<string, string>;

  constructor(mensaje: string, estado: number, errores: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.errores = errores;
  }

  get sinServidor(): boolean {
    return this.estado === 0 || this.estado >= 500;
  }
}

export type EstadoServidor = 'disponible' | 'caido';

let estadoServidor: EstadoServidor = 'disponible';
const oyentesServidor = new Set<() => void>();
const oyentesSesionCaducada = new Set<() => void>();

function cambiarEstadoServidor(nuevo: EstadoServidor) {
  if (nuevo === estadoServidor) return;
  estadoServidor = nuevo;
  oyentesServidor.forEach((avisar) => avisar());
}

export const servidor = {
  estado: () => estadoServidor,
  suscribirse(avisar: () => void) {
    oyentesServidor.add(avisar);
    return () => {
      oyentesServidor.delete(avisar);
    };
  },
};

export function alCaducarSesion(avisar: () => void) {
  oyentesSesionCaducada.add(avisar);
  return () => {
    oyentesSesionCaducada.delete(avisar);
  };
}

interface OpcionesPeticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  cuerpo?: unknown;
}

interface Problema {
  detail?: string;
  errores?: Record<string, string>;
}

export async function peticion<T>(ruta: string, { metodo = 'GET', cuerpo }: OpcionesPeticion = {}): Promise<T> {
  const token = sesionGuardada.token();
  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  const sinConexion = new ErrorApi('Te has quedado sin conexión. Cuando vuelva, inténtalo de nuevo.', 0);
  if (!navigator.onLine && metodo !== 'GET') throw sinConexion;

  let respuesta: Response;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });
  } catch {
    if (!navigator.onLine) throw sinConexion;
    cambiarEstadoServidor('caido');
    throw new ErrorApi('No podemos conectar con el servidor de Escaque. Comprueba tu conexión o inténtalo en un momento.', 0);
  }

  cambiarEstadoServidor([502, 503, 504].includes(respuesta.status) ? 'caido' : 'disponible');
  if (respuesta.status === 204) return undefined as T;

  const datos: unknown = await respuesta.json().catch(() => null);
  if (respuesta.ok) return datos as T;

  if (respuesta.status === 401 && token) oyentesSesionCaducada.forEach((avisar) => avisar());
  const problema = (datos ?? {}) as Problema;
  const mensaje = respuesta.status >= 500 ? 'El servidor ha tenido un problema. Inténtalo de nuevo en un momento.' : problema.detail;
  throw new ErrorApi(mensaje ?? MENSAJES_POR_ESTADO[respuesta.status] ?? 'Algo ha fallado. Inténtalo de nuevo.', respuesta.status, problema.errores);
}

export async function comprobarServidor(): Promise<boolean> {
  try {
    await peticion<unknown>('/temas');
    return true;
  } catch {
    return false;
  }
}
