import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Spinner } from '@/components/ui/Spinner';
import { StateMessage } from '@/components/ui/StateMessage';
import { useDatos } from '@/hooks/useDatos';
import { leerEstadisticas, type Estadisticas } from '@/services/usuarioService';
import { textoDias } from '@/utils/tiempo';
import styles from './Perfil.module.css';

function tarjetas(e: Estadisticas): { icono: IconName; etiqueta: string; valor: string; nota: string }[] {
  return [
    { icono: 'trophy', etiqueta: 'Rating', valor: String(e.rating), nota: 'Sube con cada acierto' },
    { icono: 'star', etiqueta: 'Nivel', valor: String(e.nivel), nota: `${e.xp} puntos de experiencia` },
    { icono: 'fire', etiqueta: 'Racha', valor: textoDias(e.rachaActual), nota: `La mejor: ${textoDias(e.rachaMaxima)}` },
    { icono: 'checkCircle', etiqueta: 'Aciertos', valor: `${e.porcentajeAcierto} %`, nota: `${e.resueltos} de ${e.intentos} intentos` },
  ];
}

export function ResumenPerfil() {
  const { datos, error, cargando, recargar } = useDatos(leerEstadisticas);

  if (cargando) {
    return (
      <div className={styles.cargando} role="status">
        <Spinner /> Cargando tus estadísticas
      </div>
    );
  }

  if (error || !datos) {
    return (
      <StateMessage
        icono="alert"
        titulo="No hemos podido cargar tus estadísticas"
        accion={
          <Button variant="secundario" icon="refresh" onClick={recargar}>
            Reintentar
          </Button>
        }
      >
        {error}
      </StateMessage>
    );
  }

  return (
    <ul className={styles.datos} aria-label="Tus estadísticas">
      {tarjetas(datos).map(({ icono, etiqueta, valor, nota }, indice) => (
        <li key={etiqueta} className={styles.dato} style={{ animationDelay: `${indice * 70}ms` }}>
          <span className={styles.etiqueta}>
            <Icon name={icono} size={16} /> {etiqueta}
          </span>
          <span className={styles.valor}>{valor}</span>
          <span className={styles.notaDato}>{nota}</span>
        </li>
      ))}
    </ul>
  );
}
