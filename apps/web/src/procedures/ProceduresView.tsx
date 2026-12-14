import type { Assembly, Part, Procedure } from "@motor-aberto/schema";
import { useEffect, useMemo, useState } from "react";
import type { CameraPreset } from "../viewer/EngineViewer";
import LazyEngineViewer from "../viewer/LazyEngineViewer";
import { PART_VIEW_BY_ID } from "../viewer/partViews";
import { ViewerControls } from "../viewer/ViewerControls";
import { buildPartsList, partsListToCsv, partsListToText } from "./partsList";
import { getProcedureProgress, getStepFocusParts, isLastStep } from "./procedureUtils";

const STORAGE_KEY = "motor-aberto:completed-procedures";

type ProceduresViewProps = {
  parts: Part[];
  procedures: Procedure[];
  assemblies: Assembly[];
  systemName: string;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
};

function readCompletedIds(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export default function ProceduresView({
  parts,
  procedures,
  assemblies,
  systemName,
  selectedPartId,
  onSelectPart,
}: ProceduresViewProps) {
  const [procedureId, setProcedureId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [transparent, setTransparent] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("threeQuarter");
  const [completedIds, setCompletedIds] = useState<string[]>(readCompletedIds);
  const [showParts, setShowParts] = useState(false);
  const [partsCopied, setPartsCopied] = useState(false);

  const partsById = useMemo(() => new Map(parts.map((part) => [part.id, part])), [parts]);
  const assemblyById = useMemo(
    () => new Map(assemblies.map((assembly) => [assembly.id, assembly])),
    [assemblies],
  );
  const procedure = procedures.find((candidate) => candidate.id === procedureId) ?? null;
  const step = procedure?.steps[stepIndex];
  const procedureParts = useMemo(
    () => (procedure ? buildPartsList(procedure, partsById, assemblyById) : []),
    [procedure, partsById, assemblyById],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Modo privado ou storage cheio: o progresso apenas não persiste.
    }
  }, [completedIds]);

  useEffect(() => {
    if (!step) {
      return;
    }

    const firstPartId = step.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }

    if (step.partIds.some((partId) => PART_VIEW_BY_ID.get(partId)?.internal)) {
      setTransparent(true);
    }
  }, [step, onSelectPart]);

  const focusPartIds = useMemo(() => {
    if (!procedure) {
      return null;
    }
    if (!step) {
      return new Set(procedure.partIds);
    }
    return new Set(getStepFocusParts(procedure, step));
  }, [procedure, step]);

  const activeFocusPartIds = useMemo(
    () => (completed && procedure ? new Set(procedure.partIds) : focusPartIds),
    [completed, procedure, focusPartIds],
  );

  const focusPartsAttribute = activeFocusPartIds ? Array.from(activeFocusPartIds).join(",") : "";

  const startProcedure = (next: Procedure) => {
    setProcedureId(next.id);
    setStepIndex(0);
    setCompleted(false);
    setExplode(0);
    setShowLabels(true);
    setTransparent(false);
    setCameraPreset("threeQuarter");
    setShowParts(false);
    setPartsCopied(false);

    const firstPartId = next.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }
  };

  const nextStep = () => {
    if (!procedure) {
      return;
    }

    if (isLastStep(procedure, stepIndex)) {
      setCompleted(true);
      setCompletedIds((current) =>
        current.includes(procedure.id) ? current : [...current, procedure.id],
      );
      setExplode(0);
      return;
    }

    setStepIndex((current) => Math.min(current + 1, procedure.steps.length - 1));
  };

  const previousStep = () => {
    setStepIndex((current) => Math.max(0, current - 1));
    setCompleted(false);
  };

  const restartProcedure = () => {
    setStepIndex(0);
    setCompleted(false);
    setExplode(0);
    setShowLabels(true);
    setTransparent(false);
    setCameraPreset("threeQuarter");
    setShowParts(false);
    setPartsCopied(false);

    const firstPartId = procedure?.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }
  };

  const backToList = () => {
    setProcedureId(null);
    setStepIndex(0);
    setCompleted(false);
    setShowParts(false);
    setPartsCopied(false);
  };

  const copyParts = async () => {
    if (!procedure) {
      return;
    }

    try {
      await navigator.clipboard.writeText(partsListToText(procedure, procedureParts));
      setPartsCopied(true);
      window.setTimeout(() => setPartsCopied(false), 2000);
    } catch {
      setPartsCopied(false);
    }
  };

  const downloadPartsCsv = () => {
    if (!procedure) {
      return;
    }

    const blob = new Blob([partsListToCsv(procedureParts)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${procedure.slug}-pecas.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetViewer = () => {
    setExplode(0);
    setShowLabels(false);
    setTransparent(false);
    setCameraPreset("threeQuarter");
  };

  if (!procedure) {
    return (
      <div className="procedure-list" data-testid="procedure-list">
        <div className="procedure-intro">
          <strong>Pratique antes de abrir o carro.</strong>
          <span>
            Siga a sequência, confira ferramentas e segurança, e use o 3D para localizar cada peça.
          </span>
        </div>

        {procedures.map((item) => {
          const partNames = item.partIds
            .map((partId) => partsById.get(partId)?.name)
            .filter((name): name is string => Boolean(name));
          const isCompleted = completedIds.includes(item.id);

          return (
            <article
              className="procedure-card"
              key={item.id}
              data-testid="procedure-card"
              data-procedure-id={item.id}
            >
              <div className="procedure-card__top">
                <span className="procedure-card__system">{systemName}</span>
                {isCompleted ? (
                  <span className="badge badge--verified">concluído</span>
                ) : (
                  <span className="badge badge--draft">rascunho</span>
                )}
              </div>

              <h2>{item.title}</h2>

              <div className="procedure-card__meta">
                <span>nível {item.difficulty}/5</span>
                <span>{item.estimatedMinutes} min</span>
                <span>{item.steps.length} etapas</span>
              </div>

              <p className="procedure-card__parts">{partNames.join(" · ")}</p>
              <p className="procedure-card__safety">
                {item.safety.length} avisos de segurança · {item.tools.length} ferramentas
              </p>

              <button
                type="button"
                className="procedure-card__start"
                onClick={() => startProcedure(item)}
              >
                Iniciar procedimento
              </button>
            </article>
          );
        })}
      </div>
    );
  }

  if (!step) {
    return <p className="procedure-empty">Este procedimento ainda não tem etapas.</p>;
  }

  const progress = getProcedureProgress(procedure, stepIndex, completed);

  return (
    <div
      className="procedure-player"
      data-testid="procedure-player"
      data-procedure-id={procedure.id}
      data-step={stepIndex + 1}
    >
      <div className="procedure-player__header">
        <button type="button" className="procedure-back" onClick={backToList}>
          ← Procedimentos
        </button>
        <div>
          <span className="procedure-player__eyebrow">{systemName}</span>
          <h2>{procedure.title}</h2>
        </div>
        <div className="badges">
          <span className="badge">nível {procedure.difficulty}/5</span>
          <span className="badge">{procedure.estimatedMinutes} min</span>
          <span className="badge badge--draft">rascunho</span>
        </div>
      </div>

      <div
        className="procedure-progress"
        role="progressbar"
        aria-label="Progresso do procedimento"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="procedure-player__meta">
        Etapa {stepIndex + 1} de {procedure.steps.length}
      </div>

      <ol className="procedure-steps" aria-label="Etapas do procedimento">
        {procedure.steps.map((item, index) => {
          const isCurrent = index === stepIndex;
          const isDone = index < stepIndex || completed;

          return (
            <li key={item.id}>
              <button
                type="button"
                className={`procedure-steps__button ${isCurrent ? "is-current" : ""} ${isDone ? "is-done" : ""}`}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => {
                  setStepIndex(index);
                  setCompleted(false);
                }}
              >
                <span className="procedure-steps__number">{index + 1}</span>
                <span>{item.title}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        className="procedure-viewer"
        data-testid="procedure-viewer"
        data-focus-parts={focusPartsAttribute}
      >
        <LazyEngineViewer
          parts={parts}
          selectedPartId={selectedPartId}
          onSelectPart={onSelectPart}
          explode={explode / 100}
          showLabels={showLabels}
          transparent={transparent}
          cameraPreset={cameraPreset}
          focusPartIds={activeFocusPartIds}
        />
      </div>

      <ViewerControls
        explode={explode}
        onExplodeChange={setExplode}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((current) => !current)}
        transparent={transparent}
        onToggleTransparent={() => setTransparent((current) => !current)}
        camera={cameraPreset}
        onCameraChange={setCameraPreset}
        onReset={resetViewer}
      />

      {completed ? (
        <div className="procedure-complete" role="status">
          <div className="procedure-complete__mark" aria-hidden="true">
            ✓
          </div>
          <h2>Procedimento concluído</h2>
          <p>Você concluiu “{procedure.title}”. O progresso ficou salvo neste navegador.</p>
          <div className="procedure-complete__actions">
            <button type="button" className="procedure-complete__button" onClick={restartProcedure}>
              Refazer
            </button>
            <button type="button" className="procedure-complete__button" onClick={backToList}>
              Voltar aos procedimentos
            </button>
          </div>
        </div>
      ) : (
        <article className="procedure-step" aria-live="polite">
          <div className="procedure-step__number">{stepIndex + 1}</div>
          <div className="procedure-step__content">
            <h3>{step.title}</h3>
            <p>{step.instruction}</p>

            {step.tools.length > 0 ? (
              <div className="procedure-step__tools">
                <strong>Ferramentas:</strong> {step.tools.join(" · ")}
              </div>
            ) : null}

            {step.warning ? (
              <div className="procedure-step__warning">
                <strong>Atenção:</strong> {step.warning}
              </div>
            ) : null}

            {step.verification ? (
              <div className="procedure-step__verification">
                <strong>Verificação:</strong> {step.verification}
              </div>
            ) : null}
          </div>
        </article>
      )}

      <div className="procedure-info">
        <section className="procedure-info__card">
          <h3>Segurança</h3>
          <ul>
            {procedure.safety.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </section>

        <section className="procedure-info__card">
          <h3>Ferramentas</h3>
          <div className="procedure-info__tags">
            {procedure.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </section>
      </div>

      <div className="procedure-parts-actions">
        <button
          type="button"
          className="procedure-parts-toggle"
          data-testid="procedure-parts-toggle"
          aria-expanded={showParts}
          aria-controls="procedure-parts"
          onClick={() => setShowParts((current) => !current)}
        >
          {showParts ? "Ocultar lista de peças" : "Lista de peças"}
        </button>
      </div>

      {showParts ? (
        <section className="procedure-parts" id="procedure-parts" data-testid="procedure-parts">
          <div className="procedure-parts__header">
            <div>
              <h3>Lista de peças</h3>
              <p>
                {procedureParts.length} {procedureParts.length === 1 ? "item" : "itens"} · OEM
                extraído do catálogo VW
              </p>
            </div>
            <div className="procedure-parts__actions">
              <button type="button" className="procedure-parts__button" onClick={copyParts}>
                {partsCopied ? "Copiado" : "Copiar lista"}
              </button>
              <button type="button" className="procedure-parts__button" onClick={downloadPartsCsv}>
                Baixar CSV
              </button>
            </div>
          </div>

          <div className="procedure-parts__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Peça</th>
                  <th>OEM</th>
                  <th>Montagem</th>
                </tr>
              </thead>
              <tbody>
                {procedureParts.map((row) => (
                  <tr key={row.part.id}>
                    <td>
                      <strong>{row.part.name}</strong>
                      {row.note ? <small>{row.note}</small> : null}
                    </td>
                    <td>
                      <code>{row.oem}</code>
                    </td>
                    <td>{row.assemblyName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="procedure-parts__disclaimer">
            OEMs em rascunho. Confirmar pela VIN/ano e com o mecânico antes de comprar.
          </p>
        </section>
      ) : null}

      <div className="procedure-nav">
        <button
          type="button"
          className="procedure-nav__button"
          onClick={previousStep}
          disabled={stepIndex === 0 || completed}
        >
          Anterior
        </button>
        <button
          type="button"
          className="procedure-nav__button procedure-nav__primary"
          onClick={completed ? restartProcedure : nextStep}
        >
          {completed ? "Refazer" : isLastStep(procedure, stepIndex) ? "Concluir" : "Próxima"}
        </button>
      </div>
    </div>
  );
}
