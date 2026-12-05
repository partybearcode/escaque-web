import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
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

const FUENTES_PRINCIPALES = /^assets\/(figtree-latin-(400|600|700)|bricolage-grotesque-latin-700|jetbrains-mono-latin-500)-normal-.*\.woff2$/;

function precargarFuentes(): Plugin {
  return {
    name: 'precargar-fuentes',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        return Object.keys(bundle ?? {})
          .filter((archivo) => FUENTES_PRINCIPALES.test(archivo))
          .map((archivo) => ({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${archivo}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head' as const,
          }));
      },
    },
  };
}

const PAGINAS_POR_RUTA: Record<string, string> = {
  '/': 'bienvenida/Bienvenida',
  '/inicio': 'inicio/Inicio',
  '/explorar': 'explorar/Explorar',
  '/jugar': 'jugar/Jugar',
  '/ayuda': 'ayuda/Ayuda',
  '/ajustes': 'ajustes/Ajustes',
  '/login': 'login/Login',
  '/registro': 'registro/Registro',
  '/perfil': 'perfil/Perfil',
  '/mis-colecciones': 'mis-colecciones/MisColecciones',
  '/coleccion/': 'coleccion/ColeccionDetalle',
  '/puzzle/': 'puzzle/PuzzlePagina',
};

function cargaInicialRapida(): Plugin {
  return {
    name: 'carga-inicial-rapida',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        const trozos = Object.values(bundle).filter((salida) => salida.type === 'chunk');
        const archivosDe = (nombre: string, vistos = new Set<string>()): string[] => {
          const trozo = trozos.find((t) => t.fileName === nombre);
          if (!trozo || vistos.has(nombre)) return [];
          vistos.add(nombre);
          return [nombre, ...(trozo.viteMetadata?.importedCss ?? []), ...trozo.imports.flatMap((importado) => archivosDe(importado, vistos))];
        };
        const entrada = trozos.find((t) => t.isEntry);
        const yaCargados = new Set(entrada ? archivosDe(entrada.fileName) : []);
        const rutas: Record<string, string[]> = {};
        for (const [ruta, pagina] of Object.entries(PAGINAS_POR_RUTA)) {
          const trozo = trozos.find((t) => t.facadeModuleId?.endsWith(`/src/pages/${pagina}.tsx`));
          if (trozo) rutas[ruta] = archivosDe(trozo.fileName).filter((archivo) => !yaCargados.has(archivo));
        }
        const script = `(function(){var r=${JSON.stringify(rutas)},p=location.pathname,l=r[p]||r[Object.keys(r).find(function(k){return k.endsWith('/')&&k!=='/'&&p.startsWith(k)})];(l||[]).forEach(function(a){var e=document.createElement('link');if(a.endsWith('.css')){e.rel='preload';e.as='style';e.crossOrigin=''}else e.rel='modulepreload';e.href='/'+a;document.head.appendChild(e)})})();`;
        let resultado = html.replace('</head>', `<script>${script}</script></head>`);
        for (const salida of Object.values(bundle)) {
          if (salida.type !== 'asset' || !salida.fileName.endsWith('.css') || !yaCargados.has(salida.fileName)) continue;
          const enlace = new RegExp(`<link rel="stylesheet"[^>]*href="/${salida.fileName}"[^>]*>`);
          resultado = resultado.replace(enlace, `<style>${String(salida.source)}</style>`);
        }
        return resultado;
      },
    },
  };
}

const NO_PRECARGAR = /^(motores\/|capturas\/|manual\/|assets\/(ort|maia)|.*\.(wasm|onnx|woff)$)/;
const CARPETA_PUBLICA = fileURLToPath(new URL('./public', import.meta.url));

function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_opciones, bundle) {
      const archivos = Object.keys(bundle).filter((archivo) => !NO_PRECARGAR.test(archivo) && archivo !== 'sw.js');
      const publicos = readdirSync(CARPETA_PUBLICA, { recursive: true, withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .map((entrada) => relative(CARPETA_PUBLICA, join(entrada.parentPath, entrada.name)).split(sep).join('/'))
        .filter((archivo) => !NO_PRECARGAR.test(archivo))
        .map((archivo) => `/${archivo}`);
      const precarga = ['/', '/index.html', ...publicos, ...archivos.filter((archivo) => archivo !== 'index.html').map((archivo) => `/${archivo}`)];
      const version = createHash('sha256').update(precarga.join()).digest('hex').slice(0, 10);
      const plantilla = readFileSync(fileURLToPath(new URL('./pwa/sw.js', import.meta.url)), 'utf8');
      const codigo = `const VERSION = '${version}';\nconst PRECARGA = ${JSON.stringify(precarga)};\n\n${plantilla}`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: codigo });
    },
  };
}

const PUERTO_HTTPS = 4443;
const PUERTO_HTTP = 4173;
const CLAVE = fileURLToPath(new URL('./certificados/clave.pem', import.meta.url));
const CERTIFICADO = fileURLToPath(new URL('./certificados/certificado.pem', import.meta.url));
const CERTIFICADO_PROPIO = existsSync(CLAVE) && existsSync(CERTIFICADO);

function redireccionHttps(): Plugin {
  return {
    name: 'redireccion-https',
    configurePreviewServer() {
      createServer((peticion, respuesta) => {
        const servidor = (peticion.headers.host ?? 'localhost').split(':')[0];
        respuesta.writeHead(301, { Location: `https://${servidor}:${PUERTO_HTTPS}${peticion.url ?? '/'}` });
        respuesta.end();
      }).listen(PUERTO_HTTP);
    },
  };
}

const FUERA_DEL_COMUN =
  /\/src\/(pages|components\/(juego|pgn)|components\/board\/(?!MiniTablero|temasTablero|juegosPiezas)|services\/(motores|chessnut)|hooks\/(usePartida|usePuzzle|useTableroFisico)|utils\/(ajedrez|pgn|material|chessnutPosicion|ajedrezLector)|data\/rivales)/;

function trozoDe(id: string): string | undefined {
  if (id.includes('/src/') && !FUERA_DEL_COMUN.test(id)) return 'comun';
  return undefined;
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    motoresAjedrez(),
    precargarFuentes(),
    cargaInicialRapida(),
    serviceWorker(),
    ...(mode === 'https' ? [...(CERTIFICADO_PROPIO ? [] : [basicSsl()]), redireccionHttps()] : []),
  ],
  preview:
    mode === 'https'
      ? {
          host: true,
          port: PUERTO_HTTPS,
          strictPort: true,
          https: CERTIFICADO_PROPIO ? { key: readFileSync(CLAVE), cert: readFileSync(CERTIFICADO) } : undefined,
          proxy: {
            '/api': {
              target: 'http://localhost:8080',
              changeOrigin: true,
              configure: (proxy) => proxy.on('proxyReq', (peticion) => peticion.removeHeader('origin')),
            },
          },
        }
      : undefined,
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      { find: /^onnxruntime-web$/, replacement: fileURLToPath(new URL('./node_modules/onnxruntime-web/dist/ort.wasm.min.mjs', import.meta.url)) },
    ],
  },
  worker: { format: 'es' },
  build: { rolldownOptions: { output: { manualChunks: trozoDe }, checks: { bundlerTimings: false } } },
  test: {
    environment: 'jsdom',
    pool: 'vmThreads',
    setupFiles: ['./src/test/setup.ts'],
  },
}));
