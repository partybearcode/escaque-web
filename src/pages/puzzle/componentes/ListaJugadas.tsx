import { sanEnEspanol } from '@/utils/ajedrez';
import styles from './ListaJugadas.module.css';

interface ListaJugadasProps {
  jugadas: string[];
  blancasEmpiezan: boolean;
}

export function ListaJugadas({ jugadas, blancasEmpiezan }: ListaJugadasProps) {
  if (!jugadas.length) return <p className={styles.vacia}>Todavía no hay jugadas</p>;
  const desfase = blancasEmpiezan ? 0 : 1;
  return (
    <ol className={styles.lista}>
      {jugadas.map((jugada, indice) => {
        const posicion = indice + desfase;
        const numero = Math.floor(posicion / 2) + 1;
        const esBlanca = posicion % 2 === 0;
        const prefijo = esBlanca ? `${numero}.` : indice === 0 ? `${numero}...` : '';
        return (
          <li key={`${indice}-${jugada}`} className={indice === jugadas.length - 1 ? `${styles.jugada} ${styles.ultima}` : styles.jugada}>
            {prefijo && <span className={styles.numero}>{prefijo}</span>}
            {sanEnEspanol(jugada)}
          </li>
        );
      })}
    </ol>
  );
}
