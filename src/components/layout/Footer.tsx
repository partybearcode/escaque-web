import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.pie}>
      <div className={styles.contenido}>
        <div className={styles.marca}>
          <Logo conTexto={false} />
          <span>2026 Escaque. Proyecto de 2º DAM, IES El Rincón.</span>
        </div>
        <ul className={styles.enlaces}>
          <li>
            <Link to="/ayuda">Ayuda</Link>
          </li>
          <li>
            <Link to="/ayuda#accesibilidad">Accesibilidad</Link>
          </li>
          <li>
            <Link to="/ayuda#contacto">Contacto</Link>
          </li>
          <li>
            <Link to="/ayuda#licencias">Licencias (piezas Cburnett CC BY-SA 3.0)</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
