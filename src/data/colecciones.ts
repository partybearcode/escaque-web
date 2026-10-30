import type { Coleccion, Puzzle, Tema } from '@/types';

export const TEMAS: Tema[] = [
  { codigo: 'mate_en_1', nombre: 'Mate en 1' },
  { codigo: 'mate_en_2', nombre: 'Mate en 2' },
  { codigo: 'mate_en_3', nombre: 'Mate en 3' },
  { codigo: 'mate_largo', nombre: 'Mate en 4 o más' },
  { codigo: 'ganar_material', nombre: 'Ganar material' },
];

export const COLECCIONES: Coleccion[] = [
  {
    id: 1,
    nombre: 'Mates en 1',
    descripcion: 'Remates de una sola jugada para empezar a ver el golpe final.',
    tema: 'mate_en_1',
    dificultad: 'facil',
    numPuzzles: 130,
    puzzles: [
      { fen: 'rnbqkbnr/ppppp2p/8/5pp1/4P3/2N5/PPPP1PPP/R1BQKBNR w - - 0 1', solucion: 'd1h5' },
      { fen: '3r1r1k/ppp2p1p/2n2p2/8/2B4B/7q/PP3P1P/3R2RK w - - 0 1', solucion: 'h4f6' },
      { fen: '5rk1/5p1p/3p2p1/3Pb1P1/4P3/4Q2q/RP5N/6RK b - - 0 2', solucion: 'h3h2' },
      { fen: '2kr2nr/1pp1B1pp/p1p5/4p3/6q1/8/PP3PPP/RN1R2K1 w - - 0 1', solucion: 'd1d8' },
      { fen: '4kb1r/2r2ppp/p1p5/4pqB1/5P2/8/PPP3PP/2KR3R w - - 0 1', solucion: 'd1d8' },
      { fen: '5R2/pb1k3r/1prPq3/n1p1p1B1/2P1P3/P1P3P1/7P/3Q2K1 w - - 0 1', solucion: 'f8d8' }
    ]
  },
  {
    id: 2,
    nombre: 'Mate del pasillo',
    descripcion: 'La última fila mal protegida. Torres y damas que entran hasta el fondo.',
    tema: 'mate_en_1',
    dificultad: 'facil',
    numPuzzles: 24,
    puzzles: [
      { fen: '6rk/pp2R2p/5r2/3p4/8/2N2P2/PP5K/3Q4 b - - 0 2', solucion: 'f6h6' },
      { fen: '5r2/p4p1k/4p2B/4p3/2P4P/1q3r2/6Q1/7K w - - 0 1', solucion: 'g2g7' },
      { fen: '6k1/ppp3pp/8/8/6Q1/6PP/PP1qNr2/6KR b - - 0 2', solucion: 'd2e1' },
      { fen: '6k1/1p2p3/p2p2Pb/7p/4P3/2B5/qPPR1QP1/2K4R b - - 0 2', solucion: 'a2a1' },
      { fen: '4Q2r/pq5k/2p3p1/3pBp1p/8/3p2P1/PP2PP1P/6K1 w - - 0 1', solucion: 'e8h8' },
      { fen: '7k/p1q5/1p2pN1p/3b1p2/1b2pP2/3rB2P/P6K/6R1 w - - 0 1', solucion: 'g1g8' }
    ]
  },
  {
    id: 3,
    nombre: 'Mates en 2',
    descripcion: 'Una jugada de preparación y el remate. Busca jaques, capturas y amenazas.',
    tema: 'mate_en_2',
    dificultad: 'media',
    numPuzzles: 415,
    puzzles: [
      { fen: 'r4rk1/ppqb2pp/2nbp3/3p4/2pP2n1/P1P2N1P/1P1N1PP1/R1BQRBK1 b - - 0 2', solucion: 'd6h2 f3h2 c7h2' },
      { fen: '8/8/RR3pkp/3n2p1/8/5P2/PP3PKP/2r5 b - - 0 2', solucion: 'd5f4 g2g3 c1g1' },
      { fen: '1r4qk/3b1Q1p/1r2p3/3pP3/2pN4/Pp6/1P5P/1K4R1 w - - 0 1', solucion: 'f7f6 g8g7 f6g7' },
      { fen: '5k2/B1R2ppp/4p3/pP1r4/PbR2P2/4KP2/4P2r/8 b - - 0 2', solucion: 'b4d2 e3e4 f7f5' },
      { fen: 'r1bk1bnr/3npppp/pp6/B2N4/2pN4/8/PP2PPPP/R3KB1R w - - 0 1', solucion: 'd4c6 d8e8 d5c7' },
      { fen: '4Rrk1/6pp/8/4pB2/1p2P3/3P2P1/2P2PKP/r1q5 w - - 0 1', solucion: 'f5e6 g8h8 e8f8' }
    ]
  },
  {
    id: 4,
    nombre: 'Sacrificios de dama',
    descripcion: 'Entrega la pieza más valiosa para abrir el camino al rey rival.',
    tema: 'mate_en_2',
    dificultad: 'media',
    numPuzzles: 36,
    puzzles: [
      { fen: '3Q4/2p5/1p6/p1nPp2n/4Pp2/P1N2P2/1P3K1k/5b2 b - - 0 2', solucion: 'c5d3 f2f1 h5g3' },
      { fen: 'r2qb1n1/ppp4k/3p2pp/3N4/3BPQ2/8/PPP3PP/5RK1 w - - 0 1', solucion: 'f4f7 e8f7 f1f7' },
      { fen: 'r4knr/p3pBbp/b1ppP1p1/5p2/5N2/2q1B2Q/P1P2PPP/R4RK1 w - - 0 1', solucion: 'h3h7 h8h7 f4g6' },
      { fen: '5rk1/4P3/p5p1/1b4Np/7P/8/2q2PP1/Q5K1 w - - 0 1', solucion: 'a1h8 g8h8 e7f8q' },
      { fen: '2r2k1r/2pb1pp1/Q4q1p/3n4/Bp1P4/1P6/5PPP/R3R1K1 w - - 0 1', solucion: 'a6c8 d7c8 e1e8' },
      { fen: '7k/pp5p/2p1pr2/4b3/PP2P1P1/4R2P/2P1Q3/4q1NK b - - 0 2', solucion: 'f6f2 e2e1 f2h2' }
    ]
  },
  {
    id: 5,
    nombre: 'Mates en 3',
    descripcion: 'Combinaciones de tres jugadas en las que cada movimiento obliga al rival.',
    tema: 'mate_en_3',
    dificultad: 'dificil',
    numPuzzles: 238,
    puzzles: [
      { fen: '4r2k/2p1rb1p/P2p4/2p2Q2/3qP3/8/1PPN2R1/1K2R3 w - - 0 1', solucion: 'f5h7 h8h7 e1h1 f7h5 h1h5' },
      { fen: '2kr1b1r/1b1n1ppp/4pn2/2q5/2B5/1QP1N1B1/1P3PPP/R4RK1 w - - 0 1', solucion: 'a1a8 b7a8 c4a6 a8b7 b3b7' },
      { fen: 'r1b1r1k1/2p1bppp/3np3/1p1q2N1/p2P2PP/3B1N2/PPQ2P2/1K1R3R w - - 0 1', solucion: 'd3c4 d5c4 c2h7 g8f8 h7h8' },
      { fen: '7k/6p1/p3p2p/8/5P2/1PN1PqbP/P1Q3R1/7K b - - 0 2', solucion: 'f3f1 g2g1 f1h3 c2h2 h3h2' },
      { fen: '5k1r/1pp2p2/3q4/1p1p4/r5Pb/3PB3/PPP1N1P1/R2Q1RK1 b - - 0 2', solucion: 'd6h2 g1h2 h4f2 e3h6 h8h6' },
      { fen: '2r1kbnr/pp3ppp/2n1b3/1q1N2B1/1P2Q3/8/P4PPP/3RK1NR w - - 0 1', solucion: 'd5c7 c8c7 e4c6 b5c6 d1d8' }
    ]
  },
  {
    id: 6,
    nombre: 'Mates largos',
    descripcion: 'Secuencias de cuatro o más jugadas para entrenar el cálculo.',
    tema: 'mate_largo',
    dificultad: 'dificil',
    numPuzzles: 382,
    puzzles: [
      { fen: '1k6/5B2/1K3p2/5P2/1N6/8/8/8 w - - 0 1', solucion: 'f7e6 b8a8 e6d7 a8b8 b4a6 b8a8 d7c6' },
      { fen: '3r1rk1/ppp2ppp/2n2b2/8/2B2Q2/6Bq/PP3P1P/3R2RK w - - 0 1', solucion: 'f4f6 d8d1 f6g7 g8g7 g3e5 g7h6 e5g7 h6h5 c4e2 h5h4 g7f6' },
      { fen: '6k1/1bp3pp/1p1p4/p3p2r/P1P2r2/1P1Q1PqP/2PR2PB/5R1K b - - 0 2', solucion: 'h5h3 g2h3 f4f3 h2g3 f3f1 h1h2 f1h1' },
      { fen: 'Q2r2nr/1pkq1ppp/2pbp3/4n3/2pP1Bb1/2N3P1/PP2PPBP/R4RK1 w - - 0 1', solucion: 'c3b5 c7b6 a8a7 b6b5 a2a4 b5b4 a7b6' },
      { fen: 'rnb3kr/ppqn1ppp/4p3/3pP3/P2p2QP/B1P4R/2P2PP1/R3KBN1 w - - 0 1', solucion: 'g4g7 g8g7 h3g3 g7h6 a3c1 h6h5 f1e2 h5h4 c1g5' },
      { fen: 'r4rnk/1b1n1R1p/pp1q2p1/2pPp1Q1/2P1P3/2PB2N1/P5PP/1RB3K1 w - - 0 1', solucion: 'g3f5 d6c7 f7h7 h8h7 g5h4 g8h6 h4h6 h7g8 h6g7' }
    ]
  },
  {
    id: 7,
    nombre: 'Ganar material',
    descripcion: 'Clavadas, dobles ataques y descubiertas para quedarte con una pieza.',
    tema: 'ganar_material',
    dificultad: 'media',
    numPuzzles: 275,
    puzzles: [
      { fen: 'rnbqkb1r/pp2pp1p/2p3p1/3p4/4PPn1/3P1N2/PPPNB1PP/R1BQK2R b - - 0 2', solucion: 'g4e3' },
      { fen: '2r1kb1r/pp3ppp/2n1p1b1/1B1nNqB1/3P3Q/2N5/PP3PPP/R3K2R w - - 0 1', solucion: 'b5d3' },
      { fen: 'r1b1k2r/ppp2ppp/2nbpq2/8/3P4/3B1N2/PPP2PPP/R1BQK2R w - - 0 1', solucion: 'c1g5' },
      { fen: 'rnb2rk1/pppp1ppp/7n/b1qN4/2B1P3/1Q3N2/PB3PPP/R4RK1 w - - 0 1', solucion: 'b2a3' },
      { fen: 'r3kb1r/1pp2pp1/p1p5/4p2p/4P2q/3PBb1P/PPP2PP1/R1Q2RK1 w - - 0 1', solucion: 'e3g5' },
      { fen: '1r1q1rk1/1bp1bppp/2np1n2/1p2p3/3PP3/1BP2N2/1P2QPPP/RNB2RK1 w - - 0 1', solucion: 'd4d5' }
    ]
  },
  {
    id: 8,
    nombre: 'Dobles ataques',
    descripcion: 'Una sola jugada que amenaza dos cosas a la vez. El rival solo puede salvar una.',
    tema: 'ganar_material',
    dificultad: 'facil',
    numPuzzles: 40,
    puzzles: [
      { fen: '2bk2nr/p1p2ppp/2p5/2p5/2P1P3/2N5/Pr3PPP/R3KB1R w Q - 0 1', solucion: 'e1c1' },
      { fen: 'r1bqk1nr/ppp2pbp/2np2p1/3N4/3NP3/8/PPP2PPP/R1BQKB1R w - - 0 1', solucion: 'd4b5' },
      { fen: 'r1bqk2r/pppp1ppp/5nn1/3PN1B1/3Q4/2P5/P1P2PPP/R3KB1R w - - 0 1', solucion: 'e5g4' },
      { fen: 'r1bq1rk1/1pp2ppp/1p1p4/4n2Q/2B1P3/3P4/PPPN1PPP/R3R1K1 b - - 0 2', solucion: 'c8g4' },
      { fen: 'r1b1k1r1/p1p1q1pp/1p1p1p2/4n3/P3P3/N1P2N2/5PPP/R2Q1RK1 w - - 0 1', solucion: 'd1d5' },
      { fen: 'r1bqk2r/pppp1ppp/1bn5/4P3/2B1n3/2P2N2/P4PPP/RNBQ1RK1 w - - 0 1', solucion: 'd1d5' }
    ]
  },
  {
    id: 9,
    nombre: 'Primeros pasos',
    descripcion: 'Una mezcla corta y sencilla para conocer Escaque sin agobios.',
    tema: 'mate_en_1',
    dificultad: 'facil',
    numPuzzles: 12,
    puzzles: [
      { fen: 'r1bBk2r/ppp2ppp/3p2n1/3Pp3/NPP1n3/5N2/P3KbPP/R2Q1B1R b - - 0 2', solucion: 'g6f4' },
      { fen: '8/8/5p2/6pk/P6p/2R2R1K/5r2/8 b - - 0 2', solucion: 'g5g4' },
      { fen: '4r3/1k1b4/1n1P2p1/p1pP4/PpP4q/1P6/2Q1BR2/3R1K2 b - - 0 2', solucion: 'h4h1' },
      { fen: '1rb1nrk1/5p1p/p1q1p3/1pbp2Np/2P2P2/PP1BP3/1B4PP/1R2K2R w - - 0 1', solucion: 'd3h7' },
      { fen: '2r1r1k1/pb1n1p1p/3p2p1/1p1P3n/1P6/1QN1bNPP/1B2P1B1/R3RK2 b - - 0 2', solucion: 'h5g3' },
      { fen: '6k1/p4R2/3pp1p1/r5P1/1p2P3/1Pb5/2P4P/1K3R2 b - - 0 2', solucion: 'a5a1' }
    ]
  },
  {
    id: 10,
    nombre: 'Repaso semanal',
    descripcion: 'Diez puzzles variados que cambian cada semana para no perder la forma.',
    tema: 'mate_en_2',
    dificultad: 'media',
    numPuzzles: 10,
    puzzles: [
      { fen: 'r3k1nr/1pp2pp1/p1pb4/4q3/4P1Q1/3P4/PPP2PP1/RNB1R1K1 b - - 0 2', solucion: 'h8h1 g1h1 e5h2' },
      { fen: 'r2q1rk1/ppp2ppp/5n2/2b1P1B1/Q3P1b1/2P5/PP4PP/RN2KB1R b - - 0 2', solucion: 'f6e4 g5d8 c5f2' },
      { fen: 'r1bq2k1/ppp2r1p/2np1pNQ/2bNpp2/2B1P3/3P4/PPP2PPP/R3K2R w - - 0 1', solucion: 'd5f6 d8f6 h6f8' },
      { fen: 'r1b1k2r/pppp1ppp/8/1Bb1p3/4P1n1/5N2/PPP2qPP/RNBQR2K b - - 0 2', solucion: 'f2g1 e1g1 g4f2' },
      { fen: 'r1b2knr/ppp2ppp/3p1q2/b3N3/Q1B5/8/P1p2PPP/RNB1R1K1 w - - 0 1', solucion: 'e5g6 f7g6 e1e8' },
      { fen: 'r2qkb1r/1pp1nppp/p2p4/4n3/4P1b1/1B3N2/PPP2PPP/RNBQ1RK1 w - - 0 1', solucion: 'f3e5 g4d1 b3f7' }
    ]
  }
];

export function nombreTema(codigo: string): string {
  return TEMAS.find((tema) => tema.codigo === codigo)?.nombre ?? codigo;
}

export function buscarColeccion(id: number): Coleccion | undefined {
  return COLECCIONES.find((coleccion) => coleccion.id === id);
}

export function buscarPuzzle(coleccionId: number, numero: number): Puzzle | undefined {
  return buscarColeccion(coleccionId)?.puzzles[numero - 1];
}
