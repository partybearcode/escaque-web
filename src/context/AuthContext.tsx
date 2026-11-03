import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { alCaducarSesion, ErrorApi } from '@/services/api';
import * as auth from '@/services/authService';
import { sesionGuardada } from '@/services/sesionGuardada';
import * as usuarios from '@/services/usuarioService';
import type { Usuario } from '@/types';
import { actualizarCuenta, borrarCuenta } from '@/utils/cuentasLocales';

interface AuthContextValue {
  usuario: Usuario | null;
  invitado: boolean;
  sesionCaducada: boolean;
  entrarComoInvitado(): void;
  iniciarSesion(email: string, contrasena: string, recordar: boolean): Promise<Usuario>;
  registrarse(datos: auth.DatosRegistro): Promise<Usuario>;
  guardarPerfil(cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>): void;
  cerrarSesion(): void;
  eliminarCuenta(): void;
}

const CLAVE_INVITADO = 'escaque.invitado';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => sesionGuardada.usuario());
  const [invitado, setInvitado] = useState(() => localStorage.getItem(CLAVE_INVITADO) === 'si');
  const [sesionCaducada, setSesionCaducada] = useState(false);

  const olvidarSesion = useCallback(() => {
    sesionGuardada.borrar();
    localStorage.removeItem(CLAVE_INVITADO);
    setInvitado(false);
    setUsuario(null);
  }, []);

  useEffect(
    () =>
      alCaducarSesion(() => {
        olvidarSesion();
        setSesionCaducada(true);
      }),
    [olvidarSesion],
  );

  useEffect(() => {
    if (!sesionGuardada.token()) return;
    usuarios
      .leerPerfil()
      .then((actual) => {
        sesionGuardada.actualizarUsuario(actual);
        setUsuario(actual);
      })
      .catch((error: unknown) => {
        if (!(error instanceof ErrorApi) || !error.sinServidor) olvidarSesion();
      });
  }, [olvidarSesion]);

  const entrarComoInvitado = useCallback(() => {
    localStorage.setItem(CLAVE_INVITADO, 'si');
    setInvitado(true);
  }, []);

  const empezarSesion = useCallback(({ token, usuario: nuevo }: auth.Acceso, recordar: boolean) => {
    sesionGuardada.guardar(token, nuevo, recordar);
    setSesionCaducada(false);
    setUsuario(nuevo);
    return nuevo;
  }, []);

  const iniciarSesion = useCallback(
    async (email: string, contrasena: string, recordar: boolean) => empezarSesion(await auth.entrar(email, contrasena), recordar),
    [empezarSesion],
  );

  const registrarse = useCallback(async (datos: auth.DatosRegistro) => empezarSesion(await auth.registrar(datos), false), [empezarSesion]);

  const guardarPerfil = useCallback(
    (cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>) => {
      if (!usuario) return;
      const actualizado = { ...usuario, ...cambios };
      actualizarCuenta(usuario.email, actualizado);
      sesionGuardada.actualizarUsuario(actualizado);
      setUsuario(actualizado);
    },
    [usuario],
  );

  const eliminarCuenta = useCallback(() => {
    if (usuario) borrarCuenta(usuario.email);
    olvidarSesion();
  }, [usuario, olvidarSesion]);

  const valor = useMemo(
    () => ({
      usuario,
      invitado,
      sesionCaducada,
      entrarComoInvitado,
      iniciarSesion,
      registrarse,
      guardarPerfil,
      cerrarSesion: olvidarSesion,
      eliminarCuenta,
    }),
    [usuario, invitado, sesionCaducada, entrarComoInvitado, iniciarSesion, registrarse, guardarPerfil, eliminarCuenta, olvidarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}
