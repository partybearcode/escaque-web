import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Switch } from '@/components/ui/Switch';
import { useAjustes } from '@/context/AjustesContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { borrarProgreso, leerProgreso } from '@/utils/progreso';
import styles from './Ajustes.module.css';

export function Ajustes() {
  useDocumentTitle('Ajustes');
  const { ajustes, cambiarAjuste } = useAjustes();
  const { mostrar } = useToast();
  const [confirmar, setConfirmar] = useState(false);
  const [resueltos, setResueltos] = useState(() => leerProgreso().resueltos.length);

  function borrar() {
    borrarProgreso();
    setResueltos(0);
    setConfirmar(false);
    mostrar('Progreso borrado. Las colecciones vuelven a empezar de cero.');
  }

  return (
    <>
      <PageHeader titulo="Ajustes" subtitulo="Adapta Escaque a cómo te resulta más cómodo. Los cambios se aplican al momento y se guardan en este equipo." />
      <div className={styles.columnas}>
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

        <section className={styles.grupo} aria-labelledby="titulo-datos">
          <h2 id="titulo-datos" className={styles.titulo}>
            Datos en este equipo
          </h2>
          <p className={styles.texto}>
            Tu progreso se guarda en este navegador: ahora tienes {resueltos} {resueltos === 1 ? 'puzzle resuelto' : 'puzzles resueltos'}. Si lo
            borras, todas las colecciones vuelven a empezar de cero.
          </p>
          <Button variant="secundario" icon="trash" onClick={() => setConfirmar(true)} disabled={resueltos === 0}>
            Borrar progreso
          </Button>
        </section>
      </div>

      <ConfirmDialog
        abierto={confirmar}
        titulo="¿Borrar tu progreso?"
        mensaje="Se quitarán las marcas de resuelto de todos los puzzles. Esta acción no se puede deshacer."
        textoConfirmar="Borrar"
        onConfirmar={borrar}
        onCancelar={() => setConfirmar(false)}
      />
    </>
  );
}
