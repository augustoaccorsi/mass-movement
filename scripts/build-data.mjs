// Converte a planilha de dados (única fonte de dados do site) em public/data/data.json.
// Roda automaticamente antes de `npm run dev` e `npm run build`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import readXlsxFile from 'read-excel-file/node';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(root, 'data/Movimentos_de_massa_636_combinacoes_site.xlsx');
const OUTPUT = resolve(root, 'public/data/data.json');

const SHEETS = {
  Pontos: [
    'id', 'latitude', 'longitude', 'id_combinacao', 'id_combinacao_tipo',
    'unidade_facies', 'solo_embrapa', 'material_origem', 'declividade',
    'uso_cobertura', 'tipo_movimento', 'area_m2', 'perimetro_m',
    'alongamento', 'circularidade',
  ],
  Combinacoes: [
    'id_combinacao', 'unidade_facies', 'solo_embrapa', 'material_origem',
    'declividade', 'uso_cobertura', 'ocorrencias', 'pct_total', 'area_ha',
  ],
  Combinacoes_com_tipo: [
    'id_combinacao_tipo', 'unidade_facies', 'solo_embrapa', 'material_origem',
    'declividade', 'uso_cobertura', 'tipo_movimento', 'ocorrencias', 'pct_total', 'area_ha',
  ],
  Filtros: ['variavel', 'ordem', 'opcao', 'ocorrencias'],
};

const workbook = await readXlsxFile(SOURCE);

function readTable(name, expectedColumns) {
  const sheet = workbook.find(s => s.sheet === name);
  if (!sheet) throw new Error(`Aba "${name}" não encontrada na planilha`);
  const [header, ...body] = sheet.data;
  const missing = expectedColumns.filter(c => !header.includes(c));
  if (missing.length) {
    throw new Error(`Aba "${name}": colunas ausentes: ${missing.join(', ')}`);
  }
  return body
    .filter(row => row.some(cell => cell !== null && cell !== ''))
    .map(row => {
      const obj = {};
      header.forEach((h, i) => {
        const v = row[i];
        obj[h] = typeof v === 'string' ? v.trim() : v;
      });
      return obj;
    });
}

function check(condition, message) {
  if (!condition) throw new Error(`Planilha inconsistente: ${message}`);
}

const [pontos, combinacoes, combinacoesComTipo, filtros] = Object.entries(SHEETS)
  .map(([name, cols]) => readTable(name, cols));

// Garante que as abas agregadas batem com a tabela principal (Pontos).
const comboIds = new Set(combinacoes.map(c => c.id_combinacao));
const tipoIds = new Set(combinacoesComTipo.map(c => c.id_combinacao_tipo));
check(new Set(pontos.map(p => p.id)).size === pontos.length, 'ids duplicados em Pontos');
for (const p of pontos) {
  check(comboIds.has(p.id_combinacao), `Pontos.id=${p.id} aponta para ${p.id_combinacao}, que não existe em Combinacoes`);
  check(tipoIds.has(p.id_combinacao_tipo), `Pontos.id=${p.id} aponta para ${p.id_combinacao_tipo}, que não existe em Combinacoes_com_tipo`);
  check(typeof p.area_m2 === 'number' && p.area_m2 > 0, `Pontos.id=${p.id} sem area_m2 válida`);
}
for (const [sheet, rows, idKey, pointKey] of [
  ['Combinacoes', combinacoes, 'id_combinacao', 'id_combinacao'],
  ['Combinacoes_com_tipo', combinacoesComTipo, 'id_combinacao_tipo', 'id_combinacao_tipo'],
]) {
  for (const c of rows) {
    const pts = pontos.filter(p => p[pointKey] === c[idKey]);
    const ha = pts.reduce((s, p) => s + p.area_m2, 0) / 10000;
    check(pts.length === c.ocorrencias, `${sheet} ${c[idKey]}: ${c.ocorrencias} ocorrências na aba, ${pts.length} em Pontos`);
    check(Math.abs(ha - c.area_ha) < 0.05, `${sheet} ${c[idKey]}: ${c.area_ha} ha na aba, ${ha.toFixed(4)} ha em Pontos`);
  }
}

mkdirSync(dirname(OUTPUT), { recursive: true });
writeFileSync(OUTPUT, JSON.stringify({ pontos, combinacoes, combinacoesComTipo, filtros }));
console.log(`data.json: ${pontos.length} pontos, ${combinacoes.length} combinações, ${combinacoesComTipo.length} combinações com tipo`);
