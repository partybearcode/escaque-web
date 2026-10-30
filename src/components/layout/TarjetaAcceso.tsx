import type { ReactNode } from 'react';
import { MiniTablero } from '@/components/board/MiniTablero';
import styles from './TarjetaAcceso.module.css';

interface TarjetaAccesoProps {
  titulo: string;
  subtitulo: string;
  lateral: 'cita' | 'niveles';
  ancho?: boolean;
  children: ReactNode;
  pie: ReactNode;
}

const POSICION = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1';

const PIEZAS = [
  { archivo: 'peon', nombre: 'Peón', nivel: 'Fácil' },
  { archivo: 'caballo', nombre: 'Caballo', nivel: 'Fácil' },
  { archivo: 'alfil', nombre: 'Alfil', nivel: 'Media' },
  { archivo: 'torre', nombre: 'Torre', nivel: 'Media' },
  { archivo: 'dama', nombre: 'Dama', nivel: 'Difícil' },
  { archivo: 'rey', nombre: 'Rey', nivel: 'Difícil' },
];

function LateralCita() {
  return (
    <>
      <div className={styles.tablero}>
        <MiniTablero fen={POSICION} />
      </div>
      <p className={styles.cita}>"La táctica es saber qué hacer cuando hay algo que hacer."</p>
      <p className={styles.autor}>Savielly Tartakower</p>
    </>
  );
}

function LateralNiveles() {
  return (
    <>
      <p className={styles.lema}>Sube de Peón a Rey</p>
      <p className={styles.texto}>Cada puzzle resuelto suma a tu racha. Empieza por las colecciones fáciles y termina dando mates como un rey.</p>
      <ul className={styles.piezas}>
        {PIEZAS.map(({ archivo, nombre, nivel }, indice) => (
          <li key={archivo} className={styles.pieza} style={{ animationDelay: `${indice * 80}ms` }}>
            <img src={`/piezas/${archivo}.svg`} alt="" width={36} height={36} />
            <strong>{nombre}</strong>
            <span>{nivel}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function TarjetaAcceso({ titulo, subtitulo, lateral, ancho, children, pie }: TarjetaAccesoProps) {
  return (
    <div className={styles.contenedor}>
      <aside className={styles.lateral} aria-hidden="true">
        <div className={styles.lateralContenido}>{lateral === 'cita' ? <LateralCita /> : <LateralNiveles />}</div>
      </aside>

      <section className={styles.zonaFormulario} aria-labelledby="titulo-auth">
        <div className={`${styles.tarjeta} ${ancho ? styles.ancha : ''}`}>
          <h1 id="titulo-auth" className={styles.titulo}>
            {titulo}
          </h1>
          <p className={styles.subtitulo}>{subtitulo}</p>
          {children}
          <p className={styles.pie}>{pie}</p>
        </div>
      </section>
    </div>
  );
}
