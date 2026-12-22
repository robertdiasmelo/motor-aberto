import type {
  GuidedPath,
  GuidedPathAction,
  LearningItem,
  LearningOption,
  Source,
  System,
} from "@motor-aberto/schema";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon, type IconName } from "../components/Icon";
import { playFeedback } from "../feedback";
import {
  allMissionSkillIds,
  type GuidedPathProgress,
  loadGuidedPathProgress,
  missionForStep,
  recommendGuidedStep,
  resetGuidedPathProgress,
  saveGuidedPathProgress,
  setGuidedStepCompletion,
} from "../guidedPath";
import { type LearningBank, loadLearningBank } from "../learning/content";
import { answerItem, type LearnerModel, summarizeSkills } from "../learning/engine";
import { loadLearnerModel, saveLearnerModel } from "../learning/storage";

type GuidedPathViewProps = {
  vehicleId: string;
  guidedPath: GuidedPath;
  sources: Source[];
  systems: System[];
  onOpenPart: (partId: string) => void;
  onOpenSystem: (systemId?: string) => void;
  onOpenProcedure: (procedureId: string) => void;
  onOpenDiagnostic: (diagnosticId: string) => void;
  onOpenQuiz: () => void;
  initialStepId?: string | null;
  onStepChange?: (stepId: string) => void;
};

type PracticeAttempt = {
  selectedId: string | null;
  correct: boolean;
  attempts: number;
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
  quiz: "Desafio de Raciocínio",
};

const OPTION_LETTERS = ["A", "B", "C", "D"];

function practiceFeedback(
  item: LearningItem,
  selected: LearningOption | undefined,
  attempt: PracticeAttempt,
): string {
  if (attempt.correct) {
    return `Correto. ${item.explanation}`;
  }
  const correct = item.options.find((option) => option.correct);
  return `${selected?.feedback ?? ""} ${correct ? `Resposta correta: ${correct.text}. ${correct.feedback}` : ""}`.trim();
}

