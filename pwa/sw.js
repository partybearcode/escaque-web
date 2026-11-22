const CACHE_APP = `escaque-app-${VERSION}`;
const CACHE_DATOS = 'escaque-datos';
const CACHE_MOTORES = 'escaque-motores';
const CACHES_PROPIAS = [CACHE_APP, CACHE_DATOS, CACHE_MOTORES];
const SIN_VARY = { ignoreVary: true };

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE_APP).then((cache) => cache.addAll(PRECARGA)));
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((clave) => !CACHES_PROPIAS.includes(clave)).map((clave) => caches.delete(clave))))
      .then(() => self.clients.claim()),
  );
});

function guardarEn(nombreCache, peticion, respuesta) {
  if (respuesta.ok) {
    const copia = respuesta.clone();
    caches.open(nombreCache).then((cache) => cache.put(peticion, copia));
  }
  return respuesta;
}

function primeroLaCache(peticion, nombreCache) {
  return caches.match(peticion, SIN_VARY).then((guardada) => guardada ?? fetch(peticion).then((respuesta) => guardarEn(nombreCache, peticion, respuesta)));
}

function primeroLaRed(peticion) {
  return fetch(peticion)
    .then((respuesta) => guardarEn(CACHE_DATOS, peticion, respuesta))
    .catch(() => caches.match(peticion, SIN_VARY).then((guardada) => guardada ?? Response.error()));
}

function abrirPagina(peticion) {
  return fetch(peticion)
    .then((respuesta) => (respuesta.ok ? respuesta : caches.match('/index.html').then((guardada) => guardada ?? respuesta)))
    .catch(() => caches.match('/index.html').then((guardada) => guardada ?? caches.match('/sin-conexion.html')));
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.pathname.startsWith('/api/usuarios') || url.pathname.startsWith('/api/auth')) return;
  if (url.pathname.startsWith('/api/')) {
    evento.respondWith(primeroLaRed(request));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    evento.respondWith(abrirPagina(request));
    return;
  }
  if (url.pathname.startsWith('/motores/') || url.pathname.endsWith('.wasm')) {
    evento.respondWith(primeroLaCache(request, CACHE_MOTORES));
    return;
  }
  evento.respondWith(primeroLaCache(request, CACHE_APP));
});
