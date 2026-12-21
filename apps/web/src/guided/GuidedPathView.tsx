import type { GuidedPath, GuidedPathAction } from "@motor-aberto/schema";
import { useEffect, useMemo, useState } from "react";
import { Icon, type IconName } from "../components/Icon";
import {
  type GuidedPathProgress,
  loadGuidedPathProgress,
  resetGuidedPathProgress,
  saveGuidedPathProgress,
  setGuidedStepCompletion,
} from "../guidedPath";

type GuidedPathViewProps = {
  vehicleId: string;
  guidedPath: GuidedPath;
  onOpenPart: (partId: string) => void;
  onOpenSystem: (systemId?: string) => void;
  onOpenProcedure: (procedureId: string) => void;
  onOpenDiagnostic: (diagnosticId: string) => void;
  onOpenQuiz: () => void;
  initialStepId?: string | null;
  onStepChange?: (stepId: string) => void;
};

const ACTION_ICONS: Record<GuidedPathAction["kind"], IconName> = {
  part: "book",
  system3d: "cube",
  procedure: "listChecks",
  diagnostic: "diagnostics",
  quiz: "quiz",
};

const ACTION_KIND_LABELS: Record<GuidedPathAction["kind"], string> = {
  part: "Ficha da peça",
  system3d: "Ver em 3D",
  procedure: "Procedimento guiado",
  diagnostic: "Diagnóstico passo a passo",
  quiz: "Quiz de identificação",
};

