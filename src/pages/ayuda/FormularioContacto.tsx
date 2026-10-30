import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useForm, type Errores } from '@/hooks/useForm';
import { mascaraEmail, sinVacios, validarEmail, validarLongitud } from '@/utils/validaciones';
import styles from './Ayuda.module.css';

interface ValoresContacto extends Record<string, string> {
  nombre: string;
  email: string;
  motivo: string;
  mensaje: string;
}

const MAX_MENSAJE = 500;

function validar(v: ValoresContacto): Errores<ValoresContacto> {
  return sinVacios({
    nombre: validarLongitud(v.nombre, 2, 60, 'tu nombre'),
    email: validarEmail(v.email),
    motivo: v.motivo ? undefined : 'Elige un motivo',
    mensaje: validarLongitud(v.mensaje, 20, MAX_MENSAJE, 'tu mensaje'),
  });
}

export function FormularioContacto() {
  const { usuario } = useAuth();
  const { mostrar } = useToast();

  const form = useForm<ValoresContacto>({
    inicial: { nombre: usuario?.nombreUsuario ?? '', email: usuario?.email ?? '', motivo: '', mensaje: '' },
    validar,
    mascaras: { email: mascaraEmail },
    alEnviar(valores) {
      if (!navigator.onLine) {
        mostrar('No hay conexión. Tu mensaje no se ha enviado; inténtalo cuando vuelva internet.', 'error');
        return;
      }
      const guardados = JSON.parse(localStorage.getItem('escaque.mensajes') ?? '[]') as ValoresContacto[];
      localStorage.setItem('escaque.mensajes', JSON.stringify([...guardados, valores]));
      mostrar(`Mensaje enviado. Te responderemos en ${valores.email}.`);
      form.reiniciar();
    },
  });

  return (
    <form className={styles.formulario} onSubmit={form.enviar} noValidate>
      <div className={styles.dosColumnas}>
        <TextField
          label="Nombre"
          name="nombre"
          autoComplete="name"
          required
          maxLength={60}
          value={form.valores.nombre}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('nombre')}
        />
        <TextField
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="nombre@dominio.es"
          required
          value={form.valores.email}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('email')}
        />
      </div>
      <Select
        label="Motivo"
        name="motivo"
        required
        opciones={[
          { valor: '', texto: 'Elige una opción' },
          { valor: 'duda', texto: 'Tengo una duda' },
          { valor: 'error', texto: 'He encontrado un error' },
          { valor: 'idea', texto: 'Tengo una idea' },
        ]}
        value={form.valores.motivo}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('motivo')}
      />
      <TextArea
        label="Mensaje"
        name="mensaje"
        required
        maxLength={MAX_MENSAJE}
        rows={5}
        ayuda="Mínimo 20 caracteres."
        value={form.valores.mensaje}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('mensaje')}
      />
      <div>
        <Button type="submit" icon="check" cargando={form.enviando}>
          Enviar mensaje
        </Button>
      </div>
      <p className={styles.nota}>Los campos con * son obligatorios.</p>
    </form>
  );
}
