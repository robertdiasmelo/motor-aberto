import type { Assembly, Part, Procedure, ProcedureStep, System } from "@motor-aberto/schema";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { playFeedback } from "../feedback";
import { readVehicleStorage, writeVehicleStorage } from "../storage";
import type { CameraPreset } from "../viewer/EngineViewer";
import LazyEngineViewer from "../viewer/LazyEngineViewer";
import { ViewerControls } from "../viewer/ViewerControls";
import type { VehicleViewerProfile } from "../viewer/vehicleProfiles";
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

const STORAGE_KEY = "completed-procedures";
const CHALLENGE_BEST_KEY = "challenge-best";
type ProcedureMode = "guided" | "challenge";
type ProcedureReviewStatus = "draft" | "reviewed" | "verified";

const REVIEW_LABELS: Record<ProcedureReviewStatus, string> = {
  draft: "em revisão",
  reviewed: "revisado",
  verified: "verificado",
};

type ProceduresViewProps = {
  vehicleId: string;
  parts: Part[];
  procedures: Procedure[];
  assemblies: Assembly[];
  systems: System[];
  viewerProfile?: VehicleViewerProfile;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  onPlayerChange?: (active: boolean) => void;
  initialProcedureId?: string | null;
  initialStepIndex?: number | null;
  onLinkChange?: (state: ProcedureLinkState | null) => void;
  onOpenMaintenance?: (procedureId: string) => void;
};

export type ProcedureLinkState = {
  id: string;
  stepIndex: number;
  mode: ProcedureMode;
};

