import { describe, expect, it } from "vitest";
import {
  COMPRESSION_REFERENCE,
  evaluateCompression,
  mentionsCompression,
  parseCompressionReading,
} from "./compressionTest";

describe("simulador de compressão", () => {
  it("aceita vírgula/ponto e rejeita leituras vazias ou fora de faixa", () => {
    expect(parseCompressionReading("11,2")).toBe(11.2);
    expect(parseCompressionReading(" 10.5 ")).toBe(10.5);
    expect(parseCompressionReading("")).toBeNull();
    expect(parseCompressionReading("abc")).toBeNull();
    expect(parseCompressionReading("0")).toBeNull();
    expect(parseCompressionReading("-2")).toBeNull();
    expect(parseCompressionReading("31")).toBeNull();
  });

  it("considera dentro da referência 9–12 bar com diferença de até 3 bar", () => {
    const result = evaluateCompression([11, 11.2, 10.8, 11.1]);
    expect(result.status).toBe("ok");
    expect(result.title).toBe("Dentro da faixa de referência");
    expect(result.metrics).toEqual({ min: 10.8, max: 11.2, spread: 0.4, average: 11 });
    expect(result.findings.join(" ")).toContain("9 e 12 bar");
  });

  it("sinaliza leitura abaixo do mínimo e orienta a investigação", () => {
    const result = evaluateCompression([11, 6, 11, 11]);
    expect(result.status).toBe("attention");
    expect(result.title).toBe("Compressão abaixo do mínimo");
    expect(result.metrics).toEqual({ min: 6, max: 11, spread: 5, average: 9.8 });
    expect(result.findings.join(" ")).toContain("Cilindro(s) 2: 6,0 bar");
    expect(result.findings.join(" ")).toContain("abaixo do mínimo de 7,5 bar");
    expect(result.findings.join(" ")).toContain("junta do cabeçote");
  });

  it("sinaliza diferença excessiva mesmo com todos os cilindros ≥ 9 bar", () => {
    const result = evaluateCompression([9, 9.2, 12.5, 11]);
    expect(result.status).toBe("attention");
    expect(result.title).toBe("Diferença excessiva entre cilindros");
    expect(result.findings.join(" ")).toContain("Diferença de 3,5 bar");
    expect(result.findings.join(" ")).toContain("acima do limite de 3,0 bar");
  });

  it("sinaliza leitura baixa para motor novo e valor acima da faixa", () => {
    const below = evaluateCompression([8.5, 9.5, 10, 10.5]);
    expect(below.title).toBe("Leituras pedem atenção");
    expect(below.findings.join(" ")).toContain("abaixo da referência de motor novo");

    const high = evaluateCompression([13.5, 11, 11, 11]);
    expect(high.title).toBe("Leituras pedem atenção");
    expect(high.findings.join(" ")).toContain("acima de 12,0 bar");
  });

  it("retorna invalid para entradas incompletas ou inválidas", () => {
    expect(evaluateCompression([1, 2, 3]).status).toBe("invalid");
    expect(evaluateCompression([1, 2, 3, null]).status).toBe("invalid");
    expect(evaluateCompression([1, 2, 3, 0]).status).toBe("invalid");
    expect(COMPRESSION_REFERENCE.apAssemblyMinBar).toBe(10);
  });

  it("detecta menções a compressão em diagnósticos", () => {
    expect(mentionsCompression("Faça teste de compressão em oficina.")).toBe(true);
    expect(mentionsCompression("Use compressímetro calibrado")).toBe(true);
    expect(mentionsCompression("Compressor do ar-condicionado")).toBe(false);
  });
});
