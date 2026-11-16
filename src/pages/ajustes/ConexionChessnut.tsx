import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useChessnut } from '@/hooks/useTableroFisico';
import { chessnut } from '@/services/chessnut';
import styles from './Ajustes.module.css';

const ESTADOS = {
  sinSoporte: 'Este navegador no puede usar Bluetooth. Prueba con Chrome o Edge en el ordenador o en Android.',
  desconectado: 'Juega partidas y puzzles moviendo las piezas de tu tablero Chessnut. Las luces marcan la jugada de tu rival.',
  conectando: 'Buscando el tablero. Elige tu Chessnut en la ventana del navegador.',
  conectado: 'Tablero conectado. Las jugadas que hagas en él aparecen aquí.',
};

export function ConexionChessnut() {
  const { estado, nombre, bateria, cargando, error } = useChessnut();

  return (
    <section className={styles.grupo} aria-labelledby="titulo-chessnut">
      <h2 id="titulo-chessnut" className={styles.titulo}>
        Tablero electrónico
      </h2>
      <p className={styles.texto} role="status">
        {estado === 'conectado' && nombre ? (
          <>
            <strong>{nombre}</strong>. {ESTADOS.conectado}
            {bateria !== null && ` Batería: ${bateria} %${cargando ? ', cargando' : ''}.`}
          </>
        ) : (
          ESTADOS[estado]
        )}
      </p>
      {error && (
        <p className={styles.errorTexto} role="alert">
          <Icon name="alert" size={18} /> {error}
        </p>
      )}
      <div className={styles.botones}>
        {estado === 'conectado' ? (
          <Button variant="secundario" icon="close" onClick={chessnut.desconectar}>
            Desconectar
          </Button>
        ) : (
          <Button icon="settings" onClick={() => void chessnut.conectar()} disabled={estado === 'sinSoporte'} cargando={estado === 'conectando'}>
            Conectar Chessnut
          </Button>
        )}
      </div>
    </section>
  );
}
