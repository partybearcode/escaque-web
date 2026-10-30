import { useState, type ChangeEvent, type FormEvent } from 'react';

export type Errores<T> = Partial<Record<keyof T, string>>;
type Validador<T> = (valores: T) => Errores<T>;
type Mascara<T> = Partial<{ [K in keyof T]: (valor: string) => string }>;

interface Opciones<T> {
  inicial: T;
  validar: Validador<T>;
  mascaras?: Mascara<T>;
  alEnviar(valores: T): Promise<void> | void;
}

export function useForm<T extends Record<string, string | boolean>>({ inicial, validar, mascaras = {}, alEnviar }: Opciones<T>) {
  const [valores, setValores] = useState<T>(inicial);
  const [tocados, setTocados] = useState<Partial<Record<keyof T, boolean>>>({});
  const [erroresServidor, setErroresServidor] = useState<Errores<T>>({});
  const [enviando, setEnviando] = useState(false);
  const [intentoEnvio, setIntentoEnvio] = useState(false);

  const erroresLocales = validar(valores);
  const esValido = Object.keys(erroresLocales).length === 0;

  function cambiar(evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, type, value } = evento.target;
    const campo = name as keyof T;
    const mascara = mascaras[campo];
    const nuevo = type === 'checkbox' ? (evento.target as HTMLInputElement).checked : mascara ? mascara(value) : value;
    setValores((actual) => ({ ...actual, [campo]: nuevo }));
    setErroresServidor((actual) => ({ ...actual, [campo]: undefined }));
  }

  function salir(evento: { target: { name: string } }) {
    setTocados((actual) => ({ ...actual, [evento.target.name]: true }));
  }

  function errorDe(campo: keyof T): string | undefined {
    if (erroresServidor[campo]) return erroresServidor[campo];
    return tocados[campo] || intentoEnvio ? erroresLocales[campo] : undefined;
  }

  function esCorrecto(campo: keyof T): boolean {
    return Boolean(tocados[campo] && valores[campo] && !erroresLocales[campo] && !erroresServidor[campo]);
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setIntentoEnvio(true);
    if (!esValido) return;
    setEnviando(true);
    try {
      await alEnviar(valores);
    } finally {
      setEnviando(false);
    }
  }

  function reiniciar() {
    setValores(inicial);
    setTocados({});
    setErroresServidor({});
    setIntentoEnvio(false);
  }

  const numErrores = intentoEnvio ? Object.keys(erroresLocales).length : 0;

  return {
    valores,
    setValores,
    cambiar,
    salir,
    errorDe,
    esCorrecto,
    enviar,
    enviando,
    esValido,
    numErrores,
    setErroresServidor,
    reiniciar,
  };
}
