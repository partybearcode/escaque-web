import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Dificultad, Usuario } from '@/types';
import { actualizarCuenta, borrarCuenta, comprobarCredenciales, crearCuenta, sesion } from '@/utils/cuentasLocales';

export interface DatosRegistro {
  nombreUsuario: string;
  email: string;
  contrasena: string;
  nivelElegido: Dificultad;
}

interface AuthContextValue {
  usuario: Usuario | null;
  invitado: boolean;
  entrarComoInvitado(): void;
  iniciarSesion(email: string, contrasena: string, recordar: boolean): Promise<void>;
  registrarse(datos: DatosRegistro): Promise<void>;
  guardarPerfil(cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>): void;
  cerrarSesion(): void;
  eliminarCuenta(): void;
}

const CLAVE_INVITADO = 'escaque.invitado';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => sesion.leer());
  const [invitado, setInvitado] = useState(() => localStorage.getItem(CLAVE_INVITADO) === 'si');

  const entrarComoInvitado = useCallback(() => {
    localStorage.setItem(CLAVE_INVITADO, 'si');
    setInvitado(true);
  }, []);

  const iniciarSesion = useCallback(async (email: string, contrasena: string, recordar: boolean) => {
    const encontrado = await comprobarCredenciales(email, contrasena);
    sesion.guardar(encontrado, recordar);
    setUsuario(encontrado);
  }, []);

  const registrarse = useCallback(async ({ contrasena, ...datos }: DatosRegistro) => {
    const nuevo = await crearCuenta(datos, contrasena);
    sesion.guardar(nuevo, true);
    setUsuario(nuevo);
  }, []);

  const guardarPerfil = useCallback(
    (cambios: Pick<Usuario, 'nombreUsuario' | 'email' | 'nivelElegido'>) => {
      if (!usuario) return;
      const actualizado = { ...usuario, ...cambios };
      actualizarCuenta(usuario.email, actualizado);
      sesion.actualizar(actualizado);
      setUsuario(actualizado);
    },
    [usuario],
  );

  const cerrarSesion = useCallback(() => {
    sesion.borrar();
    localStorage.removeItem(CLAVE_INVITADO);
    setInvitado(false);
    setUsuario(null);
  }, []);

  const eliminarCuenta = useCallback(() => {
    if (usuario) borrarCuenta(usuario.email);
    sesion.borrar();
    localStorage.removeItem(CLAVE_INVITADO);
    setInvitado(false);
    setUsuario(null);
  }, [usuario]);

  const valor = useMemo(
    () => ({ usuario, invitado, entrarComoInvitado, iniciarSesion, registrarse, guardarPerfil, cerrarSesion, eliminarCuenta }),
    [usuario, invitado, entrarComoInvitado, iniciarSesion, registrarse, guardarPerfil, cerrarSesion, eliminarCuenta],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}
