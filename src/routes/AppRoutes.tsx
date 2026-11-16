import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Admin } from '@/pages/admin/Admin';
import { Ajustes } from '@/pages/ajustes/Ajustes';
import { Ayuda } from '@/pages/ayuda/Ayuda';
import { Bienvenida } from '@/pages/bienvenida/Bienvenida';
import { ColeccionDetalle } from '@/pages/coleccion/ColeccionDetalle';
import { EditarColeccion } from '@/pages/coleccion/EditarColeccion';
import { Explorar } from '@/pages/explorar/Explorar';
import { Inicio } from '@/pages/inicio/Inicio';
import { Jugar } from '@/pages/jugar/Jugar';
import { Login } from '@/pages/login/Login';
import { ImportarLocal } from '@/pages/mis-colecciones/ImportarLocal';
import { MisColecciones } from '@/pages/mis-colecciones/MisColecciones';
import { NoEncontrada } from '@/pages/no-encontrada/NoEncontrada';
import { Perfil } from '@/pages/perfil/Perfil';
import { PuzzlePagina } from '@/pages/puzzle/PuzzlePagina';
import { Registro } from '@/pages/registro/Registro';
import { RutaAdmin } from './RutaAdmin';
import { RutaPrivada } from './RutaPrivada';
import { RutaPublica } from './RutaPublica';

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Bienvenida />} />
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
        </Route>
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
