import { Icon } from '@/components/ui/Icon';
import { useDatos } from '@/hooks/useDatos';
import { leerLogros } from '@/services/usuarioService';
import styles from './Perfil.module.css';

export function LogrosPerfil() {
  const { datos, error, cargando } = useDatos(leerLogros);

  if (cargando || error || !datos) return null;

  return (
    <section className={styles.logros} aria-labelledby="titulo-logros">
      <h2 id="titulo-logros">Logros</h2>
      {datos.length === 0 ? (
        <p className={styles.texto}>Todavía no tienes logros. Resuelve tu primer puzzle para conseguir el primero.</p>
      ) : (
        <ul className={styles.listaLogros}>
          {datos.map((logro) => (
            <li key={logro.codigo} className={styles.logro}>
              <Icon name="trophy" size={20} />
              <div>
                <strong>{logro.nombre}</strong>
                <span>{logro.descripcion}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
