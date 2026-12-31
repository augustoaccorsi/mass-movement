export interface RawRow {
  id: number;
  latitude: number;
  longitude: number;
  /** Área da cicatriz em m² */
  area: number;
  unidade: string;
  soloEmbra: string;
  matOrigem: string;
  declividade: string;
  legenda: string;
  tipoMovimento: string;
}

export interface ProcessedData {
  rows: RawRow[];
  totalRows: number;
  /** Soma das áreas das cicatrizes, em m² */
  totalArea: number;
  totalUniqueCombinations: number;
  byUnidade: FreqItem[];
  bySolo: FreqItem[];
  byMatOrigem: FreqItem[];
  byLegenda: FreqItem[];
  byDeclividade: FreqItem[];
  byTipoMovimento: FreqItem[];
  /** Todas as combinações da aba Combinacoes, da mais para a menos frequente */
  topCombinations: CombinationItem[];
  crossSoloByUnidade: CrossItem[];
  crossLegendaByDecliv: CrossItem[];
}

export interface FreqItem {
  name: string;
  count: number;
  pct: number;
  area: number;
  areaPct: number;
}

export interface CombinationItem {
  unidade: string;
  solo: string;
  matOrigem: string;
  declividade: string;
  legenda: string;
  /** Preenchido apenas nas combinações da aba Combinacoes_com_tipo */
  tipoMovimento?: string;
  count: number;
  /** Percentual (0–100) das ocorrências do conjunto exibido (todas ou só o tipo filtrado) */
  pct: number;
  areaHa: number;
}

/** Dados lidos da planilha, antes de aplicar o filtro de tipo de movimento */
export interface BaseData {
  rows: RawRow[];
  combinations: CombinationItem[];
  combinationsByType: CombinationItem[];
  declivOrder: string[];
  /** Tipos de movimento na ordem da aba Filtros, com contagem total */
  tipos: { name: string; count: number }[];
}

export interface CrossItem {
  name: string;
  [key: string]: string | number;
}

/** Formato de public/data/data.json, gerado por scripts/build-data.mjs a partir da planilha */
export interface DataFile {
  pontos: {
    id: number;
    latitude: number;
    longitude: number;
    id_combinacao: string;
    id_combinacao_tipo: string;
    unidade_facies: string;
    solo_embrapa: string;
    material_origem: string;
    declividade: string;
    uso_cobertura: string;
    tipo_movimento: string;
    area_m2: number;
    perimetro_m: number;
    alongamento: number;
    circularidade: number;
  }[];
  combinacoes: {
    id_combinacao: string;
    unidade_facies: string;
    solo_embrapa: string;
    material_origem: string;
    declividade: string;
    uso_cobertura: string;
    ocorrencias: number;
    /** Fração (0–1) */
    pct_total: number;
    area_ha: number;
  }[];
  combinacoesComTipo: {
    id_combinacao_tipo: string;
    unidade_facies: string;
    solo_embrapa: string;
    material_origem: string;
    declividade: string;
    uso_cobertura: string;
    tipo_movimento: string;
    ocorrencias: number;
    pct_total: number;
    area_ha: number;
  }[];
  filtros: { variavel: string; ordem: number; opcao: string; ocorrencias: number }[];
}
