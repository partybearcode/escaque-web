import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/context/ToastContext';
import { useForm, type Errores } from '@/hooks/useForm';
import { ErrorApi } from '@/services/api';
import { cambiarContrasena } from '@/services/usuarioService';
import { sinVacios, validarContrasena } from '@/utils/validaciones';
import styles from './Ajustes.module.css';

interface ValoresContrasena extends Record<string, string> {
  contrasenaActual: string;
  contrasenaNueva: string;
  repetir: string;
}

function validar(v: ValoresContrasena): Errores<ValoresContrasena> {
  return sinVacios({
    contrasenaActual: v.contrasenaActual ? undefined : 'Escribe tu contraseña actual',
    contrasenaNueva: validarContrasena(v.contrasenaNueva) ?? (v.contrasenaNueva === v.contrasenaActual ? 'La nueva tiene que ser distinta de la actual' : undefined),
    repetir: v.repetir === v.contrasenaNueva ? undefined : 'Las contraseñas no coinciden',
  });
}

export function FormularioContrasena({ alTerminar }: { alTerminar(): void }) {
  const { mostrar } = useToast();
  const form = useForm<ValoresContrasena>({
    inicial: { contrasenaActual: '', contrasenaNueva: '', repetir: '' },
    validar,
    async alEnviar(valores) {
      try {
        await cambiarContrasena(valores.contrasenaActual, valores.contrasenaNueva);
        mostrar('Contraseña cambiada. La próxima vez entra con la nueva.');
        alTerminar();
      } catch (error) {
        if (error instanceof ErrorApi && [404, 405].includes(error.estado)) {
          mostrar('El servidor todavía no permite cambiar la contraseña.', 'error');
          return;
        }
        if (error instanceof ErrorApi) form.setErroresServidor(error.errores);
        mostrar((error as Error).message, 'error');
      }
    },
  });

  return (
    <form className={styles.formulario} onSubmit={form.enviar} noValidate>
      <TextField
        label="Contraseña actual"
        name="contrasenaActual"
        type="password"
        icono="lock"
        autoComplete="current-password"
        required
        value={form.valores.contrasenaActual}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('contrasenaActual')}
      />
      <TextField
        label="Contraseña nueva"
        name="contrasenaNueva"
        type="password"
        icono="lock"
        autoComplete="new-password"
        required
        maxLength={72}
        ayuda="Mínimo 8 caracteres, con letras y números"
        value={form.valores.contrasenaNueva}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('contrasenaNueva')}
      />
      <TextField
        label="Repite la contraseña nueva"
        name="repetir"
        type="password"
        icono="lock"
        autoComplete="new-password"
        required
        value={form.valores.repetir}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('repetir')}
      />
      <Button type="submit" icon="check" cargando={form.enviando} bloque>
        Cambiar contraseña
      </Button>
    </form>
  );
}
