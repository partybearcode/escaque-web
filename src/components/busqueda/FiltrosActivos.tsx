import { Icon } from '@/components/ui/Icon';
import styles from './FiltrosActivos.module.css';

export interface FiltroActivo {
  clave: string;
  nombre: string;
  valor: string;
}

interface FiltrosActivosProps {
  filtros: FiltroActivo[];
  alQuitar(clave: string): void;
  alQuitarTodos(): void;
}

export function FiltrosActivos({ filtros, alQuitar, alQuitarTodos }: FiltrosActivosProps) {
  if (filtros.length === 0) return null;

  return (
    <div className={styles.zona}>
      <h3 className={styles.titulo} id="titulo-filtros-activos">
        Filtros activos
      </h3>
      <ul className={styles.lista} aria-labelledby="titulo-filtros-activos">
        {filtros.map(({ clave, nombre, valor }) => (
          <li key={clave}>
            <button type="button" className={styles.filtro} onClick={() => alQuitar(clave)} aria-label={`Quitar filtro ${nombre}: ${valor}`}>
              <span>
                <span className={styles.nombre}>{nombre}:</span> {valor}
              </span>
              <Icon name="close" size={16} />
            </button>
          </li>
        ))}
        {filtros.length > 1 && (
          <li>
            <button type="button" className={styles.todos} onClick={alQuitarTodos}>
              Quitar todos
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