export default function GuidedPathView({
  vehicleId,
  guidedPath,
  onOpenPart,
  onOpenSystem,
  onOpenProcedure,
  onOpenDiagnostic,
  onOpenQuiz,
  initialStepId = null,
  onStepChange,
}: GuidedPathViewProps) {
  const steps = guidedPath.steps;
  const [progress, setProgress] = useState<GuidedPathProgress>(() => {
    const loaded = loadGuidedPathProgress(vehicleId, steps);
    if (initialStepId && steps.some((step) => step.id === initialStepId)) {
      return { ...loaded, activeStepId: initialStepId };
    }
    return loaded;
  });
  const [announcement, setAnnouncement] = useState("");

  const completedSet = useMemo(
    () => new Set(progress.completedStepIds),
    [progress.completedStepIds],
  );
  const activeStep = steps.find((step) => step.id === progress.activeStepId) ?? steps[0] ?? null;
  const activeStepId = activeStep?.id ?? null;
  const activeIndex = activeStep ? steps.indexOf(activeStep) : 0;
  const completedCount = progress.completedStepIds.length;
  const allCompleted = steps.length > 0 && completedCount === steps.length;
  const percent = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  useEffect(() => {
    if (activeStepId) {
      onStepChange?.(activeStepId);
    }
  }, [activeStepId, onStepChange]);

  if (!activeStep) {
    return null;
  }

  const updateProgress = (next: GuidedPathProgress) => {
    setProgress(next);
    saveGuidedPathProgress(vehicleId, next);
  };

  const selectStep = (stepId: string) => {
    updateProgress({ ...progress, activeStepId: stepId });
    setAnnouncement("");
  };

  const completeActiveStep = () => {
    const next = setGuidedStepCompletion(progress, activeStep, steps);
    updateProgress(next);
    setAnnouncement(
      next.completedStepIds.length === steps.length
        ? "Trilha concluída! Você completou todas as etapas."
        : `Etapa ${activeStep.order} concluída.`,
    );
  };

  const reopenActiveStep = () => {
    const next = setGuidedStepCompletion(progress, activeStep, steps);
    updateProgress(next);
    setAnnouncement(`Etapa ${activeStep.order} reaberta.`);
  };

  const resetPath = () => {
    updateProgress(resetGuidedPathProgress(steps));
    setAnnouncement("Trilha reiniciada. Bom estudo!");
  };

  const handleAction = (action: GuidedPathAction) => {
    if (action.kind === "quiz") {
      onOpenQuiz();
      return;
    }
    if (!action.targetId) {
      if (action.kind === "system3d") {
        onOpenSystem();
      }
      return;
    }
    if (action.kind === "part") {
      onOpenPart(action.targetId);
    } else if (action.kind === "system3d") {
      onOpenSystem(action.targetId);
    } else if (action.kind === "procedure") {
      onOpenProcedure(action.targetId);
    } else {
      onOpenDiagnostic(action.targetId);
    }
  };

  const isActiveCompleted = completedSet.has(activeStep.id);
  const previousStep = activeIndex > 0 ? steps[activeIndex - 1] : undefined;
  const nextStep = activeIndex < steps.length - 1 ? steps[activeIndex + 1] : undefined;

  return (
    <section className="guided-view" data-testid="guided-path" aria-label="Trilha guiada">
      <header className="guided-hero">
        <div>
          <span className="eyebrow">Passo a passo para quem está começando</span>
          <p className="guided-hero__lead">{guidedPath.introduction}</p>
        </div>
        <div className="guided-progress-card">
          <div className="guided-progress-card__label">
            <span>Seu avanço</span>
            <strong>
              {completedCount}/{steps.length} etapas
            </strong>
          </div>
          <div
            className="guided-progress-card__track"
            role="progressbar"
            aria-label="Etapas concluídas da trilha"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={completedCount}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          {completedCount > 0 ? (
            <button type="button" className="guided-progress-card__reset" onClick={resetPath}>
              Recomeçar trilha
            </button>
          ) : (
            <small>Seu progresso fica salvo neste aparelho.</small>
          )}
        </div>
      </header>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {allCompleted ? (
        <section className="guided-complete" role="status" data-testid="guided-complete">
          <span className="guided-complete__icon" aria-hidden="true">
            <Icon name="check" size={22} />
          </span>
          <div>
            <strong>Trilha concluída!</strong>
            <p>
              Você passou pelos 10 passos que vão do mapa geral do carro até a primeira vistoria e o
              primeiro diagnóstico. Agora teste o que aprendeu no quiz ou pratique um procedimento
              com calma.
            </p>
          </div>
          <button type="button" className="primary-button" onClick={onOpenQuiz}>
            <Icon name="quiz" />
            Ir para o quiz
          </button>
        </section>
      ) : null}

      <div className="guided-layout">
        <nav className="guided-rail" aria-label="Etapas da trilha">
          <div className="guided-rail__head">
            <span className="eyebrow">Mapa da trilha</span>
            <strong>
              {completedCount} de {steps.length} concluídas
            </strong>
          </div>
          <ol className="guided-steps">
            {steps.map((step) => {
              const done = completedSet.has(step.id);
              const active = step.id === activeStep.id;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    className={`guided-step-link${active ? " is-active" : ""}${done ? " is-done" : ""}`}
                    aria-current={active ? "step" : undefined}
                    data-step-id={step.id}
                    onClick={() => selectStep(step.id)}
                  >
                    <span className="guided-step-link__number" aria-hidden="true">
                      {done ? <Icon name="check" size={14} /> : step.order}
                    </span>
                    <span className="guided-step-link__text">
                      <strong>{step.title}</strong>
                      <small>{step.levelLabel}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <article
          className="guided-step"
          data-testid="guided-step"
          data-step-id={activeStep.id}
          aria-labelledby="guided-step-title"
        >
          <div className="guided-step__meta">
            <span className="guided-step__level">{activeStep.levelLabel}</span>
            <span className="guided-step__time">
              <Icon name="clock" size={14} />
              {activeStep.readMinutes} min de leitura
            </span>
          </div>
          <h3 id="guided-step-title">
            <span>{activeStep.order}.</span> {activeStep.title}
          </h3>
          <p className="guided-step__summary">{activeStep.summary}</p>

          <div className="guided-step__text">
            {activeStep.explanation.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {activeStep.analogy ? (
            <aside className="guided-step__analogy">
              <strong>Pense assim</strong>
              <p>{activeStep.analogy}</p>
            </aside>
          ) : null}

          <section className="guided-step__goals" aria-label="O que você vai entender">
            <h4>O que você vai entender</h4>
            <ul>
              {activeStep.goals.map((goal) => (
                <li key={goal}>
                  <Icon name="check" size={14} />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </section>

          {activeStep.actions.length > 0 ? (
            <section className="guided-actions" aria-label="Experimente agora">
              <h4>Experimente agora</h4>
              <div className="guided-actions__list">
                {activeStep.actions.map((action) => (
                  <button
                    key={`${action.kind}:${action.targetId ?? "quiz"}:${action.label}`}
                    type="button"
                    className="guided-action"
                    onClick={() => handleAction(action)}
                  >
                    <span className="guided-action__icon" aria-hidden="true">
                      <Icon name={ACTION_ICONS[action.kind]} size={18} />
                    </span>
                    <span className="guided-action__text">
                      <strong>{action.label}</strong>
                      <small>{ACTION_KIND_LABELS[action.kind]}</small>
                    </span>
                    <Icon name="chevronRight" size={16} />
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <blockquote className="guided-step__checkpoint">
            <strong>Pare e pense</strong>
            <p>{activeStep.checkpoint}</p>
          </blockquote>

          {isActiveCompleted ? (
            <div className="guided-step__done-row" data-testid="guided-step-done">
              <span className="guided-step__done">
                <Icon name="check" size={15} />
                Etapa concluída
              </span>
              <button type="button" className="detail__link" onClick={reopenActiveStep}>
                Reabrir etapa
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="primary-button guided-step__complete-button"
              onClick={completeActiveStep}
            >
              <Icon name="check" />
              {activeIndex === steps.length - 1 ? "Concluir trilha" : "Concluir etapa e avançar"}
            </button>
          )}

          <div className="guided-nav">
            <button
              type="button"
              className="secondary-button"
              disabled={!previousStep}
              onClick={() => previousStep && selectStep(previousStep.id)}
            >
              <Icon name="arrowLeft" size={15} />
              Anterior
            </button>
            <span className="guided-nav__count">
              Etapa {activeStep.order} de {steps.length}
            </span>
            <button
              type="button"
              className="secondary-button"
              disabled={!nextStep}
              onClick={() => nextStep && selectStep(nextStep.id)}
            >
              Próxima
              <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
