import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import type { usePuzzle } from '@/hooks/usePuzzle';
import { describirPosicion, leerJugadaEscrita } from '@/utils/ajedrez';
import styles from './JugadaEscrita.module.css';

interface JugadaEscritaProps {
  juego: ReturnType<typeof usePuzzle>;
  alDescribir(texto: string): void;
}

export function JugadaEscrita({ juego, alDescribir }: JugadaEscritaProps) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string>();
  const bloqueado = juego.estado === 'resuelto' || juego.estado === 'visto' || juego.esperandoRival;

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const jugada = leerJugadaEscrita(juego.posicion, texto);
    if (!jugada) {
      setError('No es una jugada legal. Escríbela como Cf3 o g1f3.');
      return;
    }
    setError(undefined);
    setTexto('');
    juego.jugar(jugada);
  }

  return (
    <form className={styles.formulario} onSubmit={enviar} noValidate>
      <TextField
        label="Escribe tu jugada"
        name="jugada"
        icono="edit"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        error={error}
        ayuda="Con letras de pieza en español (R, D, T, A, C) o con casillas, por ejemplo g1f3."
        autoComplete="off"
        disabled={bloqueado}
      />
      <div className={styles.botones}>
        <Button type="submit" icon="play" disabled={bloqueado || !texto.trim()}>
          Jugar
        </Button>
        <Button variant="secundario" icon="eye" onClick={() => alDescribir(describirPosicion(juego.posicion))}>
          Describir posición
        </Button>
      </div>
    </form>
  );
}
