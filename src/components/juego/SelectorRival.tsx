import { RIVALES, textoElo, type Rival, type TipoMotor } from '@/data/rivales';
import { Avatar } from '@/components/ui/Avatar';
import { FilterChip } from '@/components/ui/FilterChip';
import { useState } from 'react';
import styles from './SelectorRival.module.css';

interface SelectorRivalProps {
  elegido: Rival;
  alElegir(rival: Rival): void;
}

const TIPOS: { valor: TipoMotor | 'todos'; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'maia', texto: 'Bots Maia' },
  { valor: 'stockfish', texto: 'Stockfish' },
];

export function SelectorRival({ elegido, alElegir }: SelectorRivalProps) {
  const [tipo, setTipo] = useState<TipoMotor | 'todos'>('todos');
  const visibles = RIVALES.filter((rival) => tipo === 'todos' || rival.motor === tipo);

  return (
    <fieldset className={styles.selector}>
      <legend className={styles.leyenda}>Elige tu rival</legend>
      <div className={styles.tipos}>
        {TIPOS.map(({ valor, texto }) => (
          <FilterChip key={valor} texto={texto} activo={tipo === valor} onClick={() => setTipo(valor)} />
        ))}
      </div>
      <ul className={styles.lista}>
        {visibles.map((rival) => (
          <li key={rival.id}>
            <label className={rival.id === elegido.id ? `${styles.rival} ${styles.elegido}` : styles.rival}>
              <input
                type="radio"
                name="rival"
                value={rival.id}
                checked={rival.id === elegido.id}
                onChange={() => alElegir(rival)}
                className="visually-hidden"
              />
              <Avatar nombre={rival.nombre} imagen={rival.retrato} tamano="mediano" />
              <span className={styles.texto}>
                <span className={styles.nombre}>{rival.nombre}</span>
                <span className={styles.descripcion}>{rival.descripcion}</span>
              </span>
              <span className={styles.elo}>
                <span className={styles.numero}>{textoElo(rival)}</span>
                <span className={styles.etiqueta}>ELO</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className={styles.nota}>Los bots Maia juegan como personas de ese ELO. Stockfish es un motor limitado a ese nivel.</p>
    </fieldset>
  );
}
