import type { Square } from 'chess.js';
import { leerTablero, ordenLuces, type Tablero } from '@/utils/chessnutPosicion';

const SERVICIO_POSICION = '1b7e8261-2877-41c3-b46e-cf057c562023';
const POSICION = '1b7e8262-2877-41c3-b46e-cf057c562023';
const SERVICIO_ORDENES = '1b7e8271-2877-41c3-b46e-cf057c562023';
const ORDENES = '1b7e8272-2877-41c3-b46e-cf057c562023';
const RESPUESTAS = '1b7e8273-2877-41c3-b46e-cf057c562023';

const ACTIVAR_ENVIO = new Uint8Array([0x21, 0x01, 0x00]);
const PEDIR_BATERIA = new Uint8Array([0x29, 0x01, 0x00]);

export type EstadoChessnut = 'sinSoporte' | 'desconectado' | 'conectando' | 'conectado';

export interface DatosChessnut {
  estado: EstadoChessnut;
  nombre: string | null;
  bateria: number | null;
  cargando: boolean;
  tablero: Tablero | null;
  error: string | null;
}

const hayBluetooth = typeof navigator !== 'undefined' && 'bluetooth' in navigator;

let datos: DatosChessnut = { estado: hayBluetooth ? 'desconectado' : 'sinSoporte', nombre: null, bateria: null, cargando: false, tablero: null, error: null };
let dispositivo: BluetoothDevice | null = null;
let ordenes: BluetoothRemoteGATTCharacteristic | null = null;
const oyentes = new Set<() => void>();

function cambiar(cambios: Partial<DatosChessnut>) {
  datos = { ...datos, ...cambios };
  oyentes.forEach((avisar) => avisar());
}

function alRecibirPosicion(evento: Event) {
  const valor = (evento.target as BluetoothRemoteGATTCharacteristic).value;
  if (!valor) return;
  const tablero = leerTablero(valor);
  if (tablero && tablero.join() !== datos.tablero?.join()) cambiar({ tablero });
}

function alRecibirRespuesta(evento: Event) {
  const valor = (evento.target as BluetoothRemoteGATTCharacteristic).value;
  if (!valor || valor.getUint8(0) !== 0x2a || valor.byteLength < 4) return;
  cambiar({ bateria: valor.getUint8(2), cargando: valor.getUint8(3) === 1 });
}

function alDesconectar() {
  ordenes = null;
  cambiar({ estado: 'desconectado', tablero: null, bateria: null });
}

export const chessnut = {
  datos: () => datos,
  suscribirse(avisar: () => void) {
    oyentes.add(avisar);
    return () => oyentes.delete(avisar);
  },

  async conectar() {
    if (!hayBluetooth) return;
    cambiar({ estado: 'conectando', error: null });
    try {
      dispositivo = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'Chessnut' }],
        optionalServices: [SERVICIO_POSICION, SERVICIO_ORDENES],
      });
      dispositivo.addEventListener('gattserverdisconnected', alDesconectar);
      const servidor = await dispositivo.gatt!.connect();
      const posicion = await (await servidor.getPrimaryService(SERVICIO_POSICION)).getCharacteristic(POSICION);
      const servicioOrdenes = await servidor.getPrimaryService(SERVICIO_ORDENES);
      ordenes = await servicioOrdenes.getCharacteristic(ORDENES);
      const respuestas = await servicioOrdenes.getCharacteristic(RESPUESTAS);
      posicion.addEventListener('characteristicvaluechanged', alRecibirPosicion);
      respuestas.addEventListener('characteristicvaluechanged', alRecibirRespuesta);
      await posicion.startNotifications();
      await respuestas.startNotifications();
      await ordenes.writeValue(ACTIVAR_ENVIO);
      await ordenes.writeValue(PEDIR_BATERIA);
      cambiar({ estado: 'conectado', nombre: dispositivo.name ?? 'Chessnut' });
    } catch (error) {
      const cancelado = error instanceof DOMException && error.name === 'NotFoundError';
      dispositivo?.gatt?.disconnect();
      cambiar({ estado: 'desconectado', error: cancelado ? null : 'No se ha podido conectar. Enciende el tablero, acércalo y vuelve a intentarlo.' });
    }
  },

  desconectar() {
    dispositivo?.gatt?.disconnect();
    alDesconectar();
  },

  async encender(casillas: Square[]) {
    if (!ordenes) return;
    try {
      await ordenes.writeValue(ordenLuces(casillas));
    } catch {
      cambiar({ error: 'El tablero no ha respondido a las luces.' });
    }
  },
};