function readCompletedIds(vehicleId: string): string[] {
  const raw = readVehicleStorage(vehicleId, STORAGE_KEY);
  if (raw === null) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

function readChallengeBest(vehicleId: string): Record<string, ChallengeBest> {
  const raw = readVehicleStorage(vehicleId, CHALLENGE_BEST_KEY);
  if (raw === null) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);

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
  vehicleId,
  parts,
  procedures,
  assemblies,
  systems,
  viewerProfile,
  selectedPartId,
  onSelectPart,
  onPlayerChange,
  initialProcedureId = null,
  initialStepIndex = null,
  onLinkChange,
  onOpenMaintenance,
}: ProceduresViewProps) {
  const initialProcedure =
    initialProcedureId && procedures.some((item) => item.id === initialProcedureId)
      ? (procedures.find((item) => item.id === initialProcedureId) ?? null)
      : null;
  const [procedureId, setProcedureId] = useState<string | null>(initialProcedure?.id ?? null);
  const [stepIndex, setStepIndex] = useState(() => {
    if (!initialProcedure) {
      return 0;
    }
    const maxStep = Math.max(0, initialProcedure.steps.length - 1);
    return Math.min(Math.max(0, Math.trunc(initialStepIndex ?? 0)), maxStep);
  });
  const [completed, setCompleted] = useState(false);
  const [explode, setExplode] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [transparent, setTransparent] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("threeQuarter");
  const [completedIds, setCompletedIds] = useState<string[]>(() => readCompletedIds(vehicleId));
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
  const [challengeBest, setChallengeBest] = useState<Record<string, ChallengeBest>>(() =>
    readChallengeBest(vehicleId),
  );

  const playerActive = procedureId !== null;
  const completionHeadingRef = useRef<HTMLHeadingElement>(null);
  const completionVisible = mode === "challenge" ? challengeFinished : completed;

  useEffect(() => {
    onPlayerChange?.(playerActive);
  }, [playerActive, onPlayerChange]);

  useEffect(() => {
    if (!procedureId || completed || challengeFinished) {
      onLinkChange?.(null);
      return;
    }
    onLinkChange?.({ id: procedureId, stepIndex, mode });
  }, [challengeFinished, completed, onLinkChange, mode, procedureId, stepIndex]);

  useEffect(() => {
    return () => onLinkChange?.(null);
  }, [onLinkChange]);

  useEffect(() => {
    if (!completionVisible) {
      return;
    }
    const frame = requestAnimationFrame(() => completionHeadingRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [completionVisible]);

  const partsById = useMemo(() => new Map(parts.map((part) => [part.id, part])), [parts]);
  const assemblyById = useMemo(
    () => new Map(assemblies.map((assembly) => [assembly.id, assembly])),
    [assemblies],
  );
  const systemById = useMemo(
    () => new Map(systems.map((system) => [system.id, system])),
    [systems],
  );
  const partViewsById = viewerProfile?.partViewsById;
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
    writeVehicleStorage(vehicleId, STORAGE_KEY, JSON.stringify(completedIds));
  }, [completedIds, vehicleId]);

  useEffect(() => {
    writeVehicleStorage(vehicleId, CHALLENGE_BEST_KEY, JSON.stringify(challengeBest));
  }, [challengeBest, vehicleId]);

  useEffect(() => {
    if (!activeStep) {
      return;
    }

    const firstPartId = activeStep.partIds[0];
    if (firstPartId) {
      onSelectPart(firstPartId);
    }

    if (partViewsById && activeStep.partIds.some((partId) => partViewsById.get(partId)?.internal)) {
      setTransparent(true);
    }
  }, [activeStep, onSelectPart, partViewsById]);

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

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const startProcedure = (next: Procedure, nextMode: ProcedureMode = "guided") => {
    scrollToTop();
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
      playFeedback("wrong");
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
      playFeedback("complete");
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
    } else {
      playFeedback("correct");
    }
  };

  const nextStep = () => {
    if (!procedure) {
      return;
    }

    if (isLastStep(procedure, stepIndex)) {
      scrollToTop();
      setCompleted(true);
      setCompletedIds((current) =>
        current.includes(procedure.id) ? current : [...current, procedure.id],
      );
      setExplode(0);
      playFeedback("complete");
      return;
    }

    scrollToTop();
    setStepIndex((current) => Math.min(current + 1, procedure.steps.length - 1));
  };

  const previousStep = () => {
    scrollToTop();
    setStepIndex((current) => Math.max(0, current - 1));
    setCompleted(false);
  };

  const restartProcedure = () => {
    if (procedure) {
      startProcedure(procedure, mode);
    }
  };

  const backToList = () => {
    scrollToTop();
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
          <div className="procedure-intro__icon" aria-hidden="true">
            <Icon name="wrench" size={22} />
          </div>
          <div>
            <strong>Pratique antes de mexer no carro.</strong>
            <span>
              Escolha um guia, confira as ferramentas e os cuidados e siga o passo a passo com a
              peça destacada no 3D. No modo desafio, você testa se lembra a ordem das etapas.
            </span>
          </div>
        </div>

        {procedures.map((item) => {
          const partNames = item.partIds
            .map((partId) => partsById.get(partId)?.name)
            .filter((name): name is string => Boolean(name));
          const isCompleted = completedIds.includes(item.id);
          const best = challengeBest[item.id];
          const systemName = systemById.get(item.systemId)?.name ?? "Sistema";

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
                  <span className={`badge badge--${item.review.status}`}>
                    {REVIEW_LABELS[item.review.status]}
                  </span>
                )}
              </div>

              <h2>{item.title}</h2>

              <div className="procedure-card__meta">
                <span>Nível {item.difficulty} de 5</span>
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
                  <Icon name="arrowRight" />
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

  const systemName = systemById.get(procedure.systemId)?.name ?? "Sistema";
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
          <Icon name="arrowLeft" />
          Voltar aos procedimentos
        </button>
        <div>
          <span className="procedure-player__eyebrow">{systemName}</span>
          <h2>{procedure.title}</h2>
        </div>
        <div className="badges">
          <span className="badge">Nível {procedure.difficulty} de 5</span>
          <span className="badge">{procedure.estimatedMinutes} min</span>
          {isChallenge ? <span className="badge badge--challenge">modo desafio</span> : null}
          <span className={`badge badge--${procedure.review.status}`}>
            {REVIEW_LABELS[procedure.review.status]}
          </span>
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

      <div className="procedure-player__meta" aria-live="polite">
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
            <h2 ref={completionHeadingRef} tabIndex={-1}>
              Desafio concluído
            </h2>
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
              {onOpenMaintenance ? (
                <button
                  type="button"
                  className="procedure-complete__button"
                  onClick={() => onOpenMaintenance(procedure.id)}
                >
                  <Icon name="wrench" size={14} />
                  Registrar no diário
                </button>
              ) : null}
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
          <h2 ref={completionHeadingRef} tabIndex={-1}>
            Procedimento concluído
          </h2>
          <p>Você concluiu “{procedure.title}”. O progresso ficou salvo neste navegador.</p>
          <div className="procedure-complete__actions">
            <button type="button" className="procedure-complete__button" onClick={restartProcedure}>
              Refazer
            </button>
            {onOpenMaintenance ? (
              <button
                type="button"
                className="procedure-complete__button"
                onClick={() => onOpenMaintenance(procedure.id)}
              >
                <Icon name="wrench" size={14} />
                Registrar no diário
              </button>
            ) : null}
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

      <div
        className="procedure-viewer"
        data-testid="procedure-viewer"
        data-focus-parts={focusPartsAttribute}
      >
        {viewerProfile ? (
          <LazyEngineViewer
            parts={parts}
            viewerProfile={viewerProfile}
            selectedPartId={selectedPartId}
            onSelectPart={onSelectPart}
            explode={explode / 100}
            showLabels={showLabels}
            transparent={transparent}
            cameraPreset={cameraPreset}
            focusPartIds={activeFocusPartIds}
          />
        ) : (
          <div className="viewer-loading" data-testid="viewer-fallback">
            Modelo 3D deste veículo ainda está em preparação. Siga as etapas e a lista de peças.
          </div>
        )}
      </div>

      {viewerProfile ? (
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
      ) : null}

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
          {showParts ? "Ocultar lista de peças" : "Ver lista de peças"}
        </button>
      </div>

      {showParts ? (
        <section className="procedure-parts" id="procedure-parts" data-testid="procedure-parts">
          <div className="procedure-parts__header">
            <div>
              <h3>Lista de peças</h3>
              <p>
                {procedureParts.length} {procedureParts.length === 1 ? "item" : "itens"} · códigos
                de referência do catálogo VW
              </p>
            </div>
            <div className="procedure-parts__actions">
              <button type="button" className="procedure-parts__button" onClick={copyParts}>
                {partsCopied ? "Copiado" : "Copiar lista"}
              </button>
              <button
                type="button"
                className="procedure-parts__button"
                title="Baixar a lista em planilha CSV"
                onClick={downloadPartsCsv}
              >
                Baixar CSV
              </button>
            </div>
          </div>

          <div className="procedure-parts__table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Peça</th>
                  <th>Código OEM</th>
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
            Códigos de referência. Confirme o código com o ano e o número do chassi do seu carro, e
            consulte um mecânico antes de comprar.
          </p>
        </section>
      ) : null}

      {!isChallenge && !completed ? (
        <div className="procedure-nav">
          <button
            type="button"
            className="procedure-nav__button"
            onClick={previousStep}
            disabled={stepIndex === 0}
          >
            Anterior
          </button>
          <button
            type="button"
            className="procedure-nav__button procedure-nav__primary"
            onClick={nextStep}
          >
            {isLastStep(procedure, stepIndex) ? "Concluir" : "Próxima"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
