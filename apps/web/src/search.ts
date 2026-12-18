/**
 * Normaliza texto para busca: remove acentos, caixa e espaços extras.
 * "Cárter" -> "carter"; "Válvulas" -> "valvulas".
 */
export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Verifica se algum dos campos contém o termo normalizado. */
export function matchesText(query: string, fields: readonly string[]): boolean {
  const normalized = normalizeSearch(query);
  if (!normalized) {
    return false;
  }
  return fields.some((field) => normalizeSearch(field).includes(normalized));
}
