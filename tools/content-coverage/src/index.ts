import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { loadBundle } from "@motor-aberto/content";

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const DOCS_DIR = join(REPO_ROOT, "docs");
const INVENTORY_PATH = join(
  REPO_ROOT,
  "tools",
  "content-coverage",
  "data",
  "gol-g2-inventory.json",
);
const CATALOG_PATH = join(
  REPO_ROOT,
  "tools",
  "content-coverage",
  "data",
  "catalog-gol-g2-2008.json",
);

const VEHICLE_ID = "gol-1995-cli-16";

const MAIN_DOC = join(DOCS_DIR, "coverage-gol-g2.md");
const PLAN_DOC = join(DOCS_DIR, "plan-cobertura-gol-g2.md");
const CATALOG_DOC = join(DOCS_DIR, "coverage-catalogo-gol-g2-2008.md");

type Gap = {
  name: string;
  level: number;
  form: string;
  priority: string;
  groups: string[];
  note: string;
};

type InventorySystem = {
  goal: string;
  microFocus: string;
  gaps: Gap[];
  dataGaps: string[];
  practice: {
    procedures: string[];
    diagnostics: string[];
  };
};

type Batch = {
  id: string;
  order: number;
  title: string;
  systems: string[];
  objective: string;
  exitCriteria: string[];
};

type Inventory = {
  schemaVersion: number;
  vehicleId: string;
  dataAsOf: string;
  levels: Record<string, string>;
  principles: string[];
  batches: Batch[];
  systems: Record<string, InventorySystem>;
};

type CatalogGroup = {
  code: string;
  systemId: string;
  header: string;
  pages: number;
  entries: number;
  hits505: number;
};

type CatalogSnapshot = {
  schemaVersion: number;
  sourceId: string;
  sourceTitle: string;
  localFile: string;
  extraction: {
    date: string;
    tool: string;
    note: string;
  };
  totals: {
    pdfPages: number;
    mappedPages: number;
    groups: number;
    distinctSectionTitles: number;
    parsedEntries: number;
    distinctParsedOemRefs: number;
    entriesMentioning505: number;
    distinctOemRefsMentioning505: number;
  };
  systemTotals: Record<string, { groups: number; pages: number; entries: number; hits505: number }>;
  groups: CatalogGroup[];
};

type SystemStats = {
  id: string;
  name: string;
  order: number;
  assemblyCount: number;
  partCount: number;
  occurrenceCount: number;
  relationCount: number;
  procedureCount: number;
  procedureStepCount: number;
  torqueStepCount: number;
  diagnosticCount: number;
  diagnosticCheckCount: number;
  guidedActionCount: number;
  partsWithOem: number;
  oemReferenceCount: number;
  partsWithMaterial: number;
  partsWithTools: number;
  partsWithWarnings: number;
  partsWithServiceNotes: number;
  partsWithSvg: number;
  partsWithDescription: number;
  partsWithAnalogy: number;
  sources: Set<string>;
  gaps: Gap[];
  gapsByLevel: Record<number, number>;
  gapsN1Fichas: number;
  gapsN1Kits: number;
  gapsN2: number;
  dataGapCount: number;
  batchOrder: number | null;
};

const numberFormatter = new Intl.NumberFormat("pt-BR");

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

