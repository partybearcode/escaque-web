import { listarColecciones } from './coleccionesLocales';
import { leerEstadisticas, leerLogros, leerPerfil } from './usuarioService';
import { leerProgreso } from '@/utils/progreso';

export async function reunirMisDatos() {
  const [perfil, estadisticas, logros] = await Promise.all([leerPerfil(), leerEstadisticas(), leerLogros()]);
  return {
    generado: new Date().toISOString(),
    perfil,
    estadisticas,
    logros,
    progresoEnEsteNavegador: leerProgreso(),
    coleccionesEnEsteNavegador: listarColecciones().map(({ id, nombre, numPuzzles }) => ({ id, nombre, numPuzzles })),
  };
}

export function descargarJson(nombreArchivo: string, datos: unknown) {
  const archivo = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = nombreArchivo;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
