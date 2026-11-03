import { sesionGuardada } from './sesionGuardada';

const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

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

const oyentesSesionCaducada = new Set<() => void>();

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

  let respuesta: Response;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi('No podemos conectar con el servidor de Escaque. Comprueba tu conexión o inténtalo en un momento.', 0);
  }

  if (respuesta.status === 204) return undefined as T;

  const datos: unknown = await respuesta.json().catch(() => null);
  if (respuesta.ok) return datos as T;

  if (respuesta.status === 401 && token) oyentesSesionCaducada.forEach((avisar) => avisar());
  const problema = (datos ?? {}) as Problema;
  throw new ErrorApi(problema.detail ?? MENSAJES_POR_ESTADO[respuesta.status] ?? 'Algo ha fallado. Inténtalo de nuevo.', respuesta.status, problema.errores);
}
