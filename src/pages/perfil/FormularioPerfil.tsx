import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useForm, type Errores } from '@/hooks/useForm';
import type { Dificultad } from '@/types';
import { ErrorCuenta } from '@/utils/cuentasLocales';
import { mascaraEmail, mascaraNombreUsuario, sinVacios, validarEmail, validarNombreUsuario } from '@/utils/validaciones';
import styles from './Perfil.module.css';

interface ValoresPerfil extends Record<string, string> {
  nombreUsuario: string;
  email: string;
  nivelElegido: string;
}

function validar(v: ValoresPerfil): Errores<ValoresPerfil> {
  return sinVacios({ nombreUsuario: validarNombreUsuario(v.nombreUsuario), email: validarEmail(v.email) });
}

export function FormularioPerfil({ alGuardar }: { alGuardar(): void }) {
  const { usuario, guardarPerfil } = useAuth();
  const { mostrar } = useToast();

  const form = useForm<ValoresPerfil>({
    inicial: { nombreUsuario: usuario!.nombreUsuario, email: usuario!.email, nivelElegido: usuario!.nivelElegido },
    validar,
    mascaras: { nombreUsuario: mascaraNombreUsuario, email: mascaraEmail },
    alEnviar(valores) {
      try {
        guardarPerfil({ ...valores, nivelElegido: valores.nivelElegido as Dificultad });
        mostrar('Datos guardados.');
        alGuardar();
      } catch (error) {
        if (error instanceof ErrorCuenta && error.campo) form.setErroresServidor({ [error.campo]: error.message });
        mostrar('No se han guardado los cambios. Revisa los campos marcados.', 'error');
      }
    },
  });

  const sinCambios =
    form.valores.nombreUsuario === usuario!.nombreUsuario && form.valores.email === usuario!.email && form.valores.nivelElegido === usuario!.nivelElegido;

  return (
    <form className={styles.formulario} onSubmit={form.enviar} noValidate>
      <TextField
        label="Nombre de usuario"
        name="nombreUsuario"
        icono="user"
        autoComplete="username"
        required
        maxLength={30}
        value={form.valores.nombreUsuario}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('nombreUsuario')}
      />
      <TextField
        label="Correo electrónico"
        name="email"
        type="email"
        icono="mail"
        inputMode="email"
        autoComplete="email"
        placeholder="nombre@dominio.es"
        required
        value={form.valores.email}
        onChange={form.cambiar}
        onBlur={form.salir}
        error={form.errorDe('email')}
      />
      <Select
        label="Tu nivel"
        name="nivelElegido"
        opciones={[
          { valor: 'facil', texto: 'Estoy empezando' },
          { valor: 'media', texto: 'Juego a menudo' },
          { valor: 'dificil', texto: 'Juego torneos' },
        ]}
        value={form.valores.nivelElegido}
        onChange={form.cambiar}
      />
      <div className={styles.acciones}>
        <Button type="submit" icon="check" disabled={sinCambios}>
          Guardar cambios
        </Button>
        {sinCambios && <span className={styles.nota}>No hay cambios por guardar.</span>}
      </div>
    </form>
  );
}
