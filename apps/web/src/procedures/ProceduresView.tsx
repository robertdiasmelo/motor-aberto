import type { Assembly, Part, Procedure, ProcedureStep } from "@motor-aberto/schema";
import { useEffect, useMemo, useState } from "react";
import type { CameraPreset } from "../viewer/EngineViewer";
import LazyEngineViewer from "../viewer/LazyEngineViewer";
import { PART_VIEW_BY_ID } from "../viewer/partViews";
import { ViewerControls } from "../viewer/ViewerControls";
import {
  buildChallengeDeck,
  type ChallengeBest,
  calculateChallengePercentage,
  getChallengeProgress,
  isNextChallengeStep,
  updateChallengeBest,
} from "./challenge";
import { buildPartsList, partsListToCsv, partsListToText } from "./partsList";
import { getProcedureProgress, getStepFocusParts, isLastStep } from "./procedureUtils";

const STORAGE_KEY = "motor-aberto:completed-procedures";
const CHALLENGE_BEST_KEY = "motor-aberto:challenge-best";
type ProcedureMode = "guided" | "challenge";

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

function readChallengeBest(): Record<string, ChallengeBest> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(CHALLENGE_BEST_KEY) ?? "{}");

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const entries = Object.entries(parsed).filter(([, value]) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return false;
      }

      const candidate = value as Partial<ChallengeBest>;
      return (
        typeof candidate.firstTry === "number" &&
        Number.isFinite(candidate.firstTry) &&
        typeof candidate.total === "number" &&
        Number.isFinite(candidate.total) &&
        candidate.total > 0
      );
    });

    return Object.fromEntries(entries) as Record<string, ChallengeBest>;
  } catch {
    return {};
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
  const [mode, setMode] = useState<ProcedureMode>("guided");
  const [challengeDeck, setChallengeDeck] = useState<ProcedureStep[]>([]);
  const [challengeCompleted, setChallengeCompleted] = useState<string[]>([]);
  const [challengeFirstTry, setChallengeFirstTry] = useState(0);
  const [challengeMistakes, setChallengeMistakes] = useState(0);
  const [challengeStepHasMistake, setChallengeStepHasMistake] = useState(false);
  const [challengeWrongStepId, setChallengeWrongStepId] = useState<string | null>(null);
  const [challengeFinished, setChallengeFinished] = useState(false);
  const [challengeBest, setChallengeBest] =
    useState<Record<string, ChallengeBest>>(readChallengeBest);

  const partsById = useMemo(() => new Map(parts.map((part) => [part.id, part])), [parts]);
  const assemblyById = useMemo(
    () => new Map(assemblies.map((assembly) => [assembly.id, assembly])),
    [assemblies],
  );
  const procedure = procedures.find((candidate) => candidate.id === procedureId) ?? null;
  const step = procedure?.steps[stepIndex];
  const isChallenge = mode === "challenge";
  const challengeCompletedCount = challengeCompleted.length;
  const lastConfirmedStep =
    isChallenge && procedure && challengeCompletedCount > 0
      ? procedure.steps[challengeCompletedCount - 1]
      : undefined;
  const activeStep = isChallenge ? lastConfirmedStep : step;
  const challengeRemaining = useMemo(
    () => challengeDeck.filter((candidate) => !challengeCompleted.includes(candidate.id)),
    [challengeDeck, challengeCompleted],
  );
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
    try {
      window.localStorage.setItem(CHALLENGE_BEST_KEY, JSON.stringify(challengeBest));
    } catch {
      // Sem storage: o melhor resultado do desafio vale só para esta sessão.
    }
  }, [challengeBest]);

  useEffect(() => {
    if (!activeStep) {
      return;
    }

    const firstPartId = activeStep.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }

    if (activeStep.partIds.some((partId) => PART_VIEW_BY_ID.get(partId)?.internal)) {
      setTransparent(true);
    }
  }, [activeStep, onSelectPart]);

  const focusPartIds = useMemo(() => {
    if (!procedure) {
      return null;
    }
    if (isChallenge) {
      if (!lastConfirmedStep) {
        return new Set(procedure.partIds);
      }
      return new Set(getStepFocusParts(procedure, lastConfirmedStep));
    }
    if (!step) {
      return new Set(procedure.partIds);
    }
    return new Set(getStepFocusParts(procedure, step));
  }, [isChallenge, lastConfirmedStep, procedure, step]);

  const activeFocusPartIds = useMemo(
    () =>
      (completed || challengeFinished) && procedure ? new Set(procedure.partIds) : focusPartIds,
    [challengeFinished, completed, procedure, focusPartIds],
  );

  const focusPartsAttribute = activeFocusPartIds ? Array.from(activeFocusPartIds).join(",") : "";

  const startProcedure = (next: Procedure, nextMode: ProcedureMode = "guided") => {
    setProcedureId(next.id);
    setMode(nextMode);
    setStepIndex(0);
    setCompleted(false);
    setExplode(0);
    setShowLabels(true);
    setTransparent(false);
    setCameraPreset("threeQuarter");
    setShowParts(false);
    setPartsCopied(false);
    setChallengeDeck(nextMode === "challenge" ? buildChallengeDeck(next) : []);
    setChallengeCompleted([]);
    setChallengeFirstTry(0);
    setChallengeMistakes(0);
    setChallengeStepHasMistake(false);
    setChallengeWrongStepId(null);
    setChallengeFinished(false);

    const firstPartId = next.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }
  };

  const selectChallengeStep = (pickedStepId: string) => {
    if (!procedure || challengeFinished) {
      return;
    }

    if (!isNextChallengeStep(procedure, challengeCompletedCount, pickedStepId)) {
      setChallengeMistakes((current) => current + 1);
      setChallengeStepHasMistake(true);
      setChallengeWrongStepId(pickedStepId);
      return;
    }

    const nextCompleted = [...challengeCompleted, pickedStepId];
    const nextFirstTry = challengeFirstTry + (challengeStepHasMistake ? 0 : 1);

    setChallengeCompleted(nextCompleted);
    setChallengeFirstTry(nextFirstTry);
    setChallengeStepHasMistake(false);
    setChallengeWrongStepId(null);

    if (nextCompleted.length >= procedure.steps.length) {
      setChallengeFinished(true);
      setExplode(0);
      setChallengeBest((current) => ({
        ...current,
        [procedure.id]: updateChallengeBest(current[procedure.id], {
          firstTry: nextFirstTry,
          total: procedure.steps.length,
        }),
      }));
      setCompletedIds((current) =>
        current.includes(procedure.id) ? current : [...current, procedure.id],
      );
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
    if (procedure) {
      startProcedure(procedure, mode);
    }
  };

  const backToList = () => {
    setProcedureId(null);
    setMode("guided");
    setStepIndex(0);
    setCompleted(false);
    setShowParts(false);
    setPartsCopied(false);
    setChallengeDeck([]);
    setChallengeCompleted([]);
    setChallengeFirstTry(0);
    setChallengeMistakes(0);
    setChallengeStepHasMistake(false);
    setChallengeWrongStepId(null);
    setChallengeFinished(false);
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
            No modo desafio, você escolhe a ordem das etapas sem ver a instrução antes.
          </span>
        </div>

        {procedures.map((item) => {
          const partNames = item.partIds
            .map((partId) => partsById.get(partId)?.name)
            .filter((name): name is string => Boolean(name));
          const isCompleted = completedIds.includes(item.id);
          const best = challengeBest[item.id];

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

              {best ? (
                <p className="procedure-card__best" data-testid="challenge-best">
                  Modo desafio: {best.firstTry}/{best.total} de primeira
                </p>
              ) : null}

              <div className="procedure-card__actions">
                <button
                  type="button"
                  className="procedure-card__start"
                  onClick={() => startProcedure(item, "guided")}
                >
                  Iniciar procedimento
                </button>
                <button
                  type="button"
                  className="procedure-card__challenge"
                  data-testid="challenge-start"
                  onClick={() => startProcedure(item, "challenge")}
                >
                  Modo desafio
                </button>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  if (!step) {
    return <p className="procedure-empty">Este procedimento ainda não tem etapas.</p>;
  }

  const progress = isChallenge
    ? getChallengeProgress(procedure.steps.length, challengeCompletedCount)
    : getProcedureProgress(procedure, stepIndex, completed);
  const challengePercentage = calculateChallengePercentage(
    challengeFirstTry,
    procedure.steps.length,
  );
  const bestChallenge = challengeBest[procedure.id];
  const challengeHeadline =
    challengePercentage === 100
      ? "Sequência perfeita."
      : challengePercentage >= 80
        ? "Mandou bem."
        : challengePercentage >= 50
          ? "Está no caminho."
          : "Vale revisar no modo guiado.";

  return (
    <div
      className="procedure-player"
      data-testid="procedure-player"
      data-procedure-id={procedure.id}
      data-mode={mode}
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
          {isChallenge ? <span className="badge badge--challenge">modo desafio</span> : null}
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
        {isChallenge ? (
          <>
            {challengeFinished
              ? "Desafio concluído"
              : `Etapa ${Math.min(challengeCompletedCount + 1, procedure.steps.length)} de ${procedure.steps.length}`}
            {" · "}
            acertos de primeira: {challengeFirstTry}/{procedure.steps.length}
          </>
        ) : (
          <>
            Etapa {stepIndex + 1} de {procedure.steps.length}
          </>
        )}
      </div>

      {isChallenge ? null : (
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
      )}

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

      {isChallenge ? (
        challengeFinished ? (
          <div
            className="procedure-complete procedure-complete--challenge"
            data-testid="challenge-result"
            role="status"
          >
            <div className="procedure-complete__mark" aria-hidden="true">
              ✓
            </div>
            <h2>Desafio concluído</h2>
            <div className="challenge-result__score" data-testid="challenge-score">
              {challengeFirstTry}
              <small>/{procedure.steps.length}</small>
            </div>
            <p>
              {challengeHeadline} Você acertou {challengeFirstTry} de {procedure.steps.length}{" "}
              etapas de primeira ({challengePercentage}%).{" "}
              {challengeMistakes > 0 ? `Tentativas erradas: ${challengeMistakes}.` : "Nenhum erro."}{" "}
              {bestChallenge
                ? `Melhor resultado: ${bestChallenge.firstTry}/${bestChallenge.total}.`
                : null}
            </p>
            <div className="procedure-complete__actions">
              <button
                type="button"
                className="procedure-complete__button"
                onClick={() => startProcedure(procedure, "challenge")}
              >
                Refazer desafio
              </button>
              <button
                type="button"
                className="procedure-complete__button"
                onClick={() => startProcedure(procedure, "guided")}
              >
                Rever no modo guiado
              </button>
              <button type="button" className="procedure-complete__button" onClick={backToList}>
                Voltar aos procedimentos
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className="challenge-board"
              data-testid="challenge-board"
              data-progress={challengeCompletedCount}
              data-first-try={challengeFirstTry}
            >
              <section className="challenge-board__panel">
                <span className="challenge-board__eyebrow">Modo desafio</span>
                <h3>Qual é o próximo passo?</h3>
                <p>Escolha a ação que vem agora. A instrução só aparece depois que você acerta.</p>
                {challengeWrongStepId ? (
                  <div
                    className="challenge-feedback"
                    role="status"
                    data-testid="challenge-feedback"
                  >
                    <strong>Ainda não.</strong> Essa não é a próxima ação. Tente outra.
                  </div>
                ) : null}
              </section>

              <div className="challenge-options">
                {challengeRemaining.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`challenge-option${challengeWrongStepId === option.id ? " is-wrong" : ""}`}
                    data-testid="challenge-option"
                    data-step-id={option.id}
                    onClick={() => selectChallengeStep(option.id)}
                  >
                    <span className="challenge-option__mark" aria-hidden="true">
                      ?
                    </span>
                    <span>{option.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {lastConfirmedStep ? (
              <article
                className="procedure-step procedure-step--revealed"
                data-testid="challenge-revealed-step"
                aria-live="polite"
              >
                <div className="procedure-step__number" aria-hidden="true">
                  ✓
                </div>
                <div className="procedure-step__content">
                  <h3>{lastConfirmedStep.title}</h3>
                  <p>{lastConfirmedStep.instruction}</p>

                  {lastConfirmedStep.tools.length > 0 ? (
                    <div className="procedure-step__tools">
                      <strong>Ferramentas:</strong> {lastConfirmedStep.tools.join(" · ")}
                    </div>
                  ) : null}

                  {lastConfirmedStep.torque ? (
                    <div className="procedure-step__torque" data-testid="step-torque">
                      <strong>Torque:</strong> {lastConfirmedStep.torque.value}{" "}
                      {lastConfirmedStep.torque.unit}
                      {lastConfirmedStep.torque.notes ? (
                        <span> — {lastConfirmedStep.torque.notes}</span>
                      ) : null}
                    </div>
                  ) : null}

                  {lastConfirmedStep.warning ? (
                    <div className="procedure-step__warning">
                      <strong>Atenção:</strong> {lastConfirmedStep.warning}
                    </div>
                  ) : null}

                  {lastConfirmedStep.verification ? (
                    <div className="procedure-step__verification">
                      <strong>Verificação:</strong> {lastConfirmedStep.verification}
                    </div>
                  ) : null}
                </div>
              </article>
            ) : null}
          </>
        )
      ) : completed ? (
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

            {step.torque ? (
              <div className="procedure-step__torque" data-testid="step-torque">
                <strong>Torque:</strong> {step.torque.value} {step.torque.unit}
                {step.torque.notes ? <span> — {step.torque.notes}</span> : null}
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

      {isChallenge ? null : (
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
      )}
    </div>
  );
}
