import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextField } from '@/components/ui/TextField';
import { MAX_PUZZLES, numeroDe, validarRango, type ErroresRango } from '@/utils/filtrosBusqueda';
import styles from './Explorar.module.css';

interface RangoPuzzlesProps {
  min: number | null;
  max: number | null;
  alAplicar(min: number | null, max: number | null): void;
}

export function RangoPuzzles({ min, max, alAplicar }: RangoPuzzlesProps) {
  const [valores, setValores] = useState({ min: min === null ? '' : String(min), max: max === null ? '' : String(max) });
  const [errores, setErrores] = useState<ErroresRango>({});

  function cambiar(campo: 'min' | 'max', valor: string) {
    const nuevos = { ...valores, [campo]: valor };
    setValores(nuevos);
    if (errores.min || errores.max) setErrores(validarRango(nuevos.min, nuevos.max));
  }

  function aplicar(evento: FormEvent) {
    evento.preventDefault();
    const encontrados = validarRango(valores.min, valores.max);
    setErrores(encontrados);
    if (encontrados.min || encontrados.max) return;
    alAplicar(numeroDe(valores.min), numeroDe(valores.max));
  }

  const sinCambios = valores.min === (min === null ? '' : String(min)) && valores.max === (max === null ? '' : String(max));

  const mensaje = errores.min ?? errores.max;

  return (
    <form className={styles.filtros} onSubmit={aplicar} noValidate aria-labelledby="titulo-rango">
      <p id="titulo-rango" className={styles.leyenda}>
        Número de puzzles
      </p>
      <div className={styles.rango}>
        <TextField
          label="Mínimo"
          name="minPuzzles"
          inputMode="numeric"
          placeholder="0"
          maxLength={5}
          value={valores.min}
          aria-invalid={Boolean(errores.min)}
          aria-describedby={errores.min ? 'error-rango' : 'ayuda-rango'}
          onChange={(evento) => cambiar('min', evento.target.value)}
        />
        <TextField
          label="Máximo"
          name="maxPuzzles"
          inputMode="numeric"
          placeholder={String(MAX_PUZZLES)}
          maxLength={5}
          value={valores.max}
          aria-invalid={Boolean(errores.max)}
          aria-describedby={errores.max ? 'error-rango' : 'ayuda-rango'}
          onChange={(evento) => cambiar('max', evento.target.value)}
        />
        <Button type="submit" variant="secundario" pequeno disabled={sinCambios} className={styles.aplicarRango}>
          Aplicar
        </Button>
      </div>
      {mensaje && (
        <p id="error-rango" className={styles.errorRango} role="alert">
          <Icon name="alert" size={16} /> {mensaje}
        </p>
      )}
      <p id="ayuda-rango" className={styles.ayudaRango}>
        Entre 0 y {MAX_PUZZLES}. Deja un campo vacío si no quieres límite.
      </p>
    </form>
  );
}
