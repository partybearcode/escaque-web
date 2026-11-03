import { useState, type FocusEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { Dificultad } from '@/types';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useForm, type Errores } from '@/hooks/useForm';
import { camposOcupados, comprobarDisponibilidad, erroresDeCampos } from '@/services/authService';
import {
  mascaraEmail,
  mascaraNombreUsuario,
  sinVacios,
  validarContrasena,
  validarEmail,
  validarNombreUsuario,
} from '@/utils/validaciones';
import { TarjetaAcceso } from '@/components/layout/TarjetaAcceso';
import { Select } from '@/components/ui/Select';
import { MedidorContrasena } from './MedidorContrasena';
import styles from '@/components/layout/TarjetaAcceso.module.css';

interface ValoresRegistro extends Record<string, string | boolean> {
  nombreUsuario: string;
  email: string;
  contrasena: string;
  repetir: string;
  nivelElegido: string;
  acepto: boolean;
}

function validar(v: ValoresRegistro): Errores<ValoresRegistro> {
  return sinVacios({
    nombreUsuario: validarNombreUsuario(v.nombreUsuario),
    email: validarEmail(v.email),
    contrasena: validarContrasena(v.contrasena),
    repetir: !v.repetir ? 'Repite la contraseña' : v.repetir !== v.contrasena ? 'Las contraseñas no coinciden' : undefined,
    acepto: v.acepto ? undefined : 'Tienes que aceptar las condiciones de uso',
  });
}

export function Registro() {
  useDocumentTitle('Crear cuenta');
  const { registrarse } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [yaRegistrado, setYaRegistrado] = useState(false);

  const form = useForm<ValoresRegistro>({
    inicial: { nombreUsuario: '', email: '', contrasena: '', repetir: '', nivelElegido: 'facil', acepto: false },
    validar,
    mascaras: { nombreUsuario: mascaraNombreUsuario, email: mascaraEmail },
    async alEnviar({ nombreUsuario, email, contrasena, nivelElegido }) {
      setErrorGeneral(null);
      setYaRegistrado(false);
      try {
        const ocupados = camposOcupados(await comprobarDisponibilidad({ email, nombreUsuario }));
        if (Object.keys(ocupados).length > 0) {
          form.setErroresServidor(ocupados);
          setYaRegistrado(Boolean(ocupados.email));
          return;
        }
        await registrarse({ nombreUsuario, email, contrasena, nivelElegido: nivelElegido as Dificultad });
        mostrar(`Cuenta creada. Ya puedes empezar a entrenar, ${nombreUsuario}.`);
        navigate('/inicio', { replace: true });
      } catch (error) {
        const errores = erroresDeCampos(error);
        form.setErroresServidor(errores);
        setYaRegistrado(Boolean(errores.email));
        setErrorGeneral(error instanceof Error ? error.message : 'No se ha podido crear la cuenta.');
      }
    },
  });

  async function comprobarAlSalir(evento: FocusEvent<HTMLInputElement>) {
    form.salir(evento);
    const campo = evento.target.name as 'email' | 'nombreUsuario';
    if (validar(form.valores)[campo]) return;
    const disponibilidad = await comprobarDisponibilidad({ [campo]: form.valores[campo] }).catch(() => null);
    const ocupado = disponibilidad && camposOcupados(disponibilidad)[campo];
    if (ocupado) form.setErroresServidor({ [campo]: ocupado });
  }

  return (
    <TarjetaAcceso
      titulo="Crea tu cuenta"
      subtitulo="Gratis. Solo necesitamos estos datos para guardar tu progreso."
      lateral="niveles"
      ancho
      pie={
        <>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </>
      }
    >
      {yaRegistrado && (
        <Alert tipo="info" titulo="Ese correo ya está registrado">
          Si la cuenta es tuya, <Link to="/login">inicia sesión</Link>. Si no, usa otro correo.
        </Alert>
      )}
      {errorGeneral && !yaRegistrado && (
        <Alert tipo="error" titulo="No hemos podido crear la cuenta">
          {errorGeneral}
        </Alert>
      )}
      {form.numErrores > 0 && !errorGeneral && (
        <Alert tipo="error">
          Revisa {form.numErrores === 1 ? 'el campo marcado' : `los ${form.numErrores} campos marcados`} antes de continuar.
        </Alert>
      )}

      <form className={styles.formulario} onSubmit={form.enviar} noValidate>
        <div className={styles.pareja}>
          <TextField
            label="Nombre de usuario"
            name="nombreUsuario"
            icono="user"
            autoComplete="username"
            placeholder="raul_ajedrez"
            ayuda="De 3 a 30: minúsculas, números, . y _"
            required
            maxLength={30}
            value={form.valores.nombreUsuario}
            onChange={form.cambiar}
            onBlur={comprobarAlSalir}
            error={form.errorDe('nombreUsuario')}
            correcto={form.esCorrecto('nombreUsuario')}
          />
          <TextField
            label="Correo electrónico"
            name="email"
            type="email"
            icono="mail"
            inputMode="email"
            autoComplete="email"
            placeholder="nombre@dominio.es"
            ayuda="Lo usarás para entrar"
            required
            value={form.valores.email}
            onChange={form.cambiar}
            onBlur={comprobarAlSalir}
            error={form.errorDe('email')}
            correcto={form.esCorrecto('email')}
          />
        </div>
        <div className={styles.pareja}>
          <div>
            <TextField
              label="Contraseña"
              name="contrasena"
              type="password"
              icono="lock"
              autoComplete="new-password"
              ayuda="Mínimo 8, con letras y números"
              required
              value={form.valores.contrasena}
              onChange={form.cambiar}
              onBlur={form.salir}
              error={form.errorDe('contrasena')}
            />
            <MedidorContrasena contrasena={form.valores.contrasena} />
          </div>
          <TextField
            label="Repite la contraseña"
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
        </div>
        <Select
          label="¿Qué nivel tienes?"
          name="nivelElegido"
          ayuda="Lo usamos para recomendarte colecciones. Puedes cambiarlo en tu perfil."
          opciones={[
            { valor: 'facil', texto: 'Estoy empezando' },
            { valor: 'media', texto: 'Juego a menudo' },
            { valor: 'dificil', texto: 'Juego torneos' },
          ]}
          value={form.valores.nivelElegido}
          onChange={form.cambiar}
        />
        <div>
          <Checkbox
            name="acepto"
            label="Acepto las condiciones de uso y la política de privacidad"
            checked={form.valores.acepto}
            onChange={form.cambiar}
            aria-invalid={Boolean(form.errorDe('acepto'))}
          />
          {form.errorDe('acepto') && (
            <p className={styles.errorCheck} role="alert">
              {form.errorDe('acepto')}
            </p>
          )}
        </div>
        <Button type="submit" icon="user" bloque cargando={form.enviando}>
          Crear cuenta
        </Button>
        <p className={styles.nota}>Los campos con * son obligatorios.</p>
      </form>
    </TarjetaAcceso>
  );
}
