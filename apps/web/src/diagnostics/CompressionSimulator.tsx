import { type FormEvent, useState } from "react";
import {
  COMPRESSION_REFERENCE,
  type CompressionResult,
  evaluateCompression,
  parseCompressionReading,
} from "./compressionTest";

const CYLINDERS = ["1", "2", "3", "4"] as const;

export default function CompressionSimulator() {
  const [readings, setReadings] = useState<Record<string, string>>({
    "1": "",
    "2": "",
    "3": "",
    "4": "",
  });
  const [result, setResult] = useState<CompressionResult | null>(null);

  const updateReading = (cylinder: string, value: string) => {
    setReadings((current) => ({ ...current, [cylinder]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = CYLINDERS.map((cylinder) => parseCompressionReading(readings[cylinder] ?? ""));
    setResult(evaluateCompression(parsed));
  };

  const resultClass =
    result?.status === "ok"
      ? "is-ok"
      : result?.status === "attention"
        ? "is-attention"
        : "is-invalid";

  return (
    <section
      className="diagnostic-conclusion compression-sim"
      data-testid="compression-sim"
      aria-labelledby="compression-sim-title"
    >
      <h3 id="compression-sim-title">Teste de compressão simulado</h3>
      <p>
        Informe a leitura dos quatro cilindros em bar (ex.: 11,2). O simulador compara as leituras
        com a faixa de referência e a diferença máxima entre cilindros.
      </p>

      <form className="maintenance-form compression-sim__form" onSubmit={handleSubmit}>
        <div className="compression-sim__readings">
          {CYLINDERS.map((cylinder) => (
            <label key={cylinder}>
              Cilindro {cylinder} (bar)
              <input
                value={readings[cylinder] ?? ""}
                onChange={(event) => updateReading(cylinder, event.target.value)}
                inputMode="decimal"
                autoComplete="off"
                placeholder="ex.: 11,2"
              />
            </label>
          ))}
        </div>
        <button type="submit" className="primary-button">
          Avaliar leituras
        </button>
      </form>

      {result ? (
        <div
          className={`compression-sim__result ${resultClass}`}
          data-testid="compression-result"
          role="status"
          aria-live="polite"
        >
          <h4>{result.title}</h4>
          <p>{result.summary}</p>
          {result.findings.map((finding) => (
            <p key={finding}>{finding}</p>
          ))}
        </div>
      ) : null}

      <p>
        Referência: {COMPRESSION_REFERENCE.healthyMinBar}–{COMPRESSION_REFERENCE.healthyMaxBar} bar
        (novo) · mínimo {COMPRESSION_REFERENCE.minimumBar.toString().replace(".", ",")} bar ·
        diferença máx. {COMPRESSION_REFERENCE.maxSpreadBar} bar (Haynes 2C•2; tabela AP 1.6 8V cita{" "}
        {COMPRESSION_REFERENCE.apAssemblyMinBar}–{COMPRESSION_REFERENCE.apAssemblyMaxBar} bar).
        Simulador educativo — não substitui a medição real nem o manual da unidade.
      </p>
    </section>
  );
}
