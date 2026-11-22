export interface Analisis {
  mejor: string;
  puntos: number | null;
  mate: number | null;
}

interface OpcionesBusqueda {
  elo?: number;
  milisegundos?: number;
  profundidad?: number;
}

const ELO_MINIMO = 1320;
const ESPERA_ARRANQUE_MS = 20000;
const MARGEN_BUSQUEDA_MS = 8000;
const MOTOR_PARADO = 'El motor no responde. Vuelve a intentarlo.';

function conLimite<T>(promesa: Promise<T>, milisegundos: number, alVencer: () => void): Promise<T> {
  return new Promise((resolver, rechazar) => {
    const id = window.setTimeout(() => {
      alVencer();
      rechazar(new Error(MOTOR_PARADO));
    }, milisegundos);
    promesa.then(
      (valor) => {
        window.clearTimeout(id);
        resolver(valor);
      },
      (error: unknown) => {
        window.clearTimeout(id);
        rechazar(error instanceof Error ? error : new Error(MOTOR_PARADO));
      },
    );
  });
}
const ELO_MAXIMO = 3190;

export class MotorStockfish {
  private trabajador: Worker | null = null;
  private listo: Promise<void> | null = null;
  private oyentes = new Set<(linea: string) => void>();
  private cola: Promise<unknown> = Promise.resolve();

  arrancar(): Promise<void> {
    if (this.listo) return this.listo;
    this.trabajador = new Worker('/motores/stockfish.js');
    this.trabajador.onmessage = (evento: MessageEvent<string>) => this.oyentes.forEach((oyente) => oyente(String(evento.data)));
    const fallo = new Promise<never>((_, rechazar) => {
      this.trabajador!.onerror = () => rechazar(new Error(MOTOR_PARADO));
    });
    const arranque = this.esperar('uciok', 'uci').then(() => this.esperar('readyok', 'isready'));
    this.listo = conLimite(Promise.race([arranque, fallo]), ESPERA_ARRANQUE_MS, () => this.cerrar());
    this.listo.catch(() => this.cerrar());
    return this.listo;
  }

  buscar(fen: string, opciones: OpcionesBusqueda = {}): Promise<Analisis> {
    const tarea = this.cola.then(() => this.buscarAhora(fen, opciones));
    this.cola = tarea.catch(() => undefined);
    return tarea;
  }

  parar() {
    this.trabajador?.postMessage('stop');
  }

  cerrar() {
    this.trabajador?.terminate();
    this.trabajador = null;
    this.listo = null;
    this.oyentes.clear();
  }

  private async buscarAhora(fen: string, { elo, milisegundos = 800, profundidad }: OpcionesBusqueda): Promise<Analisis> {
    await this.arrancar();
    const limitar = elo !== undefined && elo < ELO_MAXIMO;
    this.enviar(`setoption name UCI_LimitStrength value ${limitar}`);
    if (limitar) this.enviar(`setoption name UCI_Elo value ${Math.max(ELO_MINIMO, Math.round(elo))}`);
    this.enviar('ucinewgame');
    this.enviar(`position fen ${fen}`);
    const analisis: Analisis = { mejor: '', puntos: null, mate: null };
    const fin = new Promise<Analisis>((resolver) => {
      const oyente = (linea: string) => {
        if (linea.startsWith('info') && linea.includes(' score ')) leerPuntuacion(linea, analisis);
        if (!linea.startsWith('bestmove')) return;
        this.oyentes.delete(oyente);
        analisis.mejor = linea.split(' ')[1] ?? '';
        resolver(analisis);
      };
      this.oyentes.add(oyente);
    });
    this.enviar(profundidad ? `go depth ${profundidad}` : `go movetime ${milisegundos}`);
    return conLimite(fin, milisegundos + MARGEN_BUSQUEDA_MS, () => this.cerrar());
  }

  private enviar(orden: string) {
    this.trabajador?.postMessage(orden);
  }

  private esperar(respuesta: string, orden: string): Promise<void> {
    return new Promise((resolver) => {
      const oyente = (linea: string) => {
        if (!linea.startsWith(respuesta)) return;
        this.oyentes.delete(oyente);
        resolver();
      };
      this.oyentes.add(oyente);
      this.enviar(orden);
    });
  }
}

function leerPuntuacion(linea: string, analisis: Analisis) {
  const partes = linea.split(' ');
  const indice = partes.indexOf('score');
  const tipo = partes[indice + 1];
  const valor = Number(partes[indice + 2]);
  analisis.puntos = tipo === 'cp' ? valor : null;
  analisis.mate = tipo === 'mate' ? valor : null;
}

export const ELO_STOCKFISH = { minimo: ELO_MINIMO, maximo: ELO_MAXIMO };
