export const COMPRESSION_REFERENCE = {
  /** Referência de motor novo (Haynes 2C•2) em bar. */
  healthyMinBar: 9,
  healthyMaxBar: 12,
  /** Mínimo aceitável citado pelo Haynes em bar. */
  minimumBar: 7.5,
  /** Diferença máxima entre o maior e o menor cilindro em bar. */
  maxSpreadBar: 3,
  /** Faixa de montagem da tabela AP 1.6 8V em bar. */
  apAssemblyMinBar: 10,
  apAssemblyMaxBar: 12,
} as const;

export type CompressionStatus = "ok" | "attention" | "invalid";

export type CompressionMetrics = {
  min: number;
  max: number;
  spread: number;
  average: number;
};

export type CompressionResult = {
  status: CompressionStatus;
  title: string;
  summary: string;
  findings: string[];
  metrics?: CompressionMetrics;
};

const COMPRESSION_MENTION = /compress(?:[ãa]o|[íi]metro|[ôo]metro)/i;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function formatBar(value: number): string {
  return `${round1(value).toFixed(1).replace(".", ",")} bar`;
}

function formatIndices(indices: number[]): string {
  return indices.join(", ");
}

/** Aceita vírgula ou ponto decimal e rejeita valores fora de 0,1–30 bar. */
export function parseCompressionReading(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!normalized) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0 || value > 30) {
    return null;
  }
  return round1(value);
}

export function mentionsCompression(text: string): boolean {
  return COMPRESSION_MENTION.test(text);
}

export function evaluateCompression(
  readings: ReadonlyArray<number | null | undefined>,
): CompressionResult {
  if (
    readings.length !== 4 ||
    readings.some(
      (value) => typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > 30,
    )
  ) {
    return {
      status: "invalid",
      title: "Leituras incompletas ou inválidas",
      summary:
        "Informe as quatro leituras em bar (valores entre 0,1 e 30 bar, usando vírgula ou ponto).",
      findings: [],
    };
  }

  const values = (readings as number[]).map(round1);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = round1(values.reduce((total, value) => total + value, 0) / values.length);
  const spread = round1(max - min);
  const metrics: CompressionMetrics = { min, max, spread, average };

  const { healthyMinBar, healthyMaxBar, minimumBar, maxSpreadBar } = COMPRESSION_REFERENCE;
  const lowMinimum = values
    .map((value, index) => ({ value, cylinder: index + 1 }))
    .filter(({ value }) => value < minimumBar);
  const lowHealthy = values
    .map((value, index) => ({ value, cylinder: index + 1 }))
    .filter(({ value }) => value >= minimumBar && value < healthyMinBar);
  const highHealthy = values
    .map((value, index) => ({ value, cylinder: index + 1 }))
    .filter(({ value }) => value > healthyMaxBar);
  const spreadHigh = spread > maxSpreadBar;

  if (
    lowMinimum.length === 0 &&
    lowHealthy.length === 0 &&
    highHealthy.length === 0 &&
    !spreadHigh
  ) {
    return {
      status: "ok",
      title: "Dentro da faixa de referência",
      summary: `Mín. ${formatBar(min)} · máx. ${formatBar(max)} · diferença ${formatBar(spread)} · média ${formatBar(average)}.`,
      findings: [
        "Leituras entre 9 e 12 bar e diferença de no máximo 3 bar entre cilindros (referência de motor novo no Haynes 2C•2).",
        "A tabela AP 1.6 8V cita 10–12 bar na montagem; comparar também com o histórico do motor e o manual da unidade.",
      ],
      metrics,
    };
  }

  const findings: string[] = [];
  if (lowMinimum.length > 0) {
    findings.push(
      `Cilindro(s) ${formatIndices(lowMinimum.map(({ cylinder }) => cylinder))}: ${lowMinimum.map(({ value }) => formatBar(value)).join(", ")} — abaixo do mínimo de ${formatBar(minimumBar)}.`,
    );
  }
  if (lowHealthy.length > 0) {
    findings.push(
      `Cilindro(s) ${formatIndices(lowHealthy.map(({ cylinder }) => cylinder))}: ${lowHealthy.map(({ value }) => formatBar(value)).join(", ")} — abaixo da referência de motor novo (${formatBar(healthyMinBar)}).`,
    );
  }
  if (highHealthy.length > 0) {
    findings.push(
      `Cilindro(s) ${formatIndices(highHealthy.map(({ cylinder }) => cylinder))}: ${highHealthy.map(({ value }) => formatBar(value)).join(", ")} — acima de ${formatBar(healthyMaxBar)}; conferir manômetro, versão/relação de compressão e carbonização.`,
    );
  }
  if (spreadHigh) {
    findings.push(
      `Diferença de ${formatBar(spread)} entre o maior (${formatBar(max)}) e o menor (${formatBar(min)}) — acima do limite de ${formatBar(maxSpreadBar)}.`,
    );
  }
  findings.push(
    "Baixa em cilindros vizinhos (1–2 ou 3–4) pode indicar passagem pela junta do cabeçote; em um só cilindro, investigar válvulas, anéis ou cilindro. Confirmar com teste a seco × com óleo e teste de vazamento em oficina.",
  );
  findings.push(
    "Referência: 9–12 bar (novo), mínimo 7,5 bar e diferença máx. 3 bar (Haynes 2C•2); tabela AP 1.6 8V cita 10–12 bar. Confirmar com o manual da unidade e o compressímetro calibrado.",
  );

  const title = lowMinimum.length
    ? "Compressão abaixo do mínimo"
    : spreadHigh
      ? "Diferença excessiva entre cilindros"
      : "Leituras pedem atenção";

  return {
    status: "attention",
    title,
    summary: `Mín. ${formatBar(min)} · máx. ${formatBar(max)} · diferença ${formatBar(spread)} · média ${formatBar(average)}.`,
    findings,
    metrics,
  };
}
