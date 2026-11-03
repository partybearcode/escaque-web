import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TarjetaAcceso } from '@/components/layout/TarjetaAcceso';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ErrorApi } from '@/services/api';
import { useForm, type Errores } from '@/hooks/useForm';
import { mascaraEmail, sinVacios, validarEmail } from '@/utils/validaciones';
import styles from '@/components/layout/TarjetaAcceso.module.css';

interface ValoresLogin extends Record<string, string | boolean> {
  email: string;
  contrasena: string;
  recordar: boolean;
}

function validar(v: ValoresLogin): Errores<ValoresLogin> {
  return sinVacios({
    email: validarEmail(v.email),
    contrasena: v.contrasena ? undefined : 'Escribe tu contraseña',
  });
}

interface EstadoNavegacion {
  desde?: string;
  motivo?: 'privada';
}

export function Login() {
  useDocumentTitle('Iniciar sesión');
  const { iniciarSesion, sesionCaducada } = useAuth();
  const { mostrar } = useToast();
  const estado = (useLocation().state ?? {}) as EstadoNavegacion;
  const [error, setError] = useState<{ mensaje: string; credenciales: boolean } | null>(null);

  const form = useForm<ValoresLogin>({
    inicial: { email: '', contrasena: '', recordar: false },
    validar,
    mascaras: { email: mascaraEmail },
    async alEnviar({ email, contrasena, recordar }) {
      setError(null);
      try {
        const { nombreUsuario } = await iniciarSesion(email, contrasena, recordar);
        mostrar(`Has entrado como ${nombreUsuario}.`);
      } catch (e) {
        const credenciales = e instanceof ErrorApi && e.estado === 401;
        const mensaje = credenciales ? 'El correo o la contraseña no son correctos.' : e instanceof Error ? e.message : 'No se ha podido iniciar sesión.';
        setError({ mensaje, credenciales });
      }
    },
  });

  return (
    <TarjetaAcceso
      titulo="Bienvenido de nuevo"
      subtitulo="Inicia sesión para guardar tu progreso y tus colecciones."
      lateral="cita"
      pie={
        <>
          ¿No tienes cuenta? <Link to="/registro">Créala gratis</Link>
        </>
      }
    >
      {sesionCaducada && !error && (
        <Alert tipo="aviso" titulo="Tu sesión ha caducado">
          Por seguridad la sesión dura un día. Vuelve a entrar para seguir.
        </Alert>
      )}
      {estado.motivo === 'privada' && !sesionCaducada && !error && (
        <Alert tipo="info" titulo="Necesitas iniciar sesión">
          Esa página es solo para usuarios registrados. Entra y te llevamos allí.
        </Alert>
      )}
      {error && (
        <Alert tipo="error" titulo="No hemos podido entrar">
          {error.mensaje}
          {error.credenciales && (
            <>
              {' '}
              Si no tienes cuenta, puedes <Link to="/registro">crear una nueva</Link>.
            </>
          )}
        </Alert>
      )}

      <form className={styles.formulario} onSubmit={form.enviar} noValidate>
        <TextField
          label="Correo electrónico"
          name="email"
          type="email"
          icono="mail"
          inputMode="email"
          autoComplete="email"
          placeholder="nombre@dominio.es"
          ayuda="El que usaste al registrarte"
          required
          value={form.valores.email}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('email')}
          correcto={form.esCorrecto('email')}
        />
        <TextField
          label="Contraseña"
          name="contrasena"
          type="password"
          icono="lock"
          autoComplete="current-password"
          required
          value={form.valores.contrasena}
          onChange={form.cambiar}
          onBlur={form.salir}
          error={form.errorDe('contrasena')}
        />
        <Checkbox name="recordar" label="Recordarme en este dispositivo" checked={form.valores.recordar} onChange={form.cambiar} />
        <Button type="submit" icon="user" bloque cargando={form.enviando}>
          Entrar
        </Button>
        <p className={styles.nota}>Los campos con * son obligatorios. Si no marcas Recordarme, la sesión se cierra al cerrar el navegador.</p>
      </form>
    </TarjetaAcceso>
  );
}
