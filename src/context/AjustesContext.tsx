import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface Ajustes {
  modoOscuro: boolean;
  textoGrande: boolean;
  reducirAnimaciones: boolean;
}

interface AjustesContextValue {
  ajustes: Ajustes;
  cambiarAjuste(clave: keyof Ajustes, valor: boolean): void;
  alternarModoOscuro(): void;
}

const AjustesContext = createContext<AjustesContextValue | null>(null);
const CLAVE = 'escaque.ajustes';

function ajustesIniciales(): Ajustes {
  const sistema: Ajustes = {
    modoOscuro: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    textoGrande: false,
    reducirAnimaciones: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  };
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
    localStorage.setItem(CLAVE, JSON.stringify(ajustes));
  }, [ajustes]);

  const cambiarAjuste = useCallback((clave: keyof Ajustes, valor: boolean) => {
    setAjustes((actuales) => ({ ...actuales, [clave]: valor }));
  }, []);

  const alternarModoOscuro = useCallback(() => {
    setAjustes((actuales) => ({ ...actuales, modoOscuro: !actuales.modoOscuro }));
  }, []);

  const valor = useMemo(() => ({ ajustes, cambiarAjuste, alternarModoOscuro }), [ajustes, cambiarAjuste, alternarModoOscuro]);

  return <AjustesContext.Provider value={valor}>{children}</AjustesContext.Provider>;
}

export function useAjustes(): AjustesContextValue {
  const contexto = useContext(AjustesContext);
  if (!contexto) throw new Error('useAjustes debe usarse dentro de AjustesProvider');
  return contexto;
}