export default function GuidedPathView({
  vehicleId,
  guidedPath,
  sources,
  systems,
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
  const [learning, setLearning] = useState<LearningBank | null>(null);
  const [learningError, setLearningError] = useState(false);
  const [model, setModel] = useState<LearnerModel>(() => loadLearnerModel(vehicleId));
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [practiceAttempts, setPracticeAttempts] = useState<Record<string, PracticeAttempt>>({});

  const syncModel = useCallback(() => {
    setModel(loadLearnerModel(vehicleId));
  }, [vehicleId]);

  useEffect(() => {
    syncModel();
  }, [syncModel]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.addEventListener("motor-aberto:progress", syncModel);
    window.addEventListener("storage", syncModel);
    return () => {
      window.removeEventListener("motor-aberto:progress", syncModel);
      window.removeEventListener("storage", syncModel);
    };
  }, [syncModel]);

  useEffect(() => {
    let active = true;
    setLearning(null);
    setLearningError(false);
    loadLearningBank(vehicleId)
      .then((bank) => {
        if (active) {
          setLearning(bank);
        }
      })
      .catch(() => {
        if (active) {
          setLearningError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [vehicleId]);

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
      setShowModelAnswer(false);
      setPracticeAttempts({});
      onStepChange?.(activeStepId);
    }
  }, [activeStepId, onStepChange]);

  const practiceItems = useMemo(
    () => (learning && activeStep ? missionForStep(activeStep, learning.items) : []),
    [learning, activeStep],
  );
  const practiceCorrectCount = practiceItems.filter(
    (item) => practiceAttempts[item.id]?.correct === true,
  ).length;
  const allPracticeCorrect =
    practiceItems.length > 0 && practiceCorrectCount === practiceItems.length;

  const recommendation = useMemo(
    () =>
      learning
        ? recommendGuidedStep(steps, learning.items, model, progress.completedStepIds)
        : null,
    [learning, model, progress.completedStepIds, steps],
  );
  const recommendedStep = recommendation
    ? steps.find((step) => step.id === recommendation.stepId)
    : undefined;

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

  const answerPractice = (item: LearningItem, optionId: string) => {
    const current = practiceAttempts[item.id];
    if (current?.correct || current?.selectedId) {
      return;
    }
    const result = answerItem(model, item, optionId, new Date());
    setModel(result.model);
    saveLearnerModel(vehicleId, result.model);
    setPracticeAttempts((previous) => ({
      ...previous,
      [item.id]: {
        selectedId: optionId,
        correct: result.correct,
        attempts: (previous[item.id]?.attempts ?? 0) + 1,
      },
    }));
    playFeedback(result.correct ? "correct" : "wrong");
    setAnnouncement(
      result.correct
        ? "Prática correta. Continue até concluir a missão."
        : "Prática incorreta. Leia o feedback e tente novamente.",
    );
  };

  const retryPractice = (itemId: string) => {
    setPracticeAttempts((previous) => ({
      ...previous,
      [itemId]: {
        selectedId: null,
        correct: false,
        attempts: previous[itemId]?.attempts ?? 0,
      },
    }));
    setAnnouncement("Tente novamente a prática da missão.");
  };

  const completeActiveStep = () => {
    if (!allPracticeCorrect) {
      setAnnouncement("Acerte a prática da missão antes de concluir a etapa.");
      return;
    }
    const next = setGuidedStepCompletion(progress, activeStep, steps);
    updateProgress(next);
    playFeedback("complete");
    setAnnouncement(
      next.completedStepIds.length === steps.length
        ? "Trilha concluída! Você completou todas as missões."
        : `Missão ${activeStep.order} concluída.`,
    );
  };

  const reopenActiveStep = () => {
    const next = setGuidedStepCompletion(progress, activeStep, steps);
    updateProgress(next);
    setPracticeAttempts({});
    setShowModelAnswer(false);
    setAnnouncement(`Etapa ${activeStep.order} reaberta.`);
  };

  const resetPath = () => {
    updateProgress(resetGuidedPathProgress(steps));
    setPracticeAttempts({});
    setShowModelAnswer(false);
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

  const completionSkillIds =
    allCompleted && learning ? allMissionSkillIds(steps, learning.items) : [];
  const completionSummaries =
    allCompleted && learning ? summarizeSkills(model, learning.skills, completionSkillIds) : [];
  const completionSystemIds = [
    ...new Set(completionSummaries.map((summary) => summary.skill.systemId)),
  ];

  return (
    <section className="guided-view" data-testid="guided-path" aria-label="Trilha guiada">
      <header className="guided-hero">
        <div>
          <span className="eyebrow">Missões de domínio · do zero à prática</span>
          <p className="guided-hero__lead">{guidedPath.introduction}</p>
        </div>
        <div className="guided-progress-card">
          <div className="guided-progress-card__label">
            <span>Seu avanço</span>
            <strong>
              {completedCount}/{steps.length} missões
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
            <small>Progresso e domínio ficam salvos neste aparelho.</small>
          )}
        </div>
      </header>

      {recommendation && recommendedStep ? (
        <div className="guided-recommendation" data-testid="guided-recommendation">
          <div>
            <span className="eyebrow">Próxima missão recomendada</span>
            <strong>{recommendedStep.title}</strong>
            <small>
              {recommendation.reason === "start"
                ? `Missão ${recommendedStep.order} · prática ainda não feita`
                : recommendation.reason === "weak"
                  ? `Domínio ${recommendation.mastery}% · vale reforçar esta missão`
                  : `Domínio ${recommendation.mastery}% · você já demonstrou; conclua a missão`}
            </small>
          </div>
          <button
            type="button"
            className="secondary-button"
            data-testid="guided-continue"
            onClick={() => selectStep(recommendation.stepId)}
          >
            Continuar de onde parei
            <Icon name="arrowRight" size={15} />
          </button>
        </div>
      ) : null}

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
              Você passou pelas 10 missões, do mapa geral do carro até a primeira vistoria e o
              primeiro diagnóstico. Veja abaixo as competências que desenvolveu e escolha o próximo
              passo prático.
            </p>
            {completionSummaries.length > 0 ? (
              <div className="guided-completion-map" data-testid="guided-completion-map">
                <span className="eyebrow">Competências conquistadas</span>
                {completionSystemIds.map((systemId) => {
                  const rows = completionSummaries.filter(
                    (summary) => summary.skill.systemId === systemId,
                  );
                  return (
                    <div key={systemId} className="guided-completion-group">
                      <strong>
                        {systems.find((system) => system.id === systemId)?.name ?? systemId}
                      </strong>
                      <ul>
                        {rows.map(({ skill, state, level }) => (
                          <li
                            key={skill.id}
                            data-testid="guided-completion-skill"
                            data-skill-id={skill.id}
                            data-mastery={state.mastery}
                          >
                            <span>{skill.title}</span>
                            <small>
                              {level.label} · {state.mastery}%
                            </small>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            ) : null}
            <div className="guided-complete__actions">
              <button
                type="button"
                className="primary-button"
                data-testid="guided-complete-quiz"
                onClick={onOpenQuiz}
              >
                <Icon name="quiz" />
                Praticar no Desafio de Raciocínio
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onOpenProcedure("proc.engine.valve-cover-gasket")}
              >
                Abrir procedimento da tampa de válvulas
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onOpenDiagnostic("diag.cooling.overheat")}
              >
                Abrir diagnóstico de superaquecimento
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <div className="guided-layout">
        <nav className="guided-rail" aria-label="Etapas da trilha">
          <div className="guided-rail__head">
            <span className="eyebrow">Mapa das missões</span>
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
            <strong>Pense e explique</strong>
            <p>{activeStep.checkpoint}</p>
            {activeStep.modelAnswer ? (
              <div className="guided-model-answer">
                <button
                  type="button"
                  className="detail__link"
                  data-testid="guided-model-answer-toggle"
                  aria-expanded={showModelAnswer}
                  onClick={() => setShowModelAnswer((value) => !value)}
                >
                  {showModelAnswer ? "Esconder uma boa resposta" : "Ver uma boa resposta"}
                </button>
                {showModelAnswer ? (
                  <p data-testid="guided-model-answer">{activeStep.modelAnswer}</p>
                ) : null}
              </div>
            ) : null}
          </blockquote>

          {activeStep.practiceItemIds.length > 0 ? (
            <section
              className="guided-mission"
              aria-labelledby="guided-mission-title"
              data-testid="guided-mission"
            >
              <div className="guided-mission__head">
                <h4 id="guided-mission-title">Prove que entendeu</h4>
                <span data-testid="guided-practice-progress">
                  {practiceCorrectCount}/{practiceItems.length || activeStep.practiceItemIds.length}{" "}
                  prática
                  {(practiceItems.length || activeStep.practiceItemIds.length) === 1 ? "" : "s"}{" "}
                  concluída
                  {(practiceItems.length || activeStep.practiceItemIds.length) === 1 ? "" : "s"}
                </span>
              </div>
              {learningError ? (
                <p role="alert" className="guided-practice-message">
                  Não foi possível carregar a prática desta missão agora.
                </p>
              ) : !learning ? (
                <p role="status" className="guided-practice-message">
                  Carregando prática da missão…
                </p>
              ) : practiceItems.length === 0 ? (
                <p role="alert" className="guided-practice-message">
                  A prática desta missão ainda não está disponível.
                </p>
              ) : (
                practiceItems.map((item, itemIndex) => {
                  const attempt = practiceAttempts[item.id] ?? {
                    selectedId: null,
                    correct: false,
                    attempts: 0,
                  };
                  const selected = item.options.find((option) => option.id === attempt.selectedId);
                  const answered = attempt.selectedId !== null;
                  const locked = attempt.correct;
                  return (
                    <div
                      key={item.id}
                      className="guided-practice-card"
                      data-testid="guided-practice-item"
                      data-item-id={item.id}
                      data-correct={attempt.correct ? "true" : "false"}
                    >
                      <span className="guided-practice-card__eyebrow">
                        Prática {itemIndex + 1} de {practiceItems.length}
                      </span>
                      {item.context ? (
                        <p className="guided-practice-card__context">{item.context}</p>
                      ) : null}
                      <p className="guided-practice-card__prompt">{item.prompt}</p>
                      {item.evidence.length > 0 ? (
                        <dl className="quiz-evidence">
                          {item.evidence.map((entry) => (
                            <div key={entry.id}>
                              <dt>{entry.label}</dt>
                              <dd>
                                {entry.value}
                                {entry.unit ? ` ${entry.unit}` : ""}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      ) : null}
                      <fieldset
                        className="quiz-options"
                        aria-label={`Alternativas da prática ${itemIndex + 1}`}
                      >
                        {item.options.map((option, optionIndex) => {
                          const isSelected = attempt.selectedId === option.id;
                          const showCorrect = answered && option.correct;
                          const showWrong = isSelected && !option.correct;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={`quiz-option${showCorrect ? " is-correct" : ""}${showWrong ? " is-wrong" : ""}`}
                              data-testid="guided-practice-option"
                              data-option-id={option.id}
                              disabled={answered}
                              onClick={() => answerPractice(item, option.id)}
                            >
                              <span className="quiz-option__letter" aria-hidden="true">
                                {OPTION_LETTERS[optionIndex] ?? optionIndex + 1}
                              </span>
                              <span>{option.text}</span>
                            </button>
                          );
                        })}
                      </fieldset>
                      {answered ? (
                        <div
                          className={`quiz-feedback ${attempt.correct ? "is-correct" : "is-wrong"}`}
                          role="status"
                          data-testid="guided-practice-feedback"
                        >
                          <strong>{attempt.correct ? "Correto." : "Quase."}</strong>{" "}
                          {practiceFeedback(item, selected, attempt)}
                          {!attempt.correct && selected?.misconception ? (
                            <em data-testid="guided-practice-misconception">
                              {" "}
                              Ponto de atenção: {selected.misconception.replaceAll("-", " ")}.
                            </em>
                          ) : null}
                          {!attempt.correct ? (
                            <div>
                              <button
                                type="button"
                                className="secondary-button"
                                data-testid="guided-practice-retry"
                                onClick={() => retryPractice(item.id)}
                              >
                                Tentar novamente
                              </button>
                            </div>
                          ) : null}
                          <span className="quiz-source-note">
                            Fonte:{" "}
                            {[...new Set(item.sourceIds)]
                              .map(
                                (sourceId) =>
                                  sources.find((source) => source.id === sourceId)?.title ??
                                  sourceId,
                              )
                              .join(" · ")}
                          </span>
                        </div>
                      ) : null}
                      {locked ? (
                        <span className="guided-practice-done" data-testid="guided-practice-done">
                          <Icon name="check" size={14} /> Prática concluída
                        </span>
                      ) : null}
                    </div>
                  );
                })
              )}
            </section>
          ) : null}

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
            <>
              <button
                type="button"
                className="primary-button guided-step__complete-button"
                data-testid="guided-complete-button"
                disabled={!allPracticeCorrect}
                onClick={completeActiveStep}
              >
                <Icon name="check" />
                {activeIndex === steps.length - 1 ? "Concluir trilha" : "Concluir etapa e avançar"}
              </button>
              {!allPracticeCorrect ? (
                <p className="guided-step__practice-lock" data-testid="guided-practice-lock">
                  Acerte a prática da missão para liberar a conclusão.
                </p>
              ) : null}
            </>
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
