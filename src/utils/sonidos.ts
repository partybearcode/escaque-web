import type { Move } from 'chess.js';

export type Sonido = 'mover' | 'capturar' | 'enrocar' | 'jaque' | 'fallo' | 'acierto' | 'pista';

interface Nota {
  frecuencia: number;
  inicio: number;
  duracion: number;
  volumen: number;
  forma: OscillatorType;
}

const NOTAS: Record<Sonido, Nota[]> = {
  mover: [{ frecuencia: 520, inicio: 0, duracion: 0.09, volumen: 0.4, forma: 'triangle' }],
  capturar: [
    { frecuencia: 420, inicio: 0, duracion: 0.06, volumen: 0.42, forma: 'triangle' },
    { frecuencia: 300, inicio: 0.06, duracion: 0.09, volumen: 0.42, forma: 'triangle' },
  ],
  enrocar: [
    { frecuencia: 520, inicio: 0, duracion: 0.07, volumen: 0.4, forma: 'triangle' },
    { frecuencia: 520, inicio: 0.09, duracion: 0.09, volumen: 0.4, forma: 'triangle' },
  ],
  jaque: [
    { frecuencia: 660, inicio: 0, duracion: 0.07, volumen: 0.36, forma: 'triangle' },
    { frecuencia: 880, inicio: 0.07, duracion: 0.14, volumen: 0.36, forma: 'triangle' },
  ],
  fallo: [
    { frecuencia: 220, inicio: 0, duracion: 0.12, volumen: 0.28, forma: 'sawtooth' },
    { frecuencia: 165, inicio: 0.12, duracion: 0.2, volumen: 0.28, forma: 'sawtooth' },
  ],
  acierto: [
    { frecuencia: 523, inicio: 0, duracion: 0.12, volumen: 0.32, forma: 'sine' },
    { frecuencia: 659, inicio: 0.1, duracion: 0.12, volumen: 0.32, forma: 'sine' },
    { frecuencia: 784, inicio: 0.2, duracion: 0.25, volumen: 0.32, forma: 'sine' },
  ],
  pista: [{ frecuencia: 880, inicio: 0, duracion: 0.15, volumen: 0.3, forma: 'sine' }],
};

let contexto: AudioContext | null = null;
let vozEspanol: SpeechSynthesisVoice | null = null;
let fraseActual: SpeechSynthesisUtterance | null = null;

function crearContexto(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Clase = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Clase) return null;
  contexto ??= new Clase();
  return contexto;
}

function elegirVoz() {
  const voces = window.speechSynthesis.getVoices();
  vozEspanol = voces.find((voz) => voz.lang === 'es-ES') ?? voces.find((voz) => voz.lang.startsWith('es')) ?? null;
}

function tocar(ctx: AudioContext, sonido: Sonido) {
  const ahora = ctx.currentTime + 0.02;
  for (const nota of NOTAS[sonido]) {
    const oscilador = ctx.createOscillator();
    const ganancia = ctx.createGain();
    oscilador.type = nota.forma;
    oscilador.frequency.value = nota.frecuencia;
    ganancia.gain.setValueAtTime(0.001, ahora);
    ganancia.gain.setValueAtTime(nota.volumen, ahora + nota.inicio);
    ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + nota.inicio + nota.duracion);
    oscilador.connect(ganancia).connect(ctx.destination);
    oscilador.start(ahora + nota.inicio);
    oscilador.stop(ahora + nota.inicio + nota.duracion + 0.02);
  }
}

export function activarSonidos() {
  if (typeof window === 'undefined') return;
  const desbloquear = () => {
    const ctx = crearContexto();
    if (ctx?.state === 'suspended') void ctx.resume();
  };
  window.addEventListener('pointerdown', desbloquear, { once: true });
  window.addEventListener('keydown', desbloquear, { once: true });
  if ('speechSynthesis' in window) {
    elegirVoz();
    window.speechSynthesis.addEventListener('voiceschanged', elegirVoz);
  }
}

export function reproducir(sonido: Sonido) {
  const ctx = crearContexto();
  if (!ctx) return;
  if (ctx.state === 'running') {
    tocar(ctx, sonido);
    return;
  }
  ctx
    .resume()
    .then(() => tocar(ctx, sonido))
    .catch(() => undefined);
}

export function sonidoDeJugada(movimiento: Move): Sonido {
  if (movimiento.san.includes('+') || movimiento.san.includes('#')) return 'jaque';
  if (movimiento.captured) return 'capturar';
  if (movimiento.san.startsWith('O-O')) return 'enrocar';
  return 'mover';
}

export function vibrar(patron: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(patron);
}

export function decir(texto: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const sintesis = window.speechSynthesis;
  if (!vozEspanol) elegirVoz();
  if (sintesis.speaking || sintesis.pending) sintesis.cancel();
  const frase = new SpeechSynthesisUtterance(texto);
  frase.lang = vozEspanol?.lang ?? 'es-ES';
  if (vozEspanol) frase.voice = vozEspanol;
  frase.rate = 1.05;
  fraseActual = frase;
  window.setTimeout(() => {
    if (fraseActual !== frase) return;
    sintesis.resume();
    sintesis.speak(frase);
  }, 60);
}
