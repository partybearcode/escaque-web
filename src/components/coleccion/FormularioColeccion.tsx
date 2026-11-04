import { useEffect } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/context/ToastContext';
import { DIFICULTADES } from '@/data/dificultades';
import { useForm } from '@/hooks/useForm';
import { ErrorApi } from '@/services/api';
import { actualizarColeccion, crearColeccion } from '@/services/coleccionService';
import type { Coleccion } from '@/types';
import styles from './FormularioColeccion.module.css';
import { MAXIMO_DESCRIPCION, MAXIMO_NOMBRE, validarColeccion, type ValoresColeccion } from './validarColeccion';

interface FormularioColeccionProps {
  coleccion?: Coleccion;
  alCambiar?(valores: ValoresColeccion): void;
  alGuardar(coleccion: Coleccion): void;
  alCancelar(): void;
}

function textoDificultad(coleccion?: Coleccion) {
  if (!coleccion || coleccion.numPuzzles === 0) return 'Se calcula al añadir puzzles';
  const { nombre, ratingMin, ratingMax } = DIFICULTADES[coleccion.dificultad];
  return `${nombre} (${ratingMin}-${ratingMax})`;
}

export function FormularioColeccion({ coleccion, alCambiar, alGuardar, alCancelar }: FormularioColeccionProps) {
  const { mostrar } = useToast();

  const form = useForm<ValoresColeccion>({
    inicial: { nombre: coleccion?.nombre ?? '', descripcion: coleccion?.descripcion ?? '', publica: coleccion?.publica ?? false },
    validar: validarColeccion,
    async alEnviar(valores) {
      const datos = { nombre: valores.nombre.trim(), descripcion: valores.descripcion.trim(), publica: valores.publica };
      try {
        const guardada = coleccion ? await actualizarColeccion(coleccion.id, datos) : await crearColeccion(datos);
        mostrar(coleccion ? 'Colección guardada.' : `Colección "${guardada.nombre}" creada.`);
        alGuardar(guardada);
      } catch (error) {
        if (error instanceof ErrorApi) form.setErroresServidor(error.errores);
        mostrar(error instanceof Error ? error.message : 'No se ha podido guardar la colección.', 'error');
      }
    },
  });
  const { valores } = form;

  useEffect(() => alCambiar?.(valores), [valores, alCambiar]);

  return (
    <form className={styles.formulario} onSubmit={form.enviar} noValidate>
      {form.numErrores > 0 && (
        <Alert tipo="error" titulo={form.numErrores === 1 ? 'Revisa el campo marcado' : `Revisa los ${form.numErrores} campos marcados`}>
          Todavía no se ha guardado nada.
        </Alert>
      )}
      <TextField
        label="Nombre"
        name="nombre"
        icono="edit"
        placeholder="Por ejemplo: Aperturas trampa"
        required
        maxLength={MAXIMO_NOMBRE}
        ayuda={`Entre 3 y ${MAXIMO_NOMBRE} caracteres - ${valores.nombre.length}/${MAXIMO_NOMBRE}`}
        value={valores.nombre}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('nombre')}
      />
      <TextArea
        label="Descripción"
        name="descripcion"
        maxLength={MAXIMO_DESCRIPCION}
        rows={4}
        ayuda="Opcional"
        value={valores.descripcion}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('descripcion')}
      />
      <TextField
        label="Dificultad orientativa"
        name="dificultad"
        icono="tune"
        readOnly
        value={textoDificultad(coleccion)}
        ayuda="Se recalcula sola al añadir puzzles"
      />
      <Switch
        label="Colección pública"
        descripcion={valores.publica ? 'Otros usuarios podrán verla en Explorar.' : 'Si la activas, otros usuarios podrán verla. Ahora mismo es privada.'}
        icono="eye"
        activado={valores.publica}
        onCambiar={(publica) => form.setValores((actual) => ({ ...actual, publica }))}
      />
      <div className={styles.botones}>
        <Button variant="secundario" onClick={alCancelar}>
          Cancelar
        </Button>
        <Button type="submit" icon="check" cargando={form.enviando}>
          Guardar colección
        </Button>
      </div>
    </form>
  );
}
