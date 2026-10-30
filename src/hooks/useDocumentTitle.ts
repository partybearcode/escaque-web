import { useEffect } from 'react';

export function useDocumentTitle(titulo: string): void {
  useEffect(() => {
    document.title = titulo ? `${titulo} | Escaque` : 'Escaque';
  }, [titulo]);
}
