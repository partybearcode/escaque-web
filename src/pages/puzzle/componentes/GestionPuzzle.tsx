import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/context/ToastContext';
import { ErrorApi } from '@/services/api';
import { borrarPuzzle, editarPuzzle } from '@/services/puzzleService';
import type { Coleccion, Puzzle } from '@/types';
import styles from './GestionPuzzle.module.css';

interface GestionPuzzleProps {
  coleccion: Coleccion;
  puzzle: Puzzle;
  numero: number;
  alCambiar(): void;
}

type Dialogo = 'editar' | 'borrar' | null;

export function GestionPuzzle({ coleccion, puzzle, numero, alCambiar }: GestionPuzzleProps) {
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [rating, setRating] = useState(String(puzzle.rating));
  const [fuente, setFuente] = useState(puzzle.fuente ?? '');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const { mostrar } = useToast();
  const navigate = useNavigate();

  function abrirEdicion() {
    setRating(String(puzzle.rating));
    setFuente(puzzle.fuente ?? '');
    setErrores({});
    setDialogo('editar');
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    const valor = Number(rating);
    if (!Number.isInteger(valor) || valor < 400 || valor > 3000) {
      setErrores({ rating: 'El rating va de 400 a 3000' });
      return;
    }
    setEnviando(true);
    try {
      await editarPuzzle(puzzle.id, { rating: valor, fuente: fuente.trim() });
      setDialogo(null);
      mostrar('Puzzle guardado.');
      alCambiar();
    } catch (e) {
      if (e instanceof ErrorApi && Object.keys(e.errores).length) setErrores(e.errores);
      else mostrar(e instanceof Error ? e.message : 'No se ha podido guardar el puzzle.', 'error');
    } finally {
      setEnviando(false);
    }
  }

  async function borrar() {
    setEnviando(true);
    try {
      await borrarPuzzle(puzzle.id);
      mostrar(`Puzzle ${numero} eliminado de Escaque.`);
      navigate(`/coleccion/${coleccion.id}`, { replace: true });
    } catch (e) {
      setEnviando(false);
      setDialogo(null);
      mostrar(e instanceof Error ? e.message : 'No se ha podido eliminar el puzzle.', 'error');
    }
  }

  return (
    <div className={styles.gestion}>
      <Button variant="secundario" pequeno icon="edit" onClick={abrirEdicion}>
        Editar puzzle
      </Button>
      <Button variant="secundario" pequeno icon="trash" className={styles.eliminar} onClick={() => setDialogo('borrar')}>
        Eliminar puzzle
      </Button>

      <Modal abierto={dialogo === 'editar'} titulo={`Editar el puzzle ${numero}`} onCerrar={() => setDialogo(null)}>
        <form className={styles.formulario} onSubmit={guardar} noValidate>
          <TextField
            label="Rating"
            name="rating"
            type="number"
            inputMode="numeric"
            min={400}
            max={3000}
            required
            value={rating}
            error={errores.rating}
            ayuda="De 400 a 3000. Cambia la dificultad de las colecciones donde está."
            onChange={(e) => {
              setRating(e.target.value);
              setErrores({});
            }}
          />
          <TextField
            label="Fuente"
            name="fuente"
            maxLength={100}
            value={fuente}
            error={errores.fuente}
            ayuda="De dónde sale el puzzle, por ejemplo el libro o la partida."
            onChange={(e) => {
              setFuente(e.target.value);
              setErrores({});
            }}
          />
          <div className={styles.acciones}>
            <Button variant="secundario" onClick={() => setDialogo(null)}>
              Cancelar
            </Button>
            <Button type="submit" icon="check" cargando={enviando}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        abierto={dialogo === 'borrar'}
        titulo="¿Eliminar este puzzle?"
        mensaje="Se borra de Escaque y sale de todas las colecciones donde estaba, junto con los intentos que tenía. No se puede deshacer."
        textoConfirmar="Eliminar"
        cargando={enviando}
        onConfirmar={borrar}
        onCancelar={() => setDialogo(null)}
      />
    </div>
  );
}
