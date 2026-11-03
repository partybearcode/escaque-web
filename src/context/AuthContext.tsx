import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import * as auth from '@/services/authService';
import { sesionGuardada } from '@/services/sesionGuardada';
import type { Usuario } from '@/types';
import { actualizarCuenta, borrarCuenta } from '@/utils/cuentasLocales';

interface AuthContextValue {
  usuario: Usuario | null;
  invitado: boolean;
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

  const olvidarSesion = useCallback(() => {
    sesionGuardada.borrar();
    localStorage.removeItem(CLAVE_INVITADO);
    setInvitado(false);
    setUsuario(null);
  }, []);

  const entrarComoInvitado = useCallback(() => {
    localStorage.setItem(CLAVE_INVITADO, 'si');
    setInvitado(true);
  }, []);

  const empezarSesion = useCallback(({ token, usuario: nuevo }: auth.Acceso, recordar: boolean) => {
    sesionGuardada.guardar(token, nuevo, recordar);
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
      entrarComoInvitado,
      iniciarSesion,
      registrarse,
      guardarPerfil,
      cerrarSesion: olvidarSesion,
      eliminarCuenta,
    }),
    [usuario, invitado, entrarComoInvitado, iniciarSesion, registrarse, guardarPerfil, eliminarCuenta, olvidarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}
