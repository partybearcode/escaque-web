import { Maia3 } from 'maia3-js/web';

interface Peticion {
  id: number;
  fen: string;
  elo: number;
  eloRival: number;
  posicionesPrevias: string[];
}

let maia: Maia3 | null = null;

async function cargar() {
  if (maia) return maia;
  maia = new Maia3({
    variant: '5m',
    url: '/motores/maia3_5m.onnx',
    wasmPaths: '/motores/',
    temperature: 0.7,
    topP: 0.95,
    onProgress: (cargado, total) => postMessage({ tipo: 'progreso', cargado, total }),
  });
  await maia.load();
  postMessage({ tipo: 'listo' });
  return maia;
}

self.onmessage = async (evento: MessageEvent<Peticion | 'cargar'>) => {
  try {
    if (evento.data === 'cargar') {
      await cargar();
      return;
    }
    const { id, fen, elo, eloRival, posicionesPrevias } = evento.data;
    const modelo = await cargar();
    const resultado = await modelo.predict({
      fen,
      selfElo: elo,
      oppoElo: eloRival,
      priorFens: posicionesPrevias.slice(-8),
    });
    postMessage({ tipo: 'jugada', id, uci: resultado.bestMove, ganar: resultado.winProbability });
  } catch (error) {
    postMessage({ tipo: 'error', mensaje: error instanceof Error ? error.message : String(error) });
  }
};
