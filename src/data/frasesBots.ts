import type { Rival } from './rivales';

export type MomentoFrase =
  | 'inicio'
  | 'jaqueDado'
  | 'jaqueRecibido'
  | 'capturaRival'
  | 'capturaJugador'
  | 'errorJugador'
  | 'buenaJugador'
  | 'ganaRival'
  | 'ganaJugador'
  | 'tablas'
  | 'deshacer';

type Caracter = 'aprendiz' | 'club' | 'experto' | 'motor';

const FRASES: Record<Caracter, Record<MomentoFrase, string[]>> = {
  aprendiz: {
    inicio: ['¡Hola! Todavía me estoy aprendiendo los movimientos.', '¡Vamos a jugar! Seguro que me ganas.', 'Me encanta el ajedrez. ¡Suerte!'],
    jaqueDado: ['¡Jaque! Creo que así se dice.', '¡Jaque! ¿Lo he hecho bien?'],
    jaqueRecibido: ['¡Uy, mi rey!', '¿Y ahora dónde pongo el rey?'],
    capturaRival: ['¡Me la llevo!', 'Esta pieza es mía.'],
    capturaJugador: ['¡Oh, no, mi pieza!', 'No la había visto.'],
    errorJugador: ['Creo que eso no era buena idea.', '¿Seguro que querías jugar eso?'],
    buenaJugador: ['¡Qué buena jugada!', 'Me has sorprendido.'],
    ganaRival: ['¡He ganado! No me lo creo.', '¡Qué suerte he tenido!'],
    ganaJugador: ['¡Muy bien jugado! La próxima te gano.', 'Me has dado una lección. ¡Enhorabuena!'],
    tablas: ['Tablas. ¡Qué partida más igualada!'],
    deshacer: ['Vale, te dejo repetir.', 'Sin problema, piénsalo otra vez.'],
  },
  club: {
    inicio: ['Buena suerte. Yo juego en el club los jueves.', '¡A ver qué tal se te da! Voy a por todas.'],
    jaqueDado: ['Jaque. Cuidado con tu rey.', 'Jaque. A ver cómo sales de esta.'],
    jaqueRecibido: ['Buen jaque, no lo esperaba.', 'Vale, me toca defender.'],
    capturaRival: ['Gracias por la pieza.', 'Esa pieza se había quedado sola.'],
    capturaJugador: ['Bien visto, se me había escapado.', 'Me has pillado.'],
    errorJugador: ['Creo que ahí se te ha escapado algo.', 'Esa jugada me viene muy bien.'],
    buenaJugador: ['Buena jugada, la tenías preparada.', 'Muy precisa esa.'],
    ganaRival: ['Buena partida. Repasa las últimas jugadas.', 'He tenido un buen día. ¿Revancha?'],
    ganaJugador: ['Enhorabuena, has jugado muy bien.', 'Me rindo ante tu juego. ¡Felicidades!'],
    tablas: ['Tablas justas, buena partida.'],
    deshacer: ['De acuerdo, una vez más.', 'Te dejo pensarlo de nuevo.'],
  },
  experto: {
    inicio: ['Te espera una partida seria. Concéntrate.', 'Muéstrame tu mejor ajedrez.'],
    jaqueDado: ['Jaque. La iniciativa es mía.', 'Jaque. Tu rey está muy expuesto.'],
    jaqueRecibido: ['Interesante, pero lo tengo controlado.', 'Un jaque no siempre es un ataque.'],
    capturaRival: ['Material es material.', 'Esa pieza no estaba bien defendida.'],
    capturaJugador: ['Lo tenía calculado.', 'Un cambio que me conviene.'],
    errorJugador: ['Imprecisión. Voy a aprovecharla.', 'Eso te va a costar caro.'],
    buenaJugador: ['Jugada de maestro.', 'No está nada mal.'],
    ganaRival: ['Partida terminada. Analízala con calma.', 'Has resistido bien. Sigue entrenando.'],
    ganaJugador: ['Impresionante. Me has superado.', 'Gran partida. Te has ganado mi respeto.'],
    tablas: ['Tablas. Ninguno ha cometido errores graves.'],
    deshacer: ['Una segunda oportunidad. Úsala bien.', 'Bien, vuelve a calcular.'],
  },
  motor: {
    inicio: ['Motor listo. Calculando millones de posiciones.', 'Inicio de la partida. Buena suerte, humano.'],
    jaqueDado: ['Jaque. Línea forzada encontrada.', 'Jaque calculado.'],
    jaqueRecibido: ['Jaque registrado. Evaluación sin cambios.', 'Defensa encontrada.'],
    capturaRival: ['Pieza capturada. Evaluación a mi favor.', 'Material ganado.'],
    capturaJugador: ['Captura prevista en el cálculo.', 'Intercambio aceptado.'],
    errorJugador: ['Error detectado. Ventaja aumentada.', 'Esa jugada pierde valor.'],
    buenaJugador: ['Jugada precisa. Coincide con mi cálculo.', 'Has encontrado la mejor jugada.'],
    ganaRival: ['Fin de la partida. Victoria del motor.', 'Cálculo completado. Revancha disponible.'],
    ganaJugador: ['Resultado inesperado. Enhorabuena.', 'Has vencido al motor. Impresionante.'],
    tablas: ['Tablas. Posición igualada.'],
    deshacer: ['Jugada retirada. Recalculando.', 'Volviendo a la posición anterior.'],
  },
};

function caracterDe(rival: Rival): Caracter {
  if (rival.motor === 'stockfish') return 'motor';
  if (rival.elo <= 1000) return 'aprendiz';
  if (rival.elo <= 1600) return 'club';
  return 'experto';
}

export function fraseDelRival(rival: Rival, momento: MomentoFrase, azar: () => number = Math.random): string {
  const frases = FRASES[caracterDe(rival)][momento];
  return frases[Math.floor(azar() * frases.length)];
}
