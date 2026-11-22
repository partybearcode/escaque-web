export interface JugadaMaia {
  uci: string;
  ganar: number;
}

type Mensaje =
  | { tipo: 'progreso'; cargado: number; total: number }
  | { tipo: 'listo' }
  | { tipo: 'jugada'; id: number; uci: string; ganar: number }
  | { tipo: 'error'; mensaje: string };

const ESPERA_JUGADA_MS = 20000;

export class MotorMaia {
  private trabajador: Worker | null = null;
  private pendientes = new Map<number, { resolver(jugada: JugadaMaia): void; rechazar(error: Error): void }>();
  private siguienteId = 0;
  private cargado: Promise<void> | null = null;
  private alProgreso: ((parte: number) => void) | null = null;
  private alError: ((mensaje: string) => void) | null = null;

  cargar(alProgreso?: (parte: number) => void): Promise<void> {
    this.alProgreso = alProgreso ?? null;
    if (this.cargado) return this.cargado;
    this.trabajador = new Worker(new URL('./maia.worker.ts', import.meta.url), { type: 'module' });
    this.cargado = new Promise((resolver, rechazar) => {
      this.alError = (mensaje) => rechazar(new Error(mensaje));
      this.trabajador!.onmessage = (evento: MessageEvent<Mensaje>) => {
        const datos = evento.data;
        if (datos.tipo === 'progreso' && datos.total > 0) this.alProgreso?.(datos.cargado / datos.total);
        if (datos.tipo === 'listo') resolver();
        if (datos.tipo === 'error') {
          this.alError?.(datos.mensaje);
          this.pendientes.forEach((pendiente) => pendiente.rechazar(new Error('El bot no ha podido jugar. Vuelve a intentarlo.')));
          this.pendientes.clear();
        }
        if (datos.tipo === 'jugada') {
          this.pendientes.get(datos.id)?.resolver({ uci: datos.uci, ganar: datos.ganar });
          this.pendientes.delete(datos.id);
        }
      };
      this.trabajador!.onerror = () => this.alError?.('No se ha podido cargar el bot.');
      this.trabajador!.postMessage('cargar');
    });
    this.cargado.catch(() => this.cerrar());
    return this.cargado;
  }

  async jugar(fen: string, elo: number, eloRival: number, posicionesPrevias: string[]): Promise<JugadaMaia> {
    await this.cargar(this.alProgreso ?? undefined);
    const id = this.siguienteId++;
    return new Promise((resolver, rechazar) => {
      const limite = window.setTimeout(() => {
        this.cerrar();
        rechazar(new Error('El bot no responde. Vuelve a intentarlo.'));
      }, ESPERA_JUGADA_MS);
      this.pendientes.set(id, {
        resolver: (jugada) => {
          window.clearTimeout(limite);
          resolver(jugada);
        },
        rechazar: (error) => {
          window.clearTimeout(limite);
          rechazar(error);
        },
      });
      this.trabajador!.postMessage({ id, fen, elo, eloRival, posicionesPrevias });
    });
  }

  cerrar() {
    this.trabajador?.terminate();
    this.trabajador = null;
    this.cargado = null;
    this.pendientes.clear();
  }
}
