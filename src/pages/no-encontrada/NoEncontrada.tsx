import { Link, useLocation } from 'react-router-dom';

export function NoEncontrada() {
  const { pathname } = useLocation();
  return (
    <section>
      <h1>Esta casilla está vacía</h1>
      <p>No existe ninguna página en {pathname} (error 404).</p>
      <Link to="/inicio">Volver al inicio</Link>
    </section>
  );
}
