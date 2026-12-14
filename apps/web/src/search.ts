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
