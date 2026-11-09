import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { alCaducarSesion, ErrorApi } from '@/services/api';
import * as auth from '@/services/authService';
import { sesionGuardada } from '@/services/sesionGuardada';
import * as usuarios from '@/services/usuarioService';
import type { Usuario } from '@/types';

interface AuthContextValue {
  usuario: Usuario | null;
  invitado: boolean;
  sesionCaducada: boolean;
  entrarComoInvitado(): void;
  iniciarSesion(email: string, contrasena: string, recordar: boolean): Promise<Usuario>;
  registrarse(datos: auth.DatosRegistro): Promise<Usuario>;
  guardarPerfil(cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>): Promise<void>;
  actualizarMarcador(marcador: Pick<Usuario, 'rating' | 'racha'>): void;
  cerrarSesion(): void;
  eliminarCuenta(): Promise<void>;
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

  const guardarPerfil = useCallback(async (cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>) => {
    const actualizado = await usuarios.actualizarPerfil(cambios);
    sesionGuardada.actualizarUsuario(actualizado);
    setUsuario(actualizado);
  }, []);

  const actualizarMarcador = useCallback((marcador: Pick<Usuario, 'rating' | 'racha'>) => {
    setUsuario((actual) => {
      if (!actual) return actual;
      const nuevo = { ...actual, ...marcador };
      sesionGuardada.actualizarUsuario(nuevo);
      return nuevo;
    });
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      invitado,
      sesionCaducada,
      entrarComoInvitado,
      iniciarSesion,
      registrarse,
      guardarPerfil,
      actualizarMarcador,
      cerrarSesion: olvidarSesion,
      eliminarCuenta: usuarios.eliminarCuenta,
    }),
    [usuario, invitado, sesionCaducada, entrarComoInvitado, iniciarSesion, registrarse, guardarPerfil, actualizarMarcador, olvidarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}
