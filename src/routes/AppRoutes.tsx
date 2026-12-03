import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { paginas } from './paginas';
import { RutaAdmin } from './RutaAdmin';
import { RutaPrivada } from './RutaPrivada';
import { RutaPublica } from './RutaPublica';

const Admin = paginas.Admin.componente;
const Ajustes = paginas.Ajustes.componente;
const Ayuda = paginas.Ayuda.componente;
const Bienvenida = paginas.Bienvenida.componente;
const ColeccionDetalle = paginas.ColeccionDetalle.componente;
const EditarColeccion = paginas.EditarColeccion.componente;
const Explorar = paginas.Explorar.componente;
const GestionLogros = paginas.GestionLogros.componente;
const Inicio = paginas.Inicio.componente;
const Jugar = paginas.Jugar.componente;
const Login = paginas.Login.componente;
const ImportarLocal = paginas.ImportarLocal.componente;
const MisColecciones = paginas.MisColecciones.componente;
const NoEncontrada = paginas.NoEncontrada.componente;
const Perfil = paginas.Perfil.componente;
const PuzzlePagina = paginas.PuzzlePagina.componente;
const Registro = paginas.Registro.componente;

export function AppRoutes() {
  return (
    <Routes>
      <Route
        index
        element={
          <Suspense fallback={null}>
            <Bienvenida />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route path="inicio" element={<Inicio />} />
        <Route path="explorar" element={<Explorar />} />
        <Route path="coleccion/:id" element={<ColeccionDetalle />} />
        <Route path="puzzle/:coleccionId/:numero" element={<PuzzlePagina />} />
        <Route path="jugar" element={<Jugar />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="ajustes" element={<Ajustes />} />
        <Route element={<RutaPublica />}>
          <Route path="login" element={<Login />} />
          <Route path="registro" element={<Registro />} />
        </Route>
        <Route element={<RutaPrivada />}>
          <Route path="perfil" element={<Perfil />} />
          <Route path="mis-colecciones" element={<MisColecciones />} />
          <Route path="mis-colecciones/nueva" element={<EditarColeccion />} />
          <Route path="mis-colecciones/importar" element={<ImportarLocal />} />
          <Route path="coleccion/:id/editar" element={<EditarColeccion />} />
        </Route>
        <Route element={<RutaAdmin />}>
          <Route path="admin" element={<Admin />} />
          <Route path="admin/logros" element={<GestionLogros />} />
        </Route>
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
