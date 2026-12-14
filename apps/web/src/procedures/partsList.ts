import type { Assembly, Part, Procedure } from "@motor-aberto/schema";

export type PartsListRow = {
  part: Part;
  assemblyName: string;
  oem: string;
  note: string;
};

export function buildPartsList(
  procedure: Procedure,
  partsById: ReadonlyMap<string, Part>,
  assemblyById: ReadonlyMap<string, Assembly>,
): PartsListRow[] {
  const seen = new Set<string>();
  const rows: PartsListRow[] = [];

  for (const partId of procedure.partIds) {
    if (seen.has(partId)) {
      continue;
    }

    const part = partsById.get(partId);
    if (!part) {
      continue;
    }

    seen.add(partId);
    rows.push({
      part,
      assemblyName: assemblyById.get(part.assemblyId)?.name ?? "—",
      oem: part.oemNumbers.length > 0 ? part.oemNumbers.join(" / ") : "sem OEM",
      note: part.serviceNotes[0] ?? "",
    });
  }

  return rows;
}

export function partsListToText(procedure: Procedure, rows: readonly PartsListRow[]): string {
  const lines = [
    `Lista de peças — ${procedure.title}`,
    `${rows.length} ${rows.length === 1 ? "item" : "itens"}`,
    "",
  ];

  for (const row of rows) {
    lines.push(`- ${row.part.name} | OEM: ${row.oem} | ${row.assemblyName}`);
    if (row.note) {
      lines.push(`  ${row.note}`);
    }
  }

  return lines.join("\n");
}

function csvField(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export function partsListToCsv(rows: readonly PartsListRow[]): string {
  const header = ["Peça", "OEM", "Montagem", "Observação"].map(csvField).join(";");
  const lines = rows.map((row) =>
    [row.part.name, row.oem, row.assemblyName, row.note].map(csvField).join(";"),
  );

  return [header, ...lines].join("\r\n");
}
