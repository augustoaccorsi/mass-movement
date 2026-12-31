import type {
  RawRow,
  ProcessedData,
  FreqItem,
  CombinationItem,
  CrossItem,
  DataFile,
  BaseData,
} from '../types/data';

function freqMap(rows: RawRow[], key: keyof RawRow): FreqItem[] {
  const counts: Record<string, { count: number; area: number }> = {};
  const totalArea = rows.reduce((s, r) => s + r.area, 0);

  for (const r of rows) {
    const v = String(r[key]);
    if (!counts[v]) counts[v] = { count: 0, area: 0 };
    counts[v].count++;
    counts[v].area += r.area;
  }

  return Object.entries(counts)
    .map(([name, { count, area }]) => ({
      name,
      count,
      pct: (count / rows.length) * 100,
      area,
      areaPct: (area / totalArea) * 100,
    }))
    .sort((a, b) => b.count - a.count);
}

/** Build a cross-analysis: rows = groupBy values, columns = splitBy values, values = count */
function crossAnalysis(
  rows: RawRow[],
  groupBy: keyof RawRow,
  splitBy: keyof RawRow,
  topGroups = 8,
  topSplit = 5
): CrossItem[] {
  // count occurrences per (group, split) pair
  const map: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const g = String(r[groupBy]);
    const s = String(r[splitBy]);
    if (!map[g]) map[g] = {};
    map[g][s] = (map[g][s] ?? 0) + 1;
  }

  // pick top split keys by total frequency
  const splitTotals: Record<string, number> = {};
  for (const g of Object.values(map))
    for (const [s, n] of Object.entries(g))
      splitTotals[s] = (splitTotals[s] ?? 0) + n;

  const topSplitKeys = Object.entries(splitTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topSplit)
    .map(([k]) => k);

  // pick top group keys by total frequency
  const groupTotals: Record<string, number> = {};
  for (const [g, counts] of Object.entries(map))
    groupTotals[g] = Object.values(counts).reduce((s, n) => s + n, 0);

  const topGroupKeys = Object.entries(groupTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topGroups)
    .map(([k]) => k);

  return topGroupKeys.map(g => {
    const item: CrossItem = { name: g };
    for (const s of topSplitKeys) item[s] = map[g]?.[s] ?? 0;
    return item;
  });
}

export async function loadBaseData(): Promise<BaseData> {
  const resp = await fetch('/data/data.json');
  if (!resp.ok) throw new Error(`Failed to load data: ${resp.status}`);
  const file: DataFile = await resp.json();

  const rows: RawRow[] = file.pontos.map(p => ({
    id: p.id,
    latitude: p.latitude,
    longitude: p.longitude,
    area: p.area_m2,
    unidade: p.unidade_facies,
    soloEmbra: p.solo_embrapa,
    matOrigem: p.material_origem,
    declividade: p.declividade,
    legenda: p.uso_cobertura,
    tipoMovimento: p.tipo_movimento,
  }));

  const filterOptions = (variavel: string) =>
    file.filtros
      .filter(f => f.variavel === variavel)
      .sort((a, b) => a.ordem - b.ordem);

  type CombinationRow = Omit<DataFile['combinacoes'][number], 'id_combinacao'> & { tipo_movimento?: string };
  const toCombination = (c: CombinationRow): CombinationItem => ({
    unidade: c.unidade_facies,
    solo: c.solo_embrapa,
    matOrigem: c.material_origem,
    declividade: c.declividade,
    legenda: c.uso_cobertura,
    tipoMovimento: c.tipo_movimento,
    count: c.ocorrencias,
    pct: 0,
    areaHa: c.area_ha,
  });

  return {
    rows,
    combinations: file.combinacoes.map(toCombination),
    combinationsByType: file.combinacoesComTipo.map(toCombination),
    // Ordem das classes de declividade definida na aba Filtros (da mais plana para a mais íngreme)
    declivOrder: filterOptions('declividade').map(f => f.opcao),
    tipos: filterOptions('tipo_movimento').map(f => ({ name: f.opcao, count: f.ocorrencias })),
  };
}

/** Calcula todas as estatísticas do painel, opcionalmente só para um tipo de movimento. */
export function processData(base: BaseData, tipo: string | null): ProcessedData {
  const rows = tipo ? base.rows.filter(r => r.tipoMovimento === tipo) : base.rows;
  const total = rows.length;

  const combinations = (
    tipo ? base.combinationsByType.filter(c => c.tipoMovimento === tipo) : base.combinations
  )
    .map(c => ({ ...c, pct: (c.count / total) * 100 }))
    .sort((a, b) => b.count - a.count);

  return {
    rows,
    totalRows: total,
    totalArea: rows.reduce((s, r) => s + r.area, 0),
    totalUniqueCombinations: combinations.length,
    byUnidade: freqMap(rows, 'unidade'),
    bySolo: freqMap(rows, 'soloEmbra'),
    byMatOrigem: freqMap(rows, 'matOrigem'),
    byLegenda: freqMap(rows, 'legenda'),
    byDeclividade: freqMap(rows, 'declividade').sort(
      (a, b) => base.declivOrder.indexOf(a.name) - base.declivOrder.indexOf(b.name)
    ),
    // Sempre sobre todos os pontos: é o panorama da própria variável do filtro
    byTipoMovimento: freqMap(base.rows, 'tipoMovimento'),
    topCombinations: combinations,
    crossSoloByUnidade: crossAnalysis(rows, 'unidade', 'soloEmbra', 5, 4),
    // Todas as classes de uso e cobertura (6), para não omitir as raras, como Silvicultura
    crossLegendaByDecliv: crossAnalysis(rows, 'declividade', 'legenda', 5, 10),
  };
}
