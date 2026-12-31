/** Cores dos tipos de movimento, iguais no filtro, nos gráficos e no mapa. */
export const MOVEMENT_COLORS: Record<string, string> = {
  'Deslizamento planar': '#3b82f6',
  'Fluxo de detritos': '#f59e0b',
  'Deslizamento rotacional': '#10b981',
};

export const FALLBACK_COLOR = '#64748b';

export function movementColor(tipo: string): string {
  return MOVEMENT_COLORS[tipo] ?? FALLBACK_COLOR;
}
