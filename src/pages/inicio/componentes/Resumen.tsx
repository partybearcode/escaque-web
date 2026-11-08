import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/context/AuthContext';
import { useContador } from '@/hooks/useContador';
import { DIFICULTADES } from '@/data/dificultades';
import { totalResueltos } from '@/utils/progreso';
import { textoDias } from '@/utils/tiempo';
import styles from './Resumen.module.css';

export function Resumen() {
  const { usuario } = useAuth();
  const resueltos = useContador(totalResueltos());
  const rating = useContador(usuario?.rating ?? 0, Math.max(0, (usuario?.rating ?? 0) - 120));

  return (
    <section className={styles.resumen} aria-labelledby="titulo-inicio">
      <div className={styles.saludo}>
        <h1 id="titulo-inicio" className={styles.titulo}>
          {usuario ? `Hola, ${usuario.nombreUsuario}` : 'Hola'}
        </h1>
        {usuario ? <Badge tono="dorado">Nivel {DIFICULTADES[usuario.nivelElegido].nombre.toLowerCase()}</Badge> : <Badge>Invitado</Badge>}
      </div>

      <dl className={styles.datos}>
        <div>
          <dt>Racha</dt>
          <dd>
            <Icon name="fire" className={styles.racha} />
            {textoDias(usuario?.racha ?? 0)}
          </dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd className={usuario ? undefined : styles.sinDato}>
            <Icon name="trophy" className={styles.rating} />
            {usuario ? rating : 'Sin cuenta'}
          </dd>
        </div>
        <div>
          <dt>Resueltos</dt>
          <dd>
            <Icon name="checkCircle" className={styles.resueltos} />
            {resueltos}
          </dd>
        </div>
      </dl>

      {!usuario && (
        <p className={styles.aviso}>
          <Link to="/registro">Crea una cuenta</Link> para tener rating y no perder tu racha.
        </p>
      )}
    </section>
  );
}
