import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ColeccionesDestacadas } from './componentes/ColeccionesDestacadas';
import { ComoFunciona } from './componentes/ComoFunciona';
import { Continuar } from './componentes/Continuar';
import { PuzzleDelDia } from './componentes/PuzzleDelDia';
import { Resumen } from './componentes/Resumen';
import styles from './Inicio.module.css';

export function Inicio() {
  useDocumentTitle('Inicio');
  const { usuario } = useAuth();

  return (
    <div className={styles.inicio}>
      <Resumen />
      <div className={styles.fila}>
        <PuzzleDelDia />
        <Continuar />
      </div>
      <ColeccionesDestacadas />
      {!usuario && <ComoFunciona />}
    </div>
  );
}
