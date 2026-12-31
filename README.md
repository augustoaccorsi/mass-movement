# Movimentos de Massa — Veranópolis/RS

Dashboard interativo para análise exploratória dos dados de movimentos de massa no município de **Veranópolis/RS**. Permite identificar quais combinações de variáveis ambientais são mais frequentes nas ocorrências registradas.

---

## Capturas de tela

> Interface disponível em **Português (PT-BR)** e **Inglês (EN)**, com tema **claro** e **escuro** (padrão: sistema).

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Framework UI | React 18 + TypeScript |
| Build | Vite 5 |
| Estilização | Tailwind CSS v4 |
| Gráficos | Recharts |
| Mapa | Leaflet + react-leaflet (OpenStreetMap / Esri) |
| Internacionalização | i18next / react-i18next |
| Leitura da planilha (build) | read-excel-file |

---

## Funcionalidades

- **Filtro por tipo de movimento** — vale para estatísticas, gráficos, tabela e mapa; usa a aba `Combinacoes_com_tipo` para as combinações
- **Mapa das cicatrizes** — pontos (centroides) coloridos por tipo de movimento, com popup de atributos e camadas de mapa/satélite
- **Combinações** — tabela ranqueada com as combinações de unidade geológica, solo, material de origem, declividade e uso/cobertura
- **Unidade / Fácie Geológica** — frequência e distribuição por fácie
- **Tipos de Solo (EMBRAPA)** — frequência e % de ocorrências
- **Uso e Cobertura** — frequência e % de ocorrências
- **Material de Origem** e **Declividade**
- **Tipo de Movimento** — deslizamento planar, rotacional e fluxo de detritos
- **Análise cruzada** — solo por unidade e cobertura por declividade
- **Créditos** — rodapé com fonte dos dados, Feevale, PPG em Qualidade Ambiental, orientadoras e FAPERGS
- **Cards de métricas** — total de ocorrências, área total (ha), combinações, solo dominante, cobertura dominante
- **Tema claro/escuro** — segue o sistema por padrão; preferência salva no `localStorage`
- **Idioma** — PT-BR padrão; EN disponível; preferência salva no `localStorage`

---

## Estrutura do projeto

```
mass-movement/
├── data/
│   └── Movimentos_de_massa_636_combinacoes_site.xlsx   Única fonte de dados do site
├── scripts/
│   └── build-data.mjs            Converte a planilha em public/data/data.json
├── public/
│   └── data/data.json            Gerado pelo script (não versionado)
├── src/
│   ├── components/
│   │   ├── Charts.tsx            BarChart horizontal + DonutChart (Recharts)
│   │   ├── CombinationsTable.tsx Tabela ranqueada de combinações
│   │   ├── Header.tsx            Cabeçalho sticky com seletor de idioma e tema
│   │   ├── Sections.tsx          Seções de análise por variável
│   │   └── StatsCards.tsx        Cards de métricas resumidas
│   ├── hooks/
│   │   └── useLocalStorage.ts    Hook genérico de persistência
│   ├── i18n/
│   │   ├── index.ts              Configuração do i18next
│   │   └── locales/
│   │       ├── pt-BR.json        Traduções em português
│   │       └── en.json           Traduções em inglês
│   ├── types/
│   │   └── data.ts               Interfaces TypeScript
│   ├── utils/
│   │   ├── dataLoader.ts         Leitura do JSON e agregações
│   ├── App.tsx                   Orquestração principal
│   ├── index.css                 Tailwind + estilos globais mínimos
│   └── main.tsx                  Entry point React
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Como executar

### Pré-requisitos

- Node.js 18+
- npm 9+

### Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd mass-movement

# Instale as dependências
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:5173](http://localhost:5173).

### Build para produção

```bash
npm run build
npm run preview
```

---

## Dados

Todos os dados do site vêm de `data/Movimentos_de_massa_636_combinacoes_site.xlsx`. O script `scripts/build-data.mjs` lê a planilha e gera `public/data/data.json`; ele roda automaticamente antes de `npm run dev` e `npm run build` (ou manualmente com `npm run data`). Para atualizar o site, substitua a planilha mantendo o mesmo nome e as mesmas abas e colunas. O script falha se as abas agregadas não baterem com a aba `Pontos`.

| Aba | Conteúdo |
|---|---|
| `Pontos` | Uma linha por cicatriz (636): coordenadas, variáveis, tipo de movimento, área (m²), perímetro, alongamento e circularidade. É a tabela principal do site. |
| `Combinacoes` | 31 combinações de unidade, solo, material de origem, declividade e uso/cobertura, com ocorrências, % e área (ha). Alimenta a tabela de combinações. |
| `Combinacoes_com_tipo` | As mesmas combinações separadas por tipo de movimento (61). |
| `Filtros` | Opções de cada variável e a ordem de exibição (usada na ordenação da declividade). |

Variáveis de `Pontos`: `unidade_facies`, `solo_embrapa`, `material_origem`, `declividade` (`< 20%`, `20 - 30%`, `> 30%`), `uso_cobertura` e `tipo_movimento`.

> `tipo_movimento` é uma classificação automática pela forma da cicatriz, ainda sem validação em campo. Veja a aba `Leia_me` da planilha para as demais pendências.

---

## Licença

Uso acadêmico e de pesquisa.
