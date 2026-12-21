import type { Diagnostic, Part, Source, System } from "@motor-aberto/schema";
import { Fragment, lazy, Suspense, useEffect, useState } from "react";
import { markDiagnosticViewed } from "../progress";
import { mentionsCompression } from "./compressionTest";
import {
  clearDiagnosticChecks,
  completedCheckCount,
  readDiagnosticChecks,
  toggleDiagnosticCheck,
  writeDiagnosticChecks,
} from "./diagnosticChecks";

const CompressionSimulator = lazy(() => import("./CompressionSimulator"));

type DiagnosticsViewProps = {
  vehicleId: string;
  diagnostics: Diagnostic[];
  parts: Part[];
  systems: System[];
  sources: Source[];
  initialDiagnosticId?: string | null;
  onDiagnosticChange?: (diagnosticId: string | null) => void;
  onSelectPart?: (partId: string) => void;
};

const URGENCY_LABELS: Record<Diagnostic["urgency"], string> = {
  low: "rotina",
  medium: "atenção",
  high: "urgente",
};

export default function DiagnosticsView({
  vehicleId,
  diagnostics,
  parts,
  systems,
  sources,
  initialDiagnosticId = null,
  onDiagnosticChange,
  onSelectPart,
}: DiagnosticsViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialDiagnosticId && diagnostics.some((item) => item.id === initialDiagnosticId)
      ? initialDiagnosticId
      : (diagnostics[0]?.id ?? null),
  );
  const [checkedChecks, setCheckedChecks] = useState(() => readDiagnosticChecks(vehicleId));
  const partById = new Map(parts.map((part) => [part.id, part]));
  const systemById = new Map(systems.map((system) => [system.id, system]));
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const selected = diagnostics.find((diagnostic) => diagnostic.id === selectedId);
  const validCheckIds = selected ? new Set(selected.checks.map((check) => check.id)) : undefined;
  const doneCount = selected ? completedCheckCount(checkedChecks, selected.id, validCheckIds) : 0;
  const showsCompressionSimulator = selected
    ? mentionsCompression(
        [
          selected.summary,
          selected.conclusion,
          ...selected.checks.flatMap((check) => [
            check.title,
            check.test,
            check.expected,
            check.ifFailed,
          ]),
        ].join(" "),
      )
    : false;

  const persistChecks = (next: typeof checkedChecks) => {
    setCheckedChecks(next);
    writeDiagnosticChecks(vehicleId, next);
  };

  useEffect(() => {
    if (selected) {
      markDiagnosticViewed(vehicleId, selected.id);
    }
  }, [vehicleId, selected]);

  useEffect(() => {
    onDiagnosticChange?.(selectedId);
  }, [onDiagnosticChange, selectedId]);

  useEffect(() => {
    return () => onDiagnosticChange?.(null);
  }, [onDiagnosticChange]);

  return (
    <div className="diagnostics">
      <section className="diagnostics__list" aria-label="Sintomas diagnosticáveis">
        {diagnostics.map((diagnostic) => {
          const selectedCard = diagnostic.id === selectedId;
          const system = systemById.get(diagnostic.systemId);
          return (
            <button
              key={diagnostic.id}
              type="button"
              className={`diagnostic-card${selectedCard ? " is-selected" : ""}`}
              data-testid="diagnostic-card"
              data-diagnostic-id={diagnostic.id}
              aria-pressed={selectedCard}
              onClick={() => setSelectedId(diagnostic.id)}
            >
              <span className="diagnostic-card__top">
                <span className="diagnostic-card__system">{system?.name ?? "Veículo"}</span>
                <span className={`diagnostic-card__urgency is-${diagnostic.urgency}`}>
                  {URGENCY_LABELS[diagnostic.urgency]}
                </span>
              </span>
              <strong>{diagnostic.title}</strong>
              <span className="diagnostic-card__symptom">{diagnostic.symptom}</span>
            </button>
          );
        })}
      </section>

      {selected ? (
        <article
          className="diagnostic-detail"
          data-testid="diagnostic-detail"
          aria-live="polite"
          key={selected.id}
        >
          <header className="diagnostic-detail__header">
            <span className={`diagnostic-card__urgency is-${selected.urgency}`}>
              {URGENCY_LABELS[selected.urgency]}
            </span>
            <h2>{selected.title}</h2>
            <p>{selected.summary}</p>
            <div className="diagnostic-progress" data-testid="diagnostic-progress">
              <span>
                {doneCount}/{selected.checks.length} verificações concluídas
              </span>
              {doneCount > 0 ? (
                <button
                  type="button"
                  className="diagnostic-progress__reset"
                  onClick={() => persistChecks(clearDiagnosticChecks(checkedChecks, selected.id))}
                >
                  Limpar verificações
                </button>
              ) : null}
            </div>
          </header>

          <ol className="diagnostic-checks">
            {selected.checks.map((check) => {
              const checkDone = (checkedChecks[selected.id] ?? []).includes(check.id);
              return (
                <li
                  key={check.id}
                  className={`diagnostic-check${checkDone ? " is-done" : ""}`}
                  data-testid="diagnostic-check"
                >
                  <span className="diagnostic-check__order" aria-hidden="true">
                    {String(check.order).padStart(2, "0")}
                  </span>
                  <div className="diagnostic-check__body">
                    <div className="diagnostic-check__title-row">
                      <h3>{check.title}</h3>
                      <label className="diagnostic-check__toggle">
                        <input
                          type="checkbox"
                          checked={checkDone}
                          onChange={() =>
                            persistChecks(
                              toggleDiagnosticCheck(checkedChecks, selected.id, check.id),
                            )
                          }
                        />
                        Concluída
                      </label>
                    </div>
                    <p>
                      <strong>Teste:</strong> {check.test}
                    </p>
                    <p>
                      <strong>Esperado:</strong> {check.expected}
                    </p>
                    <p className="diagnostic-check__failed">
                      <strong>Se falhar:</strong> {check.ifFailed}
                    </p>
                    {check.warning ? (
                      <p className="diagnostic-check__warning">{check.warning}</p>
                    ) : null}
                    {(check.partIds.length > 0 || check.tools.length > 0) && (
                      <div className="diagnostic-check__meta">
                        {check.partIds.length > 0 ? (
                          <span>
                            <strong>Peças:</strong>{" "}
                            {check.partIds.map((partId, index) => {
                              const part = partById.get(partId);
                              const name = part?.name ?? partId;
                              return (
                                <Fragment key={partId}>
                                  {index > 0 ? " · " : null}
                                  {onSelectPart && part ? (
                                    <button
                                      type="button"
                                      className="diagnostic-part-link"
                                      onClick={() => onSelectPart(partId)}
                                    >
                                      {name}
                                    </button>
                                  ) : (
                                    name
                                  )}
                                </Fragment>
                              );
                            })}
                          </span>
                        ) : null}
                        {check.tools.length > 0 ? (
                          <span>
                            <strong>Ferramentas:</strong> {check.tools.join(" · ")}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <section className="diagnostic-conclusion" aria-label="Conclusão do diagnóstico">
            <h3>Conclusão</h3>
            <p>{selected.conclusion}</p>
          </section>

          {showsCompressionSimulator ? (
            <Suspense
              fallback={
                <p className="diagnostic-detail__footer">Carregando simulador de compressão…</p>
              }
            >
              <CompressionSimulator />
            </Suspense>
          ) : null}

          <footer className="diagnostic-detail__footer">
            <p className="diagnostic-detail__review">
              Revisão: {selected.review.notes ?? "Aguardando revisão técnica."}
            </p>
            {selected.sources.length > 0 ? (
              <p className="diagnostic-detail__sources">
                <strong>Fontes:</strong>{" "}
                {selected.sources
                  .map((sourceId) => sourceById.get(sourceId)?.title ?? sourceId)
                  .join(" · ")}
              </p>
            ) : null}
          </footer>
        </article>
      ) : null}
    </div>
  );
}
