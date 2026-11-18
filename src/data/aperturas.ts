const APERTURAS: [string, string][] = [
  ['e4', 'Apertura de peón de rey'],
  ['d4', 'Apertura de peón de dama'],
  ['c4', 'Apertura inglesa'],
  ['Nf3', 'Apertura Réti'],
  ['f4', 'Apertura Bird'],
  ['b3', 'Apertura Larsen'],
  ['e4 c5', 'Defensa siciliana'],
  ['e4 c5 c3', 'Defensa siciliana, variante Alapin'],
  ['e4 c5 Nc3', 'Defensa siciliana cerrada'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Defensa siciliana, variante Najdorf'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Defensa siciliana, variante del dragón'],
  ['e4 e6', 'Defensa francesa'],
  ['e4 e6 d4 d5 e5', 'Defensa francesa, variante del avance'],
  ['e4 e6 d4 d5 exd5', 'Defensa francesa, variante del cambio'],
  ['e4 e6 d4 d5 Nd2', 'Defensa francesa, variante Tarrasch'],
  ['e4 e6 d4 d5 Nc3 Bb4', 'Defensa francesa, variante Winawer'],
  ['e4 c6', 'Defensa Caro-Kann'],
  ['e4 c6 d4 d5 e5', 'Defensa Caro-Kann, variante del avance'],
  ['e4 d5', 'Defensa escandinava'],
  ['e4 d6', 'Defensa Pirc'],
  ['e4 g6', 'Defensa moderna'],
  ['e4 Nf6', 'Defensa Alekhine'],
  ['e4 e5 Nf3', 'Apertura de caballo de rey'],
  ['e4 e5 Nf3 Nc6 Bb5', 'Apertura española'],
  ['e4 e5 Nf3 Nc6 Bb5 Nf6', 'Apertura española, defensa berlinesa'],
  ['e4 e5 Nf3 Nc6 Bc4', 'Apertura italiana'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Giuoco piano'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'Gambito Evans'],
  ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Defensa de los dos caballos'],
  ['e4 e5 Nf3 Nc6 d4', 'Apertura escocesa'],
  ['e4 e5 Nf3 Nc6 Nc3 Nf6', 'Apertura de los cuatro caballos'],
  ['e4 e5 Nf3 Nf6', 'Defensa Petrov'],
  ['e4 e5 Nf3 d6', 'Defensa Philidor'],
  ['e4 e5 f4', 'Gambito de rey'],
  ['e4 e5 Nc3', 'Apertura vienesa'],
  ['e4 e5 Bc4', 'Apertura de alfil'],
  ['e4 e5 d4', 'Apertura del centro'],
  ['e4 e5 Qh5', 'Ataque Parham'],
  ['d4 d5 c4', 'Gambito de dama'],
  ['d4 d5 c4 dxc4', 'Gambito de dama aceptado'],
  ['d4 d5 c4 e6', 'Gambito de dama rehusado'],
  ['d4 d5 c4 c6', 'Defensa eslava'],
  ['d4 d5 e4', 'Gambito Blackmar-Diemer'],
  ['d4 d5 Bf4', 'Sistema Londres'],
  ['d4 d5 Nf3 Nf6 Bf4', 'Sistema Londres'],
  ['d4 Nf6 Bf4', 'Sistema Londres'],
  ['d4 Nf6', 'Defensa india'],
  ['d4 Nf6 c4 g6', 'Defensa india de rey'],
  ['d4 Nf6 c4 g6 Nc3 d5', 'Defensa Grünfeld'],
  ['d4 Nf6 c4 e6 Nc3 Bb4', 'Defensa nimzoindia'],
  ['d4 Nf6 c4 e6 Nf3 b6', 'Defensa india de dama'],
  ['d4 Nf6 c4 e6 g3', 'Apertura catalana'],
  ['d4 Nf6 c4 c5', 'Defensa Benoni'],
  ['d4 Nf6 c4 c5 d5 b5', 'Gambito Benko'],
  ['d4 f5', 'Defensa holandesa'],
];

export function nombreDeApertura(jugadas: string[]): string | null {
  const partida = jugadas.map((jugada) => jugada.replace(/[+#]/g, '')).join(' ');
  let mejor: string | null = null;
  let largo = 0;
  for (const [linea, nombre] of APERTURAS) {
    const encaja = partida === linea || partida.startsWith(`${linea} `);
    if (encaja && linea.length > largo) {
      mejor = nombre;
      largo = linea.length;
    }
  }
  return mejor;
}
