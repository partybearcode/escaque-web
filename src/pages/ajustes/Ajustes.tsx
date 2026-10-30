import { PageHeader } from '@/components/layout/PageHeader';
import { Switch } from '@/components/ui/Switch';
import { useAjustes } from '@/context/AjustesContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import styles from './Ajustes.module.css';

export function Ajustes() {
  useDocumentTitle('Ajustes');
  const { ajustes, cambiarAjuste } = useAjustes();

  return (
    <>
      <PageHeader titulo="Ajustes" subtitulo="Adapta Escaque a cómo te resulta más cómodo. Los cambios se aplican al momento y se guardan en este equipo." />
      <section className={styles.grupo} aria-labelledby="titulo-accesibilidad">
        <h2 id="titulo-accesibilidad" className={styles.titulo}>
          Visualización y accesibilidad
        </h2>
        <Switch
          label="Modo oscuro"
          icono="moon"
          descripcion="Fondo oscuro que cansa menos la vista con poca luz."
          activado={ajustes.modoOscuro}
          onCambiar={(valor) => cambiarAjuste('modoOscuro', valor)}
        />
        <Switch
          label="Texto grande"
          icono="tune"
          descripcion="Aumenta el tamaño de todos los textos de la web."
          activado={ajustes.textoGrande}
          onCambiar={(valor) => cambiarAjuste('textoGrande', valor)}
        />
        <Switch
          label="Reducir animaciones"
          icono="refresh"
          descripcion="Quita los movimientos y transiciones de la interfaz."
          activado={ajustes.reducirAnimaciones}
          onCambiar={(valor) => cambiarAjuste('reducirAnimaciones', valor)}
        />
      </section>
    </>
  );
}
