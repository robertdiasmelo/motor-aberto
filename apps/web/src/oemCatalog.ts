import { normalizeSearch } from "./search";

export type OemCatalogGroup = {
  systemId: string;
  header: string;
};

/** Índice compacto gerado por `tools/extract_oem_catalog.py` (Nível 3/Oficina). */
export type OemCatalogData = {
  schemaVersion: number;
  sourceId: string;
  sourceTitle: string;
  generatedAt: string;
  extraction: { tool: string; note: string };
  entryCount: number;
  hits505Count: number;
  groups: Record<string, OemCatalogGroup>;
  /** [página, grupo, número OEM, denominação, aplicações] */
  entries: Array<[number, string, string, string, string]>;
};

export type OemCatalogEntry = {
  id: number;
  page: number;
  group: string;
  groupHeader: string;
  systemId: string;
  oem: string;
  description: string;
  applications: string;
  mentions505: boolean;
};

export type OemCatalogSearchOptions = {
  only505?: boolean;
  limit?: number;
};

export type OemCatalogSearchResult = {
  total: number;
  results: OemCatalogEntry[];
};

const compactAlnum = (value: string): string => value.replace(/[^a-z0-9]/g, "");

/**
 * Busca sob demanda no índice Nível 3: número OEM (com ou sem espaços/barras),
 * descrição e aplicações. Retorna vazio para menos de 2 caracteres.
 */
export function searchOemCatalog(
  data: Pick<OemCatalogData, "entries" | "groups">,
  query: string,
  { only505 = false, limit = 60 }: OemCatalogSearchOptions = {},
): OemCatalogSearchResult {
  const term = normalizeSearch(query);
  const compactTerm = compactAlnum(term);
  if (term.length < 2) {
    return { total: 0, results: [] };
  }
  const results: OemCatalogEntry[] = [];
  let total = 0;
  for (let index = 0; index < data.entries.length; index += 1) {
    const [page, group, oem, description, applications] = data.entries[index] as [
      number,
      string,
      string,
      string,
      string,
    ];
    const mentions505 = /\b505\b/.test(applications);
    if (only505 && !mentions505) {
      continue;
    }
    const searchable = normalizeSearch(`${oem} ${description} ${applications}`);
    const oemCompact = compactAlnum(normalizeSearch(oem));
    const matches =
      searchable.includes(term) || (compactTerm.length >= 3 && oemCompact.includes(compactTerm));
    if (!matches) {
      continue;
    }
    total += 1;
    if (results.length >= limit) {
      continue;
    }
    const groupMeta = data.groups[group];
    results.push({
      id: index,
      page,
      group,
      groupHeader: groupMeta?.header ?? "Grupo sem título",
      systemId: groupMeta?.systemId ?? "insumos",
      oem,
      description,
      applications,
      mentions505,
    });
  }
  return { total, results };
}
