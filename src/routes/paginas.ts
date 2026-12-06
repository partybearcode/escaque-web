import { lazy, type ComponentType } from 'react';

type Pagina = ComponentType;
type Cargada = { default: Pagina };

function pagina<M>(cargar: () => Promise<M>, elegir: (modulo: M) => Pagina) {
  let lista: Pagina | undefined;
  const traer = () =>
    cargar().then((modulo) => {
      lista = elegir(modulo);
      return { default: lista };
    });
  const yaCargada = (componente: Pagina) =>
    ({ then: (resolver: (valor: Cargada) => void) => resolver({ default: componente }) }) as unknown as Promise<Cargada>;
  return { traer, componente: lazy(() => (lista ? yaCargada(lista) : traer())) };
}

export const paginas = {
  Bienvenida: pagina(
    () => import('@/pages/bienvenida/Bienvenida'),
    (m) => m.Bienvenida,
  ),
  Inicio: pagina(
    () => import('@/pages/inicio/Inicio'),
    (m) => m.Inicio,
  ),
  Explorar: pagina(
    () => import('@/pages/explorar/Explorar'),
    (m) => m.Explorar,
  ),
  ColeccionDetalle: pagina(
    () => import('@/pages/coleccion/ColeccionDetalle'),
    (m) => m.ColeccionDetalle,
  ),
  EditarColeccion: pagina(
    () => import('@/pages/coleccion/EditarColeccion'),
    (m) => m.EditarColeccion,
  ),
  PuzzlePagina: pagina(
    () => import('@/pages/puzzle/PuzzlePagina'),
    (m) => m.PuzzlePagina,
  ),
  Jugar: pagina(
    () => import('@/pages/jugar/Jugar'),
    (m) => m.Jugar,
  ),
  Ayuda: pagina(
    () => import('@/pages/ayuda/Ayuda'),
    (m) => m.Ayuda,
  ),
  Ajustes: pagina(
    () => import('@/pages/ajustes/Ajustes'),
    (m) => m.Ajustes,
  ),
  Login: pagina(
    () => import('@/pages/login/Login'),
    (m) => m.Login,
  ),
  Registro: pagina(
    () => import('@/pages/registro/Registro'),
    (m) => m.Registro,
  ),
  Perfil: pagina(
    () => import('@/pages/perfil/Perfil'),
    (m) => m.Perfil,
  ),
  MisColecciones: pagina(
    () => import('@/pages/mis-colecciones/MisColecciones'),
    (m) => m.MisColecciones,
  ),
  ImportarLocal: pagina(
    () => import('@/pages/mis-colecciones/ImportarLocal'),
    (m) => m.ImportarLocal,
  ),
  Admin: pagina(
    () => import('@/pages/admin/Admin'),
    (m) => m.Admin,
  ),
  GestionLogros: pagina(
    () => import('@/pages/admin/GestionLogros'),
    (m) => m.GestionLogros,
  ),
  NoEncontrada: pagina(
    () => import('@/pages/no-encontrada/NoEncontrada'),
    (m) => m.NoEncontrada,
  ),
};

const POR_RUTA: [RegExp, keyof typeof paginas][] = [
  [/^\/$/, 'Bienvenida'],
  [/^\/inicio\/?$/, 'Inicio'],
  [/^\/explorar\/?$/, 'Explorar'],
  [/^\/coleccion\/\d+\/?$/, 'ColeccionDetalle'],
  [/^\/puzzle\//, 'PuzzlePagina'],
  [/^\/jugar\/?$/, 'Jugar'],
  [/^\/ayuda\/?$/, 'Ayuda'],
  [/^\/ajustes\/?$/, 'Ajustes'],
  [/^\/login\/?$/, 'Login'],
  [/^\/registro\/?$/, 'Registro'],
  [/^\/perfil\/?$/, 'Perfil'],
  [/^\/mis-colecciones\/?$/, 'MisColecciones'],
];

export function precargarPagina(ruta: string): Promise<unknown> {
  const encontrada = POR_RUTA.find(([patron]) => patron.test(ruta));
  if (!encontrada) return Promise.resolve();
  const limite = new Promise((resolver) => window.setTimeout(resolver, 2500));
  return Promise.race([paginas[encontrada[1]].traer().catch(() => null), limite]);
}
