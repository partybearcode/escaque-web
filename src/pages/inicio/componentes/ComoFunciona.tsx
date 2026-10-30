import { Icon, type IconName } from '@/components/ui/Icon';
import styles from './Seccion.module.css';

const PASOS: { icono: IconName; titulo: string; texto: string }[] = [
  { icono: 'search', titulo: 'Elige una colección', texto: 'Busca por nombre o filtra por tema y dificultad en Explorar.' },
  { icono: 'bulb', titulo: 'Resuelve el puzzle', texto: 'Mueve la pieza correcta. Si te atascas, pide una pista.' },
  { icono: 'star', titulo: 'Sube de nivel', texto: 'Cada acierto mejora tu rating y alarga tu racha de días.' },
];

export function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como-funciona">
      <h2 id="titulo-como-funciona">Cómo funciona</h2>
      <ol className={styles.pasos}>
        {PASOS.map(({ icono, titulo, texto }, indice) => (
          <li key={titulo} className={styles.paso}>
            <span className={styles.icono}>
              <Icon name={icono} size={24} />
            </span>
            <h3>
              <span className="visually-hidden">Paso {indice + 1}: </span>
              {titulo}
            </h3>
            <p>{texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
