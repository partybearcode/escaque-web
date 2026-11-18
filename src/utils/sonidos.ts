import type { Move } from 'chess.js';

export type Sonido = 'mover' | 'capturar' | 'enrocar' | 'jaque' | 'fallo' | 'acierto' | 'pista' | 'inicio' | 'final';

interface Nota {
  frecuencia: number;
  inicio: number;
  duracion: number;
  volumen: number;
  forma: OscillatorType;
}

interface Golpe {
  inicio: number;
  volumen: number;
  tono: number;
}

const GOLPES: Partial<Record<Sonido, Golpe[]>> = {
  mover: [{ inicio: 0, volumen: 0.9, tono: 1 }],
  capturar: [
    { inicio: 0, volumen: 0.6, tono: 1.3 },
    { inicio: 0.045, volumen: 1, tono: 0.8 },
  ],
  enrocar: [
    { inicio: 0, volumen: 0.8, tono: 1 },
    { inicio: 0.12, volumen: 0.8, tono: 0.9 },
  ],
  jaque: [{ inicio: 0, volumen: 0.9, tono: 1 }],
};

const NOTAS: Partial<Record<Sonido, Nota[]>> = {
  jaque: [{ frecuencia: 988, inicio: 0.03, duracion: 0.16, volumen: 0.16, forma: 'sine' }],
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
  inicio: [
    { frecuencia: 523, inicio: 0, duracion: 0.12, volumen: 0.24, forma: 'sine' },
    { frecuencia: 784, inicio: 0.12, duracion: 0.22, volumen: 0.24, forma: 'sine' },
  ],
  final: [
    { frecuencia: 784, inicio: 0, duracion: 0.14, volumen: 0.24, forma: 'sine' },
    { frecuencia: 659, inicio: 0.14, duracion: 0.14, volumen: 0.24, forma: 'sine' },
    { frecuencia: 523, inicio: 0.28, duracion: 0.3, volumen: 0.24, forma: 'sine' },
  ],
};

let contexto: AudioContext | null = null;
let ruido: AudioBuffer | null = null;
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

function ruidoCorto(ctx: AudioContext): AudioBuffer {
  if (ruido?.sampleRate === ctx.sampleRate) return ruido;
  const largo = Math.floor(ctx.sampleRate * 0.06);
  ruido = ctx.createBuffer(1, largo, ctx.sampleRate);
  const datos = ruido.getChannelData(0);
  for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 4;
  return ruido;
}

function golpear(ctx: AudioContext, momento: number, { volumen, tono }: Golpe) {
  const chasquido = ctx.createBufferSource();
  const filtro = ctx.createBiquadFilter();
  const gananciaChasquido = ctx.createGain();
  chasquido.buffer = ruidoCorto(ctx);
  filtro.type = 'bandpass';
  filtro.frequency.value = 1500 * tono;
  filtro.Q.value = 1.3;
  gananciaChasquido.gain.value = 1.6 * volumen;
  chasquido.connect(filtro).connect(gananciaChasquido).connect(ctx.destination);
  chasquido.start(momento);

  const cuerpo = ctx.createOscillator();
  const gananciaCuerpo = ctx.createGain();
  cuerpo.type = 'sine';
  cuerpo.frequency.setValueAtTime(240 * tono, momento);
  cuerpo.frequency.exponentialRampToValueAtTime(110 * tono, momento + 0.06);
  gananciaCuerpo.gain.setValueAtTime(0.4 * volumen, momento);
  gananciaCuerpo.gain.exponentialRampToValueAtTime(0.001, momento + 0.08);
  cuerpo.connect(gananciaCuerpo).connect(ctx.destination);
  cuerpo.start(momento);
  cuerpo.stop(momento + 0.09);
}

function tocar(ctx: AudioContext, sonido: Sonido) {
  const ahora = ctx.currentTime + 0.02;
  for (const golpe of GOLPES[sonido] ?? []) golpear(ctx, ahora + golpe.inicio, golpe);
  for (const nota of NOTAS[sonido] ?? []) {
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
