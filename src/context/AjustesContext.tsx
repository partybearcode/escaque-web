import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { JuegoPiezas } from '@/components/board/juegosPiezas';
import type { TemaTablero } from '@/components/board/temasTablero';

export type Velocidad = 'lenta' | 'normal' | 'rapida';

export interface Ajustes {
  modoOscuro: boolean;
  textoGrande: boolean;
  lectorTablero: boolean;
  reducirAnimaciones: boolean;
  sonido: boolean;
  vibracion: boolean;
  temaTablero: TemaTablero;
  piezas: JuegoPiezas;
  coordenadas: boolean;
  mostrarJugadas: boolean;
  velocidad: Velocidad;
  siguienteAutomatico: boolean;
}

interface AjustesContextValue {
  ajustes: Ajustes;
  cambiarAjuste<K extends keyof Ajustes>(clave: K, valor: Ajustes[K]): void;
  alternarModoOscuro(): void;
  restablecer(): void;
}

const AjustesContext = createContext<AjustesContextValue | null>(null);
const CLAVE = 'escaque.ajustes';

function ajustesDelSistema(): Ajustes {
  return {
    modoOscuro: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    textoGrande: false,
    lectorTablero: false,
    reducirAnimaciones: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    sonido: true,
    vibracion: true,
    temaTablero: 'escaque',
    piezas: 'clasicas',
    coordenadas: true,
    mostrarJugadas: true,
    velocidad: 'normal',
    siguienteAutomatico: false,
  };
}

function ajustesIniciales(): Ajustes {
  const sistema = ajustesDelSistema();
  try {
    return { ...sistema, ...(JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Partial<Ajustes>) };
  } catch {
    return sistema;
  }
}

export function AjustesProvider({ children }: { children: ReactNode }) {
  const [ajustes, setAjustes] = useState<Ajustes>(ajustesIniciales);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.theme = ajustes.modoOscuro ? 'dark' : 'light';
    html.dataset.texto = ajustes.textoGrande ? 'grande' : 'normal';
    html.dataset.animaciones = ajustes.reducirAnimaciones ? 'reducidas' : 'normales';
    try {
      localStorage.setItem(CLAVE, JSON.stringify(ajustes));
    } catch {
      return;
    }
  }, [ajustes]);

  const cambiarAjuste = useCallback(<K extends keyof Ajustes>(clave: K, valor: Ajustes[K]) => {
    setAjustes((actuales) => ({ ...actuales, [clave]: valor }));
  }, []);

  const alternarModoOscuro = useCallback(() => {
    setAjustes((actuales) => ({ ...actuales, modoOscuro: !actuales.modoOscuro }));
  }, []);

  const restablecer = useCallback(() => setAjustes(ajustesDelSistema()), []);

  const valor = useMemo(() => ({ ajustes, cambiarAjuste, alternarModoOscuro, restablecer }), [ajustes, cambiarAjuste, alternarModoOscuro, restablecer]);

  return <AjustesContext.Provider value={valor}>{children}</AjustesContext.Provider>;
}

export function useAjustes(): AjustesContextValue {
  const contexto = useContext(AjustesContext);
  if (!contexto) throw new Error('useAjustes debe usarse dentro de AjustesProvider');
  return contexto;
}

export function useTemaTablero(): TemaTablero {
  return useContext(AjustesContext)?.ajustes.temaTablero ?? 'escaque';
}

export function useJuegoPiezas(): JuegoPiezas {
  return useContext(AjustesContext)?.ajustes.piezas ?? 'clasicas';
}
