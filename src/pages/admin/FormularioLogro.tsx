import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/context/ToastContext';
import { useForm } from '@/hooks/useForm';
import { ErrorApi } from '@/services/api';
import { crearLogro, editarLogro, TIPOS_LOGRO, type DatosLogro, type LogroAdmin, type TipoLogro } from '@/services/logroService';
import styles from './GestionLogros.module.css';
import { MAX_DESCRIPCION, MAX_NOMBRE, validarLogro, type ValoresLogro } from './validarLogro';

function valoresDe(logro: LogroAdmin | null): ValoresLogro {
  if (!logro) return { codigo: '', nombre: '', descripcion: '', tipo: 'RESUELTOS', umbral: '', xpRecompensa: '50' };
  const { codigo, nombre, descripcion, tipo, umbral, xpRecompensa } = logro;
  return { codigo, nombre, descripcion, tipo, umbral: String(umbral), xpRecompensa: String(xpRecompensa) };
}

function datosDe(v: ValoresLogro): DatosLogro {
  return {
    codigo: v.codigo,
    nombre: v.nombre.trim(),
    descripcion: v.descripcion.trim(),
    tipo: v.tipo as TipoLogro,
    umbral: Number(v.umbral),
    xpRecompensa: Number(v.xpRecompensa),
  };
}

interface FormularioLogroProps {
  logro: LogroAdmin | null;
  alGuardar(logro: LogroAdmin): void;
  alCancelar(): void;
}

export function FormularioLogro({ logro, alGuardar, alCancelar }: FormularioLogroProps) {
  const { mostrar } = useToast();
  const form = useForm<ValoresLogro>({
    inicial: valoresDe(logro),
    validar: validarLogro,
    mascaras: { codigo: (valor) => valor.toUpperCase().replace(/[\s-]/g, '_') },
    async alEnviar(valores) {
      try {
        const guardado = logro ? await editarLogro(logro.id, datosDe(valores)) : await crearLogro(datosDe(valores));
        mostrar(logro ? `Logro "${guardado.nombre}" guardado.` : `Logro "${guardado.nombre}" creado.`);
        alGuardar(guardado);
      } catch (error) {
        if (error instanceof ErrorApi && error.estado === 409) {
          form.setErroresServidor({ codigo: 'Ya hay un logro con ese código' });
          return;
        }
        if (error instanceof ErrorApi && Object.keys(error.errores).length) {
          form.setErroresServidor(error.errores);
          return;
        }
        mostrar(error instanceof Error ? error.message : 'No se ha podido guardar el logro.', 'error');
      }
    },
  });
  const ayudaUmbral = TIPOS_LOGRO.find(({ valor }) => valor === form.valores.tipo)?.ayuda;

  return (
    <form className={styles.formulario} onSubmit={form.enviar} noValidate>
      <TextField
        label="Código"
        name="codigo"
        required
        maxLength={30}
        autoCapitalize="characters"
        ayuda="Identificador único, por ejemplo RESUELTOS_100."
        value={form.valores.codigo}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('codigo')}
      />
      <TextField
        label="Nombre"
        name="nombre"
        required
        maxLength={MAX_NOMBRE}
        value={form.valores.nombre}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('nombre')}
      />
      <TextArea
        label="Descripción"
        name="descripcion"
        required
        rows={3}
        maxLength={MAX_DESCRIPCION}
        ayuda="Lo que ve el jugador en su perfil."
        value={form.valores.descripcion}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('descripcion')}
      />
      <Select
        label="Tipo"
        name="tipo"
        required
        opciones={TIPOS_LOGRO.map(({ valor, texto }) => ({ valor, texto }))}
        value={form.valores.tipo}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('tipo')}
      />
      <div className={styles.numeros}>
        <TextField
          label="Umbral"
          name="umbral"
          type="number"
          inputMode="numeric"
          min={1}
          max={100000}
          required
          ayuda={ayudaUmbral}
          value={form.valores.umbral}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('umbral')}
        />
        <TextField
          label="Experiencia"
          name="xpRecompensa"
          type="number"
          inputMode="numeric"
          min={0}
          max={10000}
          required
          ayuda="XP que gana al conseguirlo."
          value={form.valores.xpRecompensa}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('xpRecompensa')}
        />
      </div>
      <div className={styles.accionesFormulario}>
        <Button variant="secundario" onClick={alCancelar}>
          Cancelar
        </Button>
        <Button type="submit" icon="check" cargando={form.enviando}>
          {logro ? 'Guardar cambios' : 'Crear logro'}
        </Button>
      </div>
    </form>
  );
}
