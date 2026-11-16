import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const MOTORES: Record<string, string> = {
  'stockfish.js': 'stockfish/bin/stockfish-19-lite-single.js',
  'stockfish.wasm': 'stockfish/bin/stockfish-19-lite-single.wasm',
  'maia3_5m.onnx': 'maia3-js/models/maia3_5m.onnx',
  'ort-wasm-simd-threaded.mjs': 'onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm': 'onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
};

const TIPOS: Record<string, string> = { js: 'text/javascript', mjs: 'text/javascript', wasm: 'application/wasm', onnx: 'application/octet-stream' };

function leerMotor(nombre: string): Buffer {
  return readFileSync(fileURLToPath(new URL(`./node_modules/${MOTORES[nombre]}`, import.meta.url)));
}

function motoresAjedrez(): Plugin {
  return {
    name: 'motores-ajedrez',
    configureServer(servidor) {
      servidor.middlewares.use('/motores', (peticion, respuesta, siguiente) => {
        const nombre = (peticion.url ?? '').split('?')[0].slice(1);
        if (!MOTORES[nombre]) return siguiente();
        respuesta.setHeader('Content-Type', TIPOS[nombre.split('.').pop() ?? ''] ?? 'application/octet-stream');
        respuesta.end(leerMotor(nombre));
      });
    },
    generateBundle() {
      for (const nombre of Object.keys(MOTORES)) {
        this.emitFile({ type: 'asset', fileName: `motores/${nombre}`, source: leerMotor(nombre) });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), motoresAjedrez()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      { find: /^onnxruntime-web$/, replacement: 'onnxruntime-web/wasm' },
    ],
  },
  worker: { format: 'es' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
