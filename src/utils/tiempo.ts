export function formatoTiempo(segundos: number): string {
  const minutos = Math.floor(segundos / 60);
  return `${String(minutos).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;
}

export function textoDias(dias: number): string {
  return dias === 1 ? '1 día' : `${dias} días`;
}