function pct(part: number, total: number): string {
  if (total === 0) {
    return "0%";
  }
  return `${((part / total) * 100).toFixed(1).replace(".", ",")}%`;
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function validateData(
  inventory: Inventory,
  catalog: CatalogSnapshot,
  systemIds: ReadonlySet<string>,
): string[] {
  const errors: string[] = [];
  const catalogCodes = new Set(catalog.groups.map((group) => group.code));

  if (inventory.vehicleId !== VEHICLE_ID) {
    errors.push(`Inventário é de "${inventory.vehicleId}", esperado "${VEHICLE_ID}".`);
  }

  for (const systemId of Object.keys(inventory.systems)) {
    if (!systemIds.has(systemId)) {
      errors.push(`Inventário cita sistema inexistente no bundle: "${systemId}".`);
    }
  }

  const batched = new Map<string, number>();
  for (const batch of inventory.batches) {
    for (const systemId of batch.systems) {
      if (!systemIds.has(systemId)) {
        errors.push(`Lote "${batch.id}" cita sistema inexistente: "${systemId}".`);
      }
      if (batched.has(systemId)) {
        errors.push(
          `Sistema "${systemId}" aparece em mais de um lote (${batched.get(systemId)} e ${batch.order}).`,
        );
      }
      batched.set(systemId, batch.order);
    }
  }

  for (const systemId of systemIds) {
    if (!inventory.systems[systemId]) {
      errors.push(`Sistema sem entrada no inventário: "${systemId}".`);
    }
    if (!batched.has(systemId)) {
      errors.push(`Sistema sem lote: "${systemId}".`);
    }
  }

  for (const [systemId, system] of Object.entries(inventory.systems)) {
    const seenNames = new Set<string>();
    for (const gap of system.gaps) {
      if (gap.level !== 1 && gap.level !== 2) {
        errors.push(`${systemId} / "${gap.name}": nível inválido ${String(gap.level)}.`);
      }
      if (gap.form !== "ficha" && gap.form !== "kit") {
        errors.push(`${systemId} / "${gap.name}": forma inválida "${gap.form}".`);
      }
      if (!["P0", "P1", "P2"].includes(gap.priority)) {
        errors.push(`${systemId} / "${gap.name}": prioridade inválida "${gap.priority}".`);
      }
      if (seenNames.has(gap.name)) {
        errors.push(`${systemId}: candidato duplicado "${gap.name}".`);
      }
      seenNames.add(gap.name);
      for (const code of gap.groups) {
        if (!catalogCodes.has(code)) {
          errors.push(`${systemId} / "${gap.name}": grupo de catálogo inexistente "${code}".`);
        }
      }
      if (gap.groups.length === 0) {
        errors.push(`${systemId} / "${gap.name}": candidato sem grupo de catálogo.`);
      }
    }
  }

  for (const group of catalog.groups) {
    if (group.systemId !== "insumos" && !systemIds.has(group.systemId)) {
      errors.push(
        `Snapshot do catálogo: grupo ${group.code} aponta sistema desconhecido "${group.systemId}".`,
      );
    } else if (group.systemId !== "insumos" && !inventory.systems[group.systemId]) {
      errors.push(
        `Snapshot do catálogo: sistema "${group.systemId}" (grupo ${group.code}) sem inventário.`,
      );
    }
  }

  return errors;
}

function computeStats(
  bundle: Awaited<ReturnType<typeof loadBundle>>,
  inventory: Inventory,
  batchOrderBySystem: ReadonlyMap<string, number>,
): SystemStats[] {
  const partsBySystem = new Map<string, typeof bundle.parts>();
  for (const part of bundle.parts) {
    const list = partsBySystem.get(part.systemId) ?? [];
    list.push(part);
    partsBySystem.set(part.systemId, list);
  }

  const proceduresBySystem = new Map<string, typeof bundle.procedures>();
  for (const procedure of bundle.procedures) {
    const list = proceduresBySystem.get(procedure.systemId) ?? [];
    list.push(procedure);
    proceduresBySystem.set(procedure.systemId, list);
  }

  const diagnosticsBySystem = new Map<string, typeof bundle.diagnostics>();
  for (const diagnostic of bundle.diagnostics) {
    const list = diagnosticsBySystem.get(diagnostic.systemId) ?? [];
    list.push(diagnostic);
    diagnosticsBySystem.set(diagnostic.systemId, list);
  }

  const guidedActionsBySystem = new Map<string, number>();
  for (const step of bundle.guidedPath?.steps ?? []) {
    for (const action of step.actions) {
      if (action.kind !== "part" || !action.targetId) {
        continue;
      }
      const part = bundle.parts.find((candidate) => candidate.id === action.targetId);
      if (part) {
        guidedActionsBySystem.set(
          part.systemId,
          (guidedActionsBySystem.get(part.systemId) ?? 0) + 1,
        );
      }
    }
  }

  return bundle.systems.map((system) => {
    const parts = partsBySystem.get(system.id) ?? [];
    const procedures = proceduresBySystem.get(system.id) ?? [];
    const diagnostics = diagnosticsBySystem.get(system.id) ?? [];
    const inventorySystem = inventory.systems[system.id];
    const gaps = inventorySystem?.gaps ?? [];
    const steps = procedures.flatMap((procedure) => procedure.steps);
    const sources = new Set<string>();

    for (const part of parts) {
      for (const sourceId of part.sources) {
        sources.add(sourceId);
      }
    }
    for (const procedure of procedures) {
      for (const sourceId of procedure.sources) {
        sources.add(sourceId);
      }
    }
    for (const diagnostic of diagnostics) {
      for (const sourceId of diagnostic.sources) {
        sources.add(sourceId);
      }
    }

    const gapsN1 = gaps.filter((gap) => gap.level === 1);
    const gapsN2 = gaps.filter((gap) => gap.level === 2);

    return {
      id: system.id,
      name: system.name,
      order: system.order,
      assemblyCount: system.assemblies.length,
      partCount: parts.length,
      occurrenceCount: system.occurrences.length,
      relationCount: system.relations.length,
      procedureCount: procedures.length,
      procedureStepCount: steps.length,
      torqueStepCount: steps.filter((step) => step.torque !== undefined).length,
      diagnosticCount: diagnostics.length,
      diagnosticCheckCount: diagnostics.reduce(
        (total, diagnostic) => total + diagnostic.checks.length,
        0,
      ),
      guidedActionCount: guidedActionsBySystem.get(system.id) ?? 0,
      partsWithOem: parts.filter((part) => part.oemNumbers.length > 0).length,
      oemReferenceCount: parts.reduce((total, part) => total + part.oemNumbers.length, 0),
      partsWithMaterial: parts.filter((part) => part.material !== undefined).length,
      partsWithTools: parts.filter((part) => part.tools.length > 0).length,
      partsWithWarnings: parts.filter((part) => part.warnings.length > 0).length,
      partsWithServiceNotes: parts.filter((part) => part.serviceNotes.length > 0).length,
      partsWithSvg: parts.filter((part) =>
        part.media.some((media) => media.url.startsWith("/part-illustrations/")),
      ).length,
      partsWithDescription: parts.filter((part) => part.beginner?.description).length,
      partsWithAnalogy: parts.filter((part) => part.beginner?.analogy).length,
      sources,
      gaps,
      gapsByLevel: {
        1: gapsN1.length,
        2: gapsN2.length,
      },
      gapsN1Fichas: gapsN1.filter((gap) => gap.form === "ficha").length,
      gapsN1Kits: gapsN1.filter((gap) => gap.form === "kit").length,
      gapsN2: gapsN2.length,
      dataGapCount: inventorySystem?.dataGaps.length ?? 0,
      batchOrder: batchOrderBySystem.get(system.id) ?? null,
    };
  });
}

function table(headers: string[], rows: string[][]): string {
  const widths = headers.map((_, column) =>
    Math.max(3, headers[column]?.length ?? 0, ...rows.map((row) => row[column]?.length ?? 0)),
  );
  const renderRow = (cells: readonly string[]): string =>
    `| ${widths.map((width, column) => (cells[column] ?? "").padEnd(width)).join(" | ")} |`;
  const header = renderRow(headers);
  const separator = `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`;
  return [header, separator, ...rows.map((row) => renderRow(row))].join("\n");
}

function gapRows(gaps: readonly Gap[]): string[][] {
  const order = { P0: 0, P1: 1, P2: 2 } as const;
  return [...gaps]
    .sort(
      (a, b) =>
        a.level - b.level ||
        order[a.priority as keyof typeof order] - order[b.priority as keyof typeof order] ||
        a.name.localeCompare(b.name, "pt-BR"),
    )
    .map((gap) => [
      gap.name,
      gap.form === "ficha" ? "ficha" : "kit",
      `N${gap.level}`,
      gap.priority,
      gap.groups.map((code) => `\`${code}\``).join(", "),
      gap.note,
    ]);
}

function renderMainDoc(
  bundle: Awaited<ReturnType<typeof loadBundle>>,
  inventory: Inventory,
  catalog: CatalogSnapshot,
  stats: readonly SystemStats[],
): string {
  const totals = stats.reduce(
    (acc, system) => ({
      parts: acc.parts + system.partCount,
      assemblies: acc.assemblies + system.assemblyCount,
      occurrences: acc.occurrences + system.occurrenceCount,
      relations: acc.relations + system.relationCount,
      procedures: acc.procedures + system.procedureCount,
      procedureSteps: acc.procedureSteps + system.procedureStepCount,
      torqueSteps: acc.torqueSteps + system.torqueStepCount,
      diagnostics: acc.diagnostics + system.diagnosticCount,
      diagnosticChecks: acc.diagnosticChecks + system.diagnosticCheckCount,
      partsWithOem: acc.partsWithOem + system.partsWithOem,
      oemReferences: acc.oemReferences + system.oemReferenceCount,
      partsWithMaterial: acc.partsWithMaterial + system.partsWithMaterial,
      partsWithTools: acc.partsWithTools + system.partsWithTools,
      partsWithWarnings: acc.partsWithWarnings + system.partsWithWarnings,
      partsWithServiceNotes: acc.partsWithServiceNotes + system.partsWithServiceNotes,
      partsWithSvg: acc.partsWithSvg + system.partsWithSvg,
      partsWithDescription: acc.partsWithDescription + system.partsWithDescription,
      partsWithAnalogy: acc.partsWithAnalogy + system.partsWithAnalogy,
      n1Fichas: acc.n1Fichas + system.gapsN1Fichas,
      n1Kits: acc.n1Kits + system.gapsN1Kits,
      n2: acc.n2 + system.gapsN2,
      n1: acc.n1 + (system.gapsByLevel[1] ?? 0),
      dataGaps: acc.dataGaps + system.dataGapCount,
    }),
    {
      parts: 0,
      assemblies: 0,
      occurrences: 0,
      relations: 0,
      procedures: 0,
      procedureSteps: 0,
      torqueSteps: 0,
      diagnostics: 0,
      diagnosticChecks: 0,
      partsWithOem: 0,
      oemReferences: 0,
      partsWithMaterial: 0,
      partsWithTools: 0,
      partsWithWarnings: 0,
      partsWithServiceNotes: 0,
      partsWithSvg: 0,
      partsWithDescription: 0,
      partsWithAnalogy: 0,
      n1Fichas: 0,
      n1Kits: 0,
      n2: 0,
      n1: 0,
      dataGaps: 0,
    },
  );

  const totalGaps = totals.n1 + totals.n2;
  const projectedN1Parts = bundle.parts.length + totals.n1Fichas;
  const lines: string[] = [];

  lines.push(
    "# Cobertura do catálogo Gol G2 — diagnóstico e mapa de lacunas",
    "",
    `> Documento gerado por \`pnpm content:coverage --write\` em ${inventory.dataAsOf} a partir do conteúdo do veículo \`${VEHICLE_ID}\`, do inventário \`tools/content-coverage/data/gol-g2-inventory.json\` e do snapshot \`tools/content-coverage/data/catalog-gol-g2-2008.json\`.`,
    "> Não editar manualmente: atualize o conteúdo/inventário e regenere. O plano operacional está em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md); o mapa completo dos grupos do catálogo está em [coverage-catalogo-gol-g2-2008.md](coverage-catalogo-gol-g2-2008.md).",
    "",
    "## 1. Resumo executivo",
    "",
    `- **Base atual:** ${totals.parts} peças em ${bundle.systems.length} sistemas, ${totals.assemblies} montagens, ${totals.occurrences} ocorrências e ${totals.relations} relações mecânicas.`,
    `- **Didática e mídia:** ${totals.partsWithDescription}/${totals.parts} peças com explicação simples, ${totals.partsWithAnalogy}/${totals.parts} com analogia e ${totals.partsWithSvg}/${totals.parts} com ilustração SVG própria. A prévia 3D detalhada cobre todas as ${totals.parts} peças (25 no motor, 139 em nós de cena e 10 por reuso de nó) e não depende mais de modelos procedurais (validado por \`scenePartModels.test.ts\`).`,
    `- **Prática:** ${totals.procedures} procedimentos (${totals.procedureSteps} etapas, ${totals.torqueSteps} com torque estruturado), ${totals.diagnostics} diagnósticos (${totals.diagnosticChecks} verificações) e ${bundle.guidedPath?.steps.length ?? 0} etapas na trilha guiada. Todos os sistemas têm ao menos 1 procedimento e 1 diagnóstico.`,
    `- **Oficina (dados duros):** ${totals.partsWithOem}/${totals.parts} peças com OEM (${totals.oemReferences} referências ao todo, ~${(totals.oemReferences / (totals.partsWithOem || 1)).toFixed(1).replace(".", ",")} por peça com OEM); ${totals.partsWithMaterial}/${totals.parts} com material; ${totals.partsWithServiceNotes}/${totals.parts} com notas de serviço; ${totals.partsWithTools}/${totals.parts} com ferramentas. **É aqui que está a maior lacuna.**`,
    `- **Lacunas mapeadas:** ${totalGaps} itens — ${totals.n1} de Nível 1 (${totals.n1Fichas} novas fichas + ${totals.n1Kits} kits de fixação/vedação/acabamento) e ${totals.n2} de Nível 2 (internos/oficina). Se todo o Nível 1 for concluído, o catálogo passa de ${bundle.parts.length} para ~${projectedN1Parts} fichas de peça, com mais de uma centena de micro-peças dentro de kits — sem transformar cada parafuso em card.`,
    `- **Universo do catálogo G2 (Edição 06/2008):** ${formatNumber(catalog.totals.pdfPages)} páginas, ${catalog.totals.groups} grupos e ${formatNumber(catalog.totals.parsedEntries)} entradas extraídas automaticamente; ${formatNumber(catalog.totals.entriesMentioning505)} citam literalmente a aplicação 505 (piso aproximado, ver ressalvas). O catálogo cobre todas as versões Gol/Saveiro 1994–2002; o laboratório foca a 505 base (Gol 2 portas 1.6 AP-1600 CFI, 1995).`,
    "- **Estratégia:** níveis 1/2/3 + apresentação em camadas (Entender → No carro → Oficina) + micro-peças agrupadas em kits. O plano em lotes verticais está em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md).",
    "",
    "## 2. Como ler os níveis",
    "",
    table(
      ["Nível", "Definição", "Entra como"],
      [
        [
          "**Nível 1 — núcleo de serviço**",
          inventory.levels["1"] ?? "",
          "Ficha própria + kit vinculado quando houver micro-peças",
        ],
        [
          "**Nível 2 — funcionamento interno**",
          inventory.levels["2"] ?? "",
          "Ficha ou kit em modo Oficina; não aparece por padrão ao iniciante",
        ],
        [
          "**Nível 3 — catálogo completo G2**",
          inventory.levels["3"] ?? "",
          "Busca/consulta sob demanda (referência), nunca navegação padrão",
        ],
      ],
    ),
    "",
    "**Princípios editoriais:**",
    "",
    ...inventory.principles.map((principle) => `- ${principle}`),
    "",
    "## 3. Radiografia atual por sistema",
    "",
    table(
      [
        "Sistema",
        "Peças",
        "Mont.",
        "Ocorr.",
        "Rel.",
        "Proc. (torques)",
        "Diag. (checks)",
        "OEM",
        "Material",
        "Lacunas N1 (ficha+kit)",
        "Lacunas N2",
        "Novas fichas N1",
      ],
      [
        ...stats.map((system) => [
          `${system.order}. ${system.name}`,
          String(system.partCount),
          String(system.assemblyCount),
          String(system.occurrenceCount),
          String(system.relationCount),
          `${system.procedureCount} (${system.torqueStepCount})`,
          `${system.diagnosticCount} (${system.diagnosticCheckCount})`,
          `${system.partsWithOem}/${system.partCount}`,
          `${system.partsWithMaterial}/${system.partCount}`,
          `${system.gapsByLevel[1] ?? 0} (${system.gapsN1Fichas}+${system.gapsN1Kits})`,
          String(system.gapsN2),
          String(system.gapsN1Fichas),
        ]),
        [
          "**Total**",
          `**${totals.parts}**`,
          `**${totals.assemblies}**`,
          `**${totals.occurrences}**`,
          `**${totals.relations}**`,
          `**${totals.procedures} (${totals.torqueSteps})**`,
          `**${totals.diagnostics} (${totals.diagnosticChecks})**`,
          `**${totals.partsWithOem}/${totals.parts}**`,
          `**${totals.partsWithMaterial}/${totals.parts}**`,
          `**${totals.n1} (${totals.n1Fichas}+${totals.n1Kits})**`,
          `**${totals.n2}**`,
          `**${totals.n1Fichas}**`,
        ],
      ],
    ),
    "",
    "### Dimensões de cobertura",
    "",
    table(
      ["Dimensão", "O que mede", "Estado atual", "Leitura"],
      [
        [
          "**Identidade e navegação**",
          "Peça com ocorrência, sistema, montagem e relações",
          `${totals.occurrences}/${totals.parts} ocorrências · ${totals.relations} relações`,
          "Base sólida; relações ainda concentradas em matesWith/elétricas/fluido — ampliar fixação/vedação com kits.",
        ],
        [
          "**Didática**",
          "Explicação simples, analogia, mídia e localização",
          `${pct(totals.partsWithDescription, totals.parts)} descrição · ${pct(totals.partsWithAnalogy, totals.parts)} analogia · ${pct(totals.partsWithSvg, totals.parts)} SVG`,
          "Cobertura total; manter o mesmo padrão em cada peça nova.",
        ],
        [
          "**3D**",
          "Prévia 3D detalhada própria por peça",
          "Todas as peças (25 motor + 139 cena + 10 reuso)",
          "Completo, mas o orçamento de GLBs está apertado (ver riscos no plano).",
        ],
        [
          "**Oficina**",
          "OEM, material, medidas, torques, ferramentas, variantes",
          `${pct(totals.partsWithOem, totals.parts)} OEM · ${pct(totals.partsWithMaterial, totals.parts)} material · ${totals.torqueSteps} etapas com torque`,
          "Prioridade máxima: dados estruturados e kits de fixação/vedação.",
        ],
        [
          "**Prática**",
          "Procedimentos, diagnósticos, quiz e trilha",
          `${totals.procedures} proc. · ${totals.diagnostics} diag. · ${bundle.guidedPath?.steps.length ?? 0} etapas`,
          "Todo sistema tem ao menos 1 de cada; faltam procedimentos de troca reais e diagnósticos mais profundos.",
        ],
        [
          "**Lacunas mapeadas**",
          "Itens candidatos com grupo de catálogo",
          `${totalGaps} itens em 8 lotes`,
          "Inventário vivo; diminui conforme os lotes são concluídos.",
        ],
      ],
    ),
    "",
    "## 4. Universo do catálogo G2 × escopo do laboratório",
    "",
    `O snapshot de **${catalog.sourceTitle}** foi extraído com \`${catalog.extraction.tool}\` em ${catalog.extraction.date}. ${catalog.extraction.note}`,
    "",
    `- **Escala bruta:** ${formatNumber(catalog.totals.pdfPages)} páginas (${formatNumber(catalog.totals.mappedPages)} mapeadas em grupos), ${catalog.totals.groups} grupos, ${catalog.totals.distinctSectionTitles} títulos de seção distintos.`,
    `- **Entradas:** ${formatNumber(catalog.totals.parsedEntries)} itens extraídos (${formatNumber(catalog.totals.distinctParsedOemRefs)} referências OEM distintas aproximadas).`,
    `- **Aplicação 505:** ${formatNumber(catalog.totals.entriesMentioning505)} entradas citam literalmente “505” em suas aplicações (${formatNumber(catalog.totals.distinctOemRefsMentioning505)} referências distintas). Isso é um **piso**, não o total aplicável: muitas páginas usam códigos de acabamento/data e o parser não captura todas as variações de layout.`,
    "- **Conclusão de escopo:** não faz sentido cadastrar milhares de SKUs como cards. O Nível 1/2 cobre o que o dono vive; o Nível 3 fica para busca/consulta futura por OEM ou descrição, com citação de grupo/página.",
    "",
    table(
      [
        "Sistema",
        "Peças hoje",
        "Grupos no catálogo",
        "Páginas",
        "Entradas extraídas",
        "Citações 505",
      ],
      [
        ...stats.map((system) => {
          const cat = catalog.systemTotals[system.id] ?? {
            groups: 0,
            pages: 0,
            entries: 0,
            hits505: 0,
          };
          return [
            system.name,
            String(system.partCount),
            String(cat.groups),
            String(cat.pages),
            formatNumber(cat.entries),
            String(cat.hits505),
          ];
        }),
        [
          "Insumos/ferramentas/fluidos (fora do catálogo didático)",
          "—",
          String(catalog.systemTotals.insumos?.groups ?? 0),
          String(catalog.systemTotals.insumos?.pages ?? 0),
          formatNumber(catalog.systemTotals.insumos?.entries ?? 0),
          String(catalog.systemTotals.insumos?.hits505 ?? 0),
        ],
      ],
    ),
    "",
    "O detalhamento grupo a grupo (código, páginas, entradas e título) está em [coverage-catalogo-gol-g2-2008.md](coverage-catalogo-gol-g2-2008.md).",
    "",
    "## 5. Mapa de lacunas por lote vertical",
    "",
    "Os lotes são fatias verticais: cada um fecha um conjunto de sistemas em conteúdo, 3D, prática e dados. A ordem e os critérios de saída estão em [plan-cobertura-gol-g2.md](plan-cobertura-gol-g2.md).",
    "",
  );

  for (const batch of [...inventory.batches].sort((a, b) => a.order - b.order)) {
    const batchLabel = batch.id.replace("lote-", "Lote ");
    lines.push(`### ${batchLabel} — ${batch.title}`, "", `**Objetivo:** ${batch.objective}`, "");
    for (const systemId of batch.systems) {
      const system = stats.find((candidate) => candidate.id === systemId);
      const inv = inventory.systems[systemId];
      if (!system || !inv) {
        continue;
      }
      const newN1Fichas = system.gapsN1Fichas;
      const newN1Kits = system.gapsN1Kits;
      const n2Label = system.gapsN2 === 1 ? "1 item N2" : `${system.gapsN2} itens N2`;
      lines.push(
        `#### ${system.order}. ${system.name} (\`${system.id}\`) — ${system.partCount} peças hoje · +${newN1Fichas} fichas N1 + ${newN1Kits} kits N1 · ${n2Label}`,
        "",
        `**Meta do sistema:** ${inv.goal}`,
        "",
        `**Foco de micro-peças e dados:** ${inv.microFocus}`,
        "",
        table(
          ["Candidato", "Forma", "Nível", "Prioridade", "Grupo(s)", "Por que / observação"],
          gapRows(inv.gaps),
        ),
        "",
        "**Lacunas de dados e oficina:**",
        "",
        ...inv.dataGaps.map((gap) => `- ${gap}`),
        "",
        `**Prática sugerida:** procedimentos — ${inv.practice.procedures.join("; ")}. Diagnósticos — ${inv.practice.diagnostics.join("; ")}.`,
        "",
      );
    }
  }

  lines.push(
    "## 6. Arquitetura de apresentação — detalhe máximo sem sobrecarga",
    "",
    "A regra é **divulgação progressiva**: o detalhe existe todo, mas só aparece quando o usuário pede ou quando precisa. A navegação superior continua com as mesmas áreas (Catálogo, Trilha, Vista 3D, Procedimentos, Diagnóstico, Quiz); o detalhe mora dentro da ficha e do mapa do sistema.",
    "",
    "### 6.1 Camadas de profundidade",
    "",
    "1. **Carro inteiro** — mapa dos 17 sistemas (3D, ilustração e lista). Cada sistema mostra três estados de domínio: **explorado** (viu peças), **entendido** (leu/ouviu um resumo ou ouviu o modo simples) e **praticado** (concluiu procedimento, diagnóstico ou quiz ligado ao sistema). Um botão “continuar de onde parei” leva ao próximo marco.",
    "2. **Sistema** — árvore de montagens, contagens honestas (peças, kits, procedimentos, diagnósticos), objetivo do sistema em uma frase e “comece por aqui”. Nunca despejar a lista completa de SKUs do catálogo industrial nesta camada.",
    "3. **Montagem** — peças da montagem, relações e vizinhança. Os nós de fixação/vedação aparecem como um bloco “kit” recolhido, com contagem.",
    "4. **Peça** — ficha em três camadas internas (não são novas abas globais):",
    "   - **Entender (padrão):** nome, função em 1 frase, explicação em português simples, analogia e o aviso mais importante. É o que já existe hoje no topo da ficha.",
    "   - **No carro:** onde fica, mini-mapa/3D com destaque, o que se conecta (relações), peças vizinhas, procedimentos e diagnósticos ligados.",
    "   - **Oficina:** tabela de dados duros (material, medidas, torques, folgas, capacidade, OEM/variante, confiança e fonte por linha), kit de fixação/vedação, ferramentas, notas de serviço e histórico de revisão.",
    "5. **Micro-peça / medida** — linha dentro do kit ou da tabela de oficina, pesquisável e clicável, mas nunca um card solto no catálogo. A busca mostra “faz parte de [peça-mãe]”.",
    "",
    "### 6.2 Modos de densidade",
    "",
    table(
      ["Modo", "Para quem", "Comportamento", "Persistência"],
      [
        [
          "**Essencial (padrão)**",
          "Iniciante / primeira visita",
          "Mostra Entender + 3D + localização + 3 relações/ligações e botões de prática. Dados de oficina ficam atrás de “Abrir detalhes técnicos”.",
          "Padrão do aparelho; não assusta quem nunca abriu um catálogo.",
        ],
        [
          "**Oficina**",
          "Dono que vai comprar/inspecionar",
          "Abre Oficina por padrão, com tabela de dados, kits expandidos, códigos OEM, variantes/ano e fontes; ferramentas e torques visíveis.",
          "Preferência local por veículo (mesma base dos backups atuais).",
        ],
        [
          "**Explorar tudo (busca)**",
          "Consulta pontual",
          "Resultados agrupados por tipo: peças, kits/micro-peças, medidas/torques, procedimentos, diagnósticos. Sem rolagem infinita de SKUs.",
          "Sob demanda; nunca é a entrada padrão.",
        ],
      ],
    ),
    "",
    "### 6.3 Regras de agrupamento e anti-sobrecarga",
    "",
    "- **Kits em vez de cards:** parafusos, arruelas, anéis, molas, presilhas, abraçadeiras e lâmpadas vivem em kits ligados à peça-mãe (tabela: nome, quantidade, medida/rosca, posição, torque, OEM, fonte). Um fusível ou uma lâmpada nunca geram card próprio.",
    "- **Ficha de insumo:** óleo, fluido de arrefecimento, DOT 4 e óleo de câmbio aparecem como um bloco de “Insumos e capacidades” do sistema/procedimento, não como peça.",
    "- **Fonte única de verdade:** um sensor pode ser citado em mais de um sistema, mas tem uma ficha dona e links cruzados. Não duplicar explicação.",
    "- **Confiança por dado:** cada medida/torque/OEM tem selo `confirmado em fonte` ou `confirmar na unidade`; campos vazios nunca viram zero ou valor “provável”.",
    "- **Rótulos humanos:** “Separar peças”, “Oficina”, “Detalhes técnicos e do manual”; nada de jargão sem explicação.",
    "- **Limite visual:** no máximo 3 blocos primários por tela; o resto em seções recolhíveis bem rotuladas. No celular, a ficha continua em folha inferior com rolagem própria.",
    "- **Acessibilidade mantida:** alvos ≥44 px, foco visível, teclado, `aria-expanded`, contraste AA, `prefers-reduced-motion`, sem depender só de cor.",
    "",
    "### 6.4 Progressão e sensação de quebra-cabeça montado",
    "",
    "- **Mapa de domínio por sistema:** barra discreta de 3 estados (explorado/entendido/praticado) no mapa dos 17 sistemas; clicar mostra “próximo passo” (ex.: “faltam 2 peças para explorar Arrefecimento”).",
    "- **Marcos de sistema:** ao completar Nível 1 de um sistema, selo local “Arrefecimento Nível 1 completo” e sugestão do próximo lote (sem bloquear nada).",
    "- **Trilha guiada atual (10 etapas)** continua sendo o caminho para quem quer começar do zero; os lotes alimentam novas etapas/atalhos sem virar aula obrigatória.",
    "- **Modo oficina não é jogo:** conquistas continuam leves e locais; nenhum ranking ou coleta compulsiva.",
    "",
    "## 7. Critérios de pronto (DoD)",
    "",
    "Cada item Nível 1/2 só é dado como concluído quando:",
    "",
    "1. **Conteúdo:** ficha JSON com `function`, `location`, `beginner.description`, `beginner.analogy`, material/medidas quando houver fonte, OEMs/variações, ferramentas, avisos, notas de serviço, fontes e `review.status: reviewed` (nunca `verified` sem conferência física).",
    "2. **Relações e ocorrência:** peça presente na montagem correta com ocorrência; relações mecânicas que façam sentido; kit de micro-peças com quantidade e posição quando aplicável.",
    "3. **Mídia e 3D:** ilustração SVG própria de fallback e prévia 3D detalhada coerente (nó no GLB de cena/catálogo ou grupo existente), sem modelo procedural novo; se for kit, aparece na ficha-mãe sem exigir GLB próprio.",
    "4. **Prática:** ao menos um link para procedimento, diagnóstico, quiz ou trilha quando fizer sentido; procedimentos com ferramentas, segurança, ordem, torque (se documentado) e verificação.",
    "5. **Dados de oficina:** lacunas de dados do sistema revisadas; o que não houver em fonte fica explicitamente “não listado no catálogo / confirmar na unidade”.",
    "6. **Gates:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm content:lint`, `pnpm content:coverage --check`, `pnpm build`, `pnpm check:budgets`; E2E/axe/snapshots quando houver UI, assets ou rotas afetadas.",
    "7. **Registro:** atualizar o inventário (remover a lacuna concluída), regenerar relatório/plano com `pnpm content:coverage --write`, rodar `--check`, commitar em Conventional Commits e publicar conforme o fluxo do repositório.",
    "",
    "**Sistema 100% Nível 1:** todas as lacunas Nível 1 do inventário concluídas, peças com 3D/SVG, pelo menos 1 procedimento e 1 diagnóstico, dados estruturantes revisados e checklist de conferência física pendente documentado.",
    "",
    "## 8. Fontes e método",
    "",
    `- **Conteúdo:** bundle público \`${VEHICLE_ID}\` (${bundle.sources.length} fontes catalogadas em \`sources.json\`, das quais ${stats.reduce((total, system) => total + system.sources.size, 0)} citações únicas por sistema — não somar como fontes distintas).`,
    `- **Inventário:** \`tools/content-coverage/data/gol-g2-inventory.json\` (curadoria de lacunas e lotes; validado pelo script contra os IDs do conteúdo e os códigos do snapshot).`,
    `- **Catálogo:** \`tools/content-coverage/data/catalog-gol-g2-2008.json\` — snapshot de cabeçalhos/contagens do PDF local \`${catalog.localFile}\`, citado como fonte \`${catalog.sourceId}\`. O PDF, desenhos e pranchas não são redistribuídos.`,
    `- **Regenerar:** \`pnpm content:coverage --write\`; conferir: \`pnpm content:coverage --check\`; resumo no terminal: \`pnpm content:coverage\`.`,
    "",
  );

  return `${lines.join("\n")}`;
}

function renderPlanDoc(inventory: Inventory, stats: readonly SystemStats[]): string {
  const totalNewN1Fichas = stats.reduce((total, system) => total + system.gapsN1Fichas, 0);
  const totalNewN1Kits = stats.reduce((total, system) => total + system.gapsN1Kits, 0);
  const totalN2 = stats.reduce((total, system) => total + system.gapsN2, 0);
  const lines: string[] = [];

  lines.push(
    "# Plano de continuidade — cobertura detalhada do Gol G2",
    "",
    `> Plano vivo gerado por \`pnpm content:coverage --write\` em ${inventory.dataAsOf}. Diagnóstico e inventário completo: [coverage-gol-g2.md](coverage-gol-g2.md).`,
    "",
    "## 1. Decisão de produto",
    "",
    "O laboratório vai atrás do **quebra-cabeça completo do Gol G2**, mas com **divulgação progressiva**:",
    "",
    "- **Nível 1 (núcleo de serviço)** entra como ficha + kit vinculado, com 3D/SVG, texto simples, dados de fonte e prática.",
    "- **Nível 2 (interno/oficina)** entra em fichas/kits marcados como modo Oficina, sem poluir a primeira leitura.",
    "- **Nível 3 (catálogo industrial completo)** fica para consulta/busca futura; nunca é a navegação padrão.",
    "- **Micro-peças** (parafusos, anéis, abraçadeiras, lâmpadas, fusíveis) viram linhas de kit com quantidade, medida, posição e torque — não cards soltos.",
    "- **Opções da unidade** (A/C, direção hidráulica, vidros/travas elétricas, limpador traseiro, alarme) são condicionais: só cadastrar após confirmação na unidade física; nunca presumir.",
    "- **Verdade:** sem fonte ou conferência física, fica pendente. `reviewed` é o teto sem revisão humana; `verified` só com revisor, data e evidência.",
    "",
    `**Horizonte do plano:** ${totalNewN1Fichas} novas fichas Nível 1, ${totalNewN1Kits} kits Nível 1 e ${totalN2} itens Nível 2 mapeados em 8 lotes. As contagens diminuem conforme o inventário é concluído.`,
    "",
    "## 2. Antes de conteúdo: fundação do detalhe (Fase A)",
    "",
    "A fundação do detalhe progressivo já está implementada no ADR 0004 (schema, lint/testes, ficha em camadas, densidade Essencial/Oficina, busca agrupada e política de mídia/GLBs), com o piloto de Arrefecimento preenchido. Falta o mapa de domínio por sistema antes de escalar o conteúdo:",
    "",
    "- [x] **ADR 0004 — camadas de detalhe e micro-peças**: registrar níveis 1/2/3, modos Essencial/Oficina, kits de fixação/vedação e busca agrupada.",
    "- [x] **Schema (campos opcionais/default, sem quebrar as 103 fichas atuais):**",
    "  - `technicalFacts[]` por peça: rótulo, valor/rótulo de faixa/unidade, fonte(s), confiança, status (`reviewed` ou `to-confirm`), observação. Cobre torques, folgas, dimensões, capacidades e medidas sem inventar precisão.",
    "  - `kits[]` / micro-peças vinculadas à peça-mãe ou montagem: id, tipo (fixador, vedação, presilha, lâmpada, fusível, insumo etc.), nome, quantidade, especificação (rosca/medida), posição, torque, OEMs, fontes, status.",
    "  - `optionalEquipment`/`applicability` simples para marcar “confirmar na unidade / opcional” sem esconder a peça.",
    "  - `fluidSpecs` ou bloco de insumos por sistema (óleo, arrefecimento, DOT 4, câmbio, A/C).",
    "- [x] **Loader, lint e testes:** validar IDs/quantidades/fontes dos kits e fatos, impedir duplicação de peça-mãe, manter privacidade e retrocompatibilidade; `content:lint`, `test` e `content:coverage --check` no CI.",
    "- [x] **UI progressiva:** ficha em três camadas internas (Entender / No carro / Oficina), preferência de densidade Essencial/Oficina persistida localmente e buscável, busca agrupada por tipo; manter abas globais atuais, acessibilidade e snapshots.",
    "- [x] **Mapa de domínio por sistema:** estados explorado/entendido/praticado no mapa/lista de sistemas e “continuar de onde parei”.",
    "- [x] **Mídia e 3D:** política para novos nós sem estourar o orçamento de GLBs (reaproveitar geometria, comprimir mais, dividir por sistema ou elevar teto com decisão explícita registrada).",
    "",
    "## 3. Lotes verticais",
    "",
    "Cada lote é uma fatia vertical completa (conteúdo + dados + mídia/3D + prática + testes). Não avançar para o próximo antes de fechar o critério de saída do anterior — a regra de ouro do projeto continua valendo.",
    "",
    table(
      ["Lote", "Título", "Sistemas", "N1 (fichas + kits)", "N2", "Objetivo"],
      [
        ...inventory.batches.map((batch) => {
          const batchStats = batch.systems
            .map((id) => stats.find((system) => system.id === id))
            .filter((system): system is SystemStats => system !== undefined);
          return [
            `${batch.order}`,
            `**${batch.title}**`,
            batch.systems.map((id) => `\`${id}\``).join(", "),
            `${batchStats.reduce((t, s) => t + (s.gapsByLevel[1] ?? 0), 0)} (${batchStats.reduce((t, s) => t + s.gapsN1Fichas, 0)} + ${batchStats.reduce((t, s) => t + s.gapsN1Kits, 0)})`,
            String(batchStats.reduce((t, s) => t + s.gapsN2, 0)),
            batch.objective,
          ];
        }),
      ],
    ),
    "",
    "Critérios de saída de cada lote:",
    "",
    ...inventory.batches.flatMap((batch) => [
      `### Lote ${batch.order} — ${batch.title}`,
      "",
      ...batch.exitCriteria.map(
        (criterion) =>
          `- [${batch.id === "lote-0" || batch.id === "lote-1" || batch.id === "lote-2" || batch.id === "lote-3" || batch.id === "lote-4" || batch.id === "lote-5" || batch.id === "lote-6" || batch.id === "lote-7" ? "x" : " "}] ${criterion}`,
      ),
      "",
    ]),
    "Critérios detalhados de DoD por peça/sistema e a arquitetura de apresentação estão em [coverage-gol-g2.md](coverage-gol-g2.md) seções 6 e 7.",
    "",
    "## 4. Lote 0 em detalhe — concluído (histórico)",
    "",
    "**Piloto concluído:** Arrefecimento (hoje com 9 peças, 4 procedimentos e 3 diagnósticos; ~6,0 L de capacidade e dados em [technical-data.md](technical-data.md)). O sistema fechou o Nível 1 e validou a fundação de detalhe progressivo; resta apenas o item Nível 2 (válvula reguladora) condicionado à conferência na unidade.",
    "",
    "### Checklist executável",
    "",
    "- [x] **Fase A (fundação):** schema de fatos/kits + lint/testes + ficha em camadas + densidade + busca agrupada + mapa de domínio.",
    "- [x] **Conteúdo Nível 1 (3 fichas novas):** Tampa do radiador; Interruptor térmico da ventoinha; Sensor de temperatura do líquido.",
    "- [x] **Conteúdo Nível 1 (7 kits):** abraçadeiras/anéis; componentes internos e vedação da bomba d'água; polia/cubo da bomba; buchas/coxins do radiador; vedação/fixação do reservatório; resistência/conector do eletroventilador; defletores/condutores de ar do radiador (P2).",
    "- [x] **Nível 2:** válvula reguladora do circuito de arrefecimento (condicional/confirmar na unidade, marcada como Nível 2/Oficina).",
    "- [x] **Dados e insumos:** capacidade ~6,0 L com aquecedor, mistura 40% aditivo VW N-052.774-A060/G11 + 60% água, termostato 85–89 °C, torque da bomba 20 Nm, pressão da tampa e temperatura do interruptor — cada linha com fonte/status.",
    "- [x] **OEMs:** extrair dos catálogos 1832/2008 para 505 base e validar etiqueta/VIN; registrar “confirmar na unidade” onde faltar.",
    "- [x] **Mídia/3D:** ilustrações SVG das 3 novas peças + nós 3D detalhados em `catalog-parts.glb` (ou reaproveitamento justificado), respeitando o orçamento de GLBs; teste do manifesto 3D.",
    "- [x] **Prática:** ampliar “Motor superaquece”; criar “Ventoinha não liga ou liga sempre” e “Consumo de água ou bolhas no reservatório”; procedimentos de troca do fluido/sangria, termostato e teste do eletroventilador/interruptor/sensor.",
    "- [x] **Validação:** `lint`, `typecheck`, `test`, `content:lint`, `content:coverage --write` + `--check`, `build`, `check:budgets`, E2E/axe/snapshots; commit e deploy.",
    "- [x] **Fechamento:** remover as lacunas concluídas do inventário e regenerar os documentos.",
    "",
    "## 5. Próxima sessão — retomar",
    "",
    "1. Nível 1 (Lotes 0–7), Nível 2 (oficina + condicionais) e Nível 3 (consulta por OEM/descrição sob demanda no modo Oficina) concluídos; o primeiro bloco de OEMs promoveu 24 fichas com citação literal 505, o segundo promoveu 48 fichas por aplicação/data (sem menção literal 505) em iluminação, limpadores, rodas, cabine, conforto, HVAC, carroceria, suspensão, freios, elétrica, instrumentação e alimentação, e o terceiro cruzou o catálogo 1832 com o 2008 e promoveu mais 8 fichas (bateria, motor de partida, solenoide, atuador CFI, sensor da borboleta, articulação de guia, fixação da roda e tampa traseira), elevando a cobertura para 152/174 peças com OEM (311 referências). O foco agora é o Gol G2: conferência física do checklist, as 22 peças restantes sem OEM (em geral Nível 2/internas, opcionais/condicionais ou sem referência isolada: tampa do radiador, válvula reguladora, pneus, correia Poly-V × trapezoidal, regulador de pressão, válvula do aquecedor, rádio, luz de placa, terceira luz de freio, pick-up, sensores etc.), revisão de dados/versões e polimento de desempenho/experiência. Laboratórios futuros ficam apenas no planejamento interno, fora do app e do manifesto, por enquanto.",
    "2. Manter os itens condicionais marcados com `applicability` (válvula reguladora de arrefecimento, pick-up do distribuidor, regulador de pressão, A/C, alto-falantes traseiros/tweeters, vidros elétricos e travas elétricas) em conferência na unidade; só considerar serviço/peças após confirmar presença e versão.",
    "3. Ao final de cada bloco: `pnpm content:coverage --write`, rodar os gates, commitar com Conventional Commits e publicar.",
    "",
    "## 6. Riscos e decisões em aberto",
    "",
    "- **Orçamento de GLBs:** o total está em 4,59 MB para um teto de 5,00 MB (7 arquivos). Os Lotes 5–8 e a onda Nível 2 reaproveitaram nós existentes sem adicionar GLB; manter a mesma política em novos itens (reaproveitar geometria, comprimir mais, separar por sistema ou elevar o teto com justificativa e medição — não esconder o estouro).",
    "- **Direitos autorais:** catálogos são fonte de fatos (OEM, nome, grupo, aplicação). Não copiar desenhos, pranchas ou tabelas inteiras; textos/3D/ilustrações do app são próprios. Manter citações e nenhum PDF no Git.",
    "- **Explosão de entidades:** segurar Nível 3 fora da navegação (índice OEM sob demanda no modo Oficina, sem cards no catálogo), micro-peças em kits e Nível 2 no modo Oficina. Se uma peça nova não tem uso didático claro, ela é Nível 3.",
    "- **Variantes/ano:** 1995 é 505 base, mas o catálogo tem mudanças por data e opcionais. Registrar aplicação por linha; não corrigir ficha existente sem evidência (ex.: divergência de embreagem 190 mm no texto atual × 210 mm no grupo 141-10 da 505 no catálogo 2008).",
    "- **Conferência física:** o checklist [verification-checklist.md](verification-checklist.md) continua pendente; sem ele nada vira `verified`.",
    "- **Tamanho da ficha:** se uma ficha passar de ~2 telas no modo Essencial, algo está no nível errado — mover detalhe para Oficina/kit.",
    "",
    "## 7. Como manter a cobertura viva",
    "",
    "```bash",
    "pnpm content:coverage             # valida inventário/snapshot e imprime o resumo",
    "pnpm content:coverage --write     # regenera os 3 documentos de cobertura",
    "pnpm content:coverage --check     # falha se os documentos estiverem desatualizados",
    "```",
    "",
    "- Ao **concluir** uma lacuna: remover o item correspondente de `tools/content-coverage/data/gol-g2-inventory.json` e regenerar os docs.",
    "- Ao **descobrir** uma lacuna: adicionar com nível, forma (ficha/kit), prioridade, grupo(s) de catálogo e observação; validar com `content:coverage`.",
    "- Ao alterar conteúdo (peças, procedimentos, diagnósticos, fontes): regenerar os docs; o CI confere `--check`.",
    "",
  );

  return `${lines.join("\n")}`;
}

function renderCatalogDoc(
  bundle: Awaited<ReturnType<typeof loadBundle>>,
  catalog: CatalogSnapshot,
  stats: readonly SystemStats[],
): string {
  const systemNames = new Map(stats.map((system) => [system.id, system.name]));
  systemNames.set("insumos", "Insumos, ferramentas e fluidos (fora do catálogo didático)");
  const lines: string[] = [];

  lines.push(
    "# Mapa do catálogo Gol/Saveiro G2 (Edição 06/2008) — grupos por sistema",
    "",
    `> Apêndice gerado por \`pnpm content:coverage --write\` em ${catalog.extraction.date} a partir do snapshot \`tools/content-coverage/data/catalog-gol-g2-2008.json\`.`,
    "",
    "## Como ler",
    "",
    `- **Fonte:** ${catalog.sourceTitle} (\`${catalog.sourceId}\`), PDF local \`${catalog.localFile}\`. O arquivo não é redistribuído; este apêndice guarda apenas fatos de planejamento (código de grupo, título, contagens).`,
    `- **Método:** ${catalog.extraction.tool}. ${catalog.extraction.note}`,
    `- **Totais:** ${formatNumber(catalog.totals.pdfPages)} páginas (${formatNumber(catalog.totals.mappedPages)} mapeadas em ${catalog.totals.groups} grupos), ${formatNumber(catalog.totals.parsedEntries)} entradas extraídas e ${formatNumber(catalog.totals.entriesMentioning505)} citações literais a “505”.`,
    "- **Uso:** cada grupo foi associado a um dos 17 sistemas do app (ou a “insumos” quando é ferramenta/fluido/tinta ou peça fora do escopo didático imediato). Essa associação orienta o inventário de lacunas e a busca futura; não é uma promessa de cadastro de todos os SKUs.",
    "",
    "## Resumo por sistema",
    "",
    table(
      ["Sistema", "Peças hoje", "Grupos", "Páginas", "Entradas extraídas", "Citações 505"],
      [
        ...stats.map((system) => {
          const totals = catalog.systemTotals[system.id] ?? {
            groups: 0,
            pages: 0,
            entries: 0,
            hits505: 0,
          };
          return [
            system.name,
            String(system.partCount),
            String(totals.groups),
            String(totals.pages),
            formatNumber(totals.entries),
            String(totals.hits505),
          ];
        }),
        [
          "Insumos/ferramentas/fluidos",
          "—",
          String(catalog.systemTotals.insumos?.groups ?? 0),
          String(catalog.systemTotals.insumos?.pages ?? 0),
          formatNumber(catalog.systemTotals.insumos?.entries ?? 0),
          String(catalog.systemTotals.insumos?.hits505 ?? 0),
        ],
      ],
    ),
    "",
    "## Grupos por sistema",
  );

  const orderedSystems = [...bundle.systems.map((system) => system.id), "insumos"];
  for (const systemId of orderedSystems) {
    const groups = catalog.groups
      .filter((group) => group.systemId === systemId)
      .sort((a, b) => a.code.localeCompare(b.code));
    if (groups.length === 0) {
      continue;
    }
    const totalPages = groups.reduce((total, group) => total + group.pages, 0);
    const totalEntries = groups.reduce((total, group) => total + group.entries, 0);
    lines.push(
      "",
      `### ${systemNames.get(systemId) ?? systemId} (\`${systemId}\`) — ${groups.length} grupos · ${totalPages} páginas · ${formatNumber(totalEntries)} entradas`,
      "",
      table(
        ["Grupo", "Páginas", "Entradas", "Citações 505", "Título no catálogo"],
        groups.map((group) => [
          `\`${group.code}\``,
          String(group.pages),
          String(group.entries),
          String(group.hits505),
          group.header.replaceAll("|", "\\|"),
        ]),
      ),
    );
  }

  lines.push("");
  return `${lines.join("\n")}`;
}

function renderSummary(stats: readonly SystemStats[]): string {
  const totals = stats.reduce(
    (acc, system) => ({
      parts: acc.parts + system.partCount,
      n1Fichas: acc.n1Fichas + system.gapsN1Fichas,
      n1Kits: acc.n1Kits + system.gapsN1Kits,
      n2: acc.n2 + system.gapsN2,
      oemParts: acc.oemParts + system.partsWithOem,
    }),
    { parts: 0, n1Fichas: 0, n1Kits: 0, n2: 0, oemParts: 0 },
  );
  const lines = [
    "Motor Aberto — cobertura do catálogo",
    `Base: ${totals.parts} peças em ${stats.length} sistemas · OEM em ${totals.oemParts}/${totals.parts} peças`,
    `Lacunas mapeadas: ${totals.n1Fichas + totals.n1Kits} Nível 1 (${totals.n1Fichas} fichas + ${totals.n1Kits} kits) · ${totals.n2} Nível 2`,
    "",
    ...stats.map(
      (system) =>
        `${String(system.order).padStart(2, " ")} ${system.id.padEnd(15)} peças ${String(system.partCount).padStart(2, " ")} | N1 ${String(system.gapsByLevel[1] ?? 0).padStart(2, " ")} (${system.gapsN1Fichas}f+${system.gapsN1Kits}k) | N2 ${String(system.gapsN2).padStart(2, " ")} | OEM ${system.partsWithOem}/${system.partCount}`,
    ),
  ];
  return lines.join("\n");
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const write = args.has("--write");
  const check = args.has("--check");
  const json = args.has("--json");

  const bundle = await loadBundle(VEHICLE_ID);
  const inventory = readJson<Inventory>(INVENTORY_PATH);
  const catalog = readJson<CatalogSnapshot>(CATALOG_PATH);

  const systemIds = new Set(bundle.systems.map((system) => system.id));
  const errors = validateData(inventory, catalog, systemIds);
  if (errors.length > 0) {
    console.error(`Cobertura inválida (${errors.length} erro(s)):`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  const batchOrderBySystem = new Map<string, number>();
  for (const batch of inventory.batches) {
    for (const systemId of batch.systems) {
      batchOrderBySystem.set(systemId, batch.order);
    }
  }

  const stats = computeStats(bundle, inventory, batchOrderBySystem);
  const outputs: { path: string; content: string }[] = [
    { path: MAIN_DOC, content: renderMainDoc(bundle, inventory, catalog, stats) },
    { path: PLAN_DOC, content: renderPlanDoc(inventory, stats) },
    { path: CATALOG_DOC, content: renderCatalogDoc(bundle, catalog, stats) },
  ];

  if (json) {
    console.log(
      JSON.stringify(
        {
          vehicleId: VEHICLE_ID,
          parts: bundle.parts.length,
          systems: stats.map((system) => ({
            id: system.id,
            parts: system.partCount,
            oemParts: system.partsWithOem,
            materialParts: system.partsWithMaterial,
            procedures: system.procedureCount,
            diagnostics: system.diagnosticCount,
            gapsN1Fichas: system.gapsN1Fichas,
            gapsN1Kits: system.gapsN1Kits,
            gapsN2: system.gapsN2,
            batchOrder: system.batchOrder,
          })),
        },
        null,
        2,
      ),
    );
    return;
  }

  if (check) {
    const stale: string[] = [];
    for (const output of outputs) {
      let current = "";
      try {
        current = readFileSync(output.path, "utf8");
      } catch {
        stale.push(output.path);
        continue;
      }
      if (current !== output.content) {
        stale.push(output.path);
      }
    }
    if (stale.length > 0) {
      console.error(
        "Documentos de cobertura desatualizados. Rode `pnpm content:coverage --write`.",
      );
      for (const path of stale) {
        console.error(`  - ${path.replace(`${REPO_ROOT}/`, "")}`);
      }
      process.exitCode = 1;
      return;
    }
    console.log("OK — documentos de cobertura atualizados e inventário válido.");
    return;
  }

  if (write) {
    for (const output of outputs) {
      writeFileSync(output.path, output.content, "utf8");
    }
    console.log(
      `Documentos atualizados: ${outputs.map((output) => output.path.replace(`${REPO_ROOT}/`, "")).join(", ")}`,
    );
  }

  console.log(renderSummary(stats));
  if (!write && !check) {
    console.log("");
    console.log(
      "Use `pnpm content:coverage --write` para regenerar os documentos e `--check` para conferir.",
    );
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
