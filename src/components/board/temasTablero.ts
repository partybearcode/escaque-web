export type TemaTablero = 'escaque' | 'madera' | 'azul' | 'gris' | 'contraste';

interface ColoresTema {
  nombre: string;
  claras: string;
  oscuras: string;
}

export const TEMAS_TABLERO: Record<TemaTablero, ColoresTema> = {
  escaque: { nombre: 'Escaque', claras: '#ede6d3', oscuras: '#4c9b78' },
  madera: { nombre: 'Madera', claras: '#f0d9b5', oscuras: '#b58863' },
  azul: { nombre: 'Azul', claras: '#dee3e6', oscuras: '#7b97a8' },
  gris: { nombre: 'Gris', claras: '#e9e9e4', oscuras: '#8c8f8a' },
  contraste: { nombre: 'Alto contraste', claras: '#ffffff', oscuras: '#2e5a48' },
};

export const MARCAS_TABLERO = {
  seleccion: 'rgb(227 179 65 / 75%)',
  ultimaJugada: 'rgb(227 179 65 / 45%)',
  pista: 'rgb(227 179 65 / 85%)',
  fallo: 'rgb(214 69 56 / 70%)',
  acierto: 'rgb(120 220 160 / 90%)',
  jaque: 'radial-gradient(circle, rgb(230 40 30 / 95%) 0%, rgb(230 40 30 / 55%) 40%, transparent 72%)',
  punto: 'radial-gradient(circle, rgb(19 38 31 / 38%) 21%, transparent 23%)',
  captura: 'radial-gradient(transparent 0%, transparent 79%, rgb(19 38 31 / 42%) 80%)',
  marcoCaptura: 'inset 0 0 0 4px rgb(214 69 56 / 90%)',
  fondoCaptura: 'rgb(214 69 56 / 28%)',
  encima: 'inset 0 0 0 4px rgb(255 255 255 / 70%)',
  flecha: 'rgb(214 150 20 / 90%)',
};

export function estilosTema(tema: TemaTablero) {
  const colores = TEMAS_TABLERO[tema] ?? TEMAS_TABLERO.escaque;
  return {
    claras: { backgroundColor: colores.claras },
    oscuras: { backgroundColor: colores.oscuras },
  };
}
