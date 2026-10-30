import { useLocation } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { StateMessage } from '@/components/ui/StateMessage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NoEncontrada() {
  const { pathname } = useLocation();
  useDocumentTitle('Página no encontrada');
  return (
    <StateMessage
      icono="help"
      titulo="Esta casilla está vacía"
      nivelTitulo={1}
      accion={
        <ButtonLink to="/inicio" icon="back">
          Volver al inicio
        </ButtonLink>
      }
    >
      <p>
        No existe ninguna página en <strong>{pathname}</strong> (error 404). Puede que el enlace esté mal escrito o que la página se haya movido.
      </p>
    </StateMessage>
  );
}
