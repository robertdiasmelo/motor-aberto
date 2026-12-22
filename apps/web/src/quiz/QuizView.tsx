import type {
  Diagnostic,
  LearningItem,
  LearningOption,
  Part,
  Procedure,
  Source,
  System,
} from "@motor-aberto/schema";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { playFeedback } from "../feedback";
import { type LearningBank, loadLearningBank } from "../learning/content";
import {
  answerItem,
  countDueItems,
  finishSession,
  hasReviewHistory,
  type LearnerModel,
  type LearningSession,
  type LearningSessionMode,
  masteryLevel,
  nextReviewAt,
  selectSession,
  summarizeSkills,
} from "../learning/engine";
import { loadLearnerModel, saveLearnerModel, updateLegacyQuizBest } from "../learning/storage";

type AnswerRecord = {
  itemId: string;
  optionId: string;
  correct: boolean;
  skillDeltas: Record<string, number>;
};

type QuizViewProps = {
  vehicleId: string;
  parts: Part[];
  procedures: Procedure[];
  diagnostics: Diagnostic[];
  systems: System[];
  sources: Source[];
  onOpenPart: (partId: string) => void;
  onOpenProcedure: (procedureId: string) => void;
  onOpenDiagnostic: (diagnosticId: string) => void;
  onOpenSystem: (systemId: string) => void;
};

const OPTION_LETTERS = ["A", "B", "C", "D"];

function formatMisconception(value: string): string {
  return value.replaceAll("-", " ");
}

function formatReviewWhen(iso: string | null, now: Date = new Date()): string {
  if (!iso) {
    return "sem revisão agendada";
  }
  const date = new Date(iso);
  const diffMs = date.getTime() - now.getTime();
  if (!Number.isFinite(diffMs)) {
    return "sem revisão agendada";
  }
  if (diffMs <= 0) {
    return "disponível agora";
  }
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 60) {
    return `em ${minutes} min`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `em ${hours} h`;
  }
  const days = Math.round(hours / 24);
  if (days <= 7) {
    return `em ${days} ${days === 1 ? "dia" : "dias"}`;
  }
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function systemName(systemId: string, systems: readonly System[]): string {
  return systems.find((system) => system.id === systemId)?.name ?? systemId;
}

function buildContentLinks(
  refs: readonly string[],
  props: Pick<
    QuizViewProps,
    | "parts"
    | "procedures"
    | "diagnostics"
    | "systems"
    | "onOpenPart"
    | "onOpenProcedure"
    | "onOpenDiagnostic"
    | "onOpenSystem"
  >,
): Array<{ key: string; label: string; onClick: () => void }> {
  const links: Array<{ key: string; label: string; onClick: () => void }> = [];
  const seen = new Set<string>();
  const push = (key: string, label: string, onClick: () => void) => {
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    links.push({ key, label, onClick });
  };

  const partByKitRef = new Map<string, Part>();
  for (const part of props.parts) {
    for (const kit of part.kits) {
      partByKitRef.set(kit.id, part);
      for (const item of kit.items) {
        partByKitRef.set(item.id, part);
      }
    }
  }

  for (const ref of refs) {
    if (ref.startsWith("part.")) {
      const part = props.parts.find((candidate) => candidate.id === ref);
      if (part) {
        push(ref, `Ver ficha: ${part.name}`, () => props.onOpenPart(part.id));
      }
    } else if (ref.startsWith("proc.")) {
      const procedure = props.procedures.find((candidate) => candidate.id === ref);
      if (procedure) {
        push(ref, `Abrir procedimento: ${procedure.title}`, () =>
          props.onOpenProcedure(procedure.id),
        );
      }
    } else if (ref.startsWith("diag.")) {
      const diagnostic = props.diagnostics.find((candidate) => candidate.id === ref);
      if (diagnostic) {
        push(ref, `Abrir diagnóstico: ${diagnostic.title}`, () =>
          props.onOpenDiagnostic(diagnostic.id),
        );
      }
    } else if (ref.startsWith("system.")) {
      const systemId = ref.slice("system.".length);
      if (props.systems.some((system) => system.id === systemId)) {
        push(ref, `Ver ${systemName(systemId, props.systems)} no 3D`, () =>
          props.onOpenSystem(systemId),
        );
      }
    } else {
      const part = partByKitRef.get(ref);
      if (part) {
        push(part.id, `Ver ficha: ${part.name}`, () => props.onOpenPart(part.id));
      }
    }
  }
  return links;
}

function optionFeedbackText(option: LearningOption): string {
  return option.feedback;
}

export default function QuizView({
  vehicleId,
  parts,
  procedures,
  diagnostics,
  systems,
  sources,
  onOpenPart,
  onOpenProcedure,
  onOpenDiagnostic,
  onOpenSystem,
}: QuizViewProps) {
  const [bank, setBank] = useState<LearningBank | null>(null);
  const [bankError, setBankError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [model, setModel] = useState<LearnerModel>(() => loadLearnerModel(vehicleId));
  const [phase, setPhase] = useState<"intro" | "active" | "result">("intro");
  const [session, setSession] = useState<LearningSession | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    void reloadToken;
    let active = true;
    setBank(null);
    setBankError(null);
    loadLearningBank(vehicleId)
      .then((loaded) => {
        if (active) {
          setBank(loaded);
        }
      })
      .catch(() => {
        if (active) {
          setBankError("Não foi possível carregar o banco de itens de aprendizagem.");
        }
      });
    return () => {
      active = false;
    };
  }, [vehicleId, reloadToken]);

  useEffect(() => {
    setModel(loadLearnerModel(vehicleId));
    setPhase("intro");
    setSession(null);
    setIndex(0);
    setSelectedId(null);
    setAnswers([]);
  }, [vehicleId]);

  useEffect(() => {
    if (phase !== "result") {
      return;
    }
    const frame = requestAnimationFrame(() => resultHeadingRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const skillById = useMemo(
    () => new Map((bank?.skills ?? []).map((skill) => [skill.id, skill])),
    [bank],
  );
  const itemById = useMemo(
    () => new Map((bank?.items ?? []).map((item) => [item.id, item])),
    [bank],
  );

  const startSession = (mode: LearningSessionMode) => {
    if (!bank) {
      return;
    }
    const now = new Date();
    const next = selectSession({
      model,
      items: bank.items,
      mode,
      now,
      seed: Date.now() ^ ((model.sessions.length + 1) * 7919),
    });
    if (!next) {
      return;
    }
    setSession(next);
    setIndex(0);
    setSelectedId(null);
    setAnswers([]);
    setPhase("active");
  };

  const currentQuestion = session?.questions[index];
  const selectedOption = currentQuestion?.options.find((option) => option.id === selectedId);
  const correctOption = currentQuestion?.options.find((option) => option.correct);
  const answered = selectedId !== null;
  const currentItem = currentQuestion?.item;
  const currentSkillNames = (currentItem?.skillIds ?? [])
    .map((skillId) => skillById.get(skillId)?.title)
    .filter((title): title is string => Boolean(title));
  const score = answers.filter((answer) => answer.correct).length;

  const answer = (optionId: string) => {
    if (!currentQuestion || selectedId !== null) {
      return;
    }
    const chosen = currentQuestion.options.find((option) => option.id === optionId);
    if (!chosen) {
      return;
    }
    const result = answerItem(model, currentQuestion.item, optionId, new Date());
    setModel(result.model);
    saveLearnerModel(vehicleId, result.model);
    setSelectedId(optionId);
    setAnswers((previous) => [
      ...previous,
      {
        itemId: currentQuestion.item.id,
        optionId,
        correct: result.correct,
        skillDeltas: result.skillDeltas,
      },
    ]);
    playFeedback(result.correct ? "correct" : "wrong");
  };

  const next = () => {
    if (!session || !currentQuestion || selectedId === null) {
      return;
    }
    if (index + 1 >= session.questions.length) {
      const skillDeltas: Record<string, number> = {};
      for (const answerRecord of answers) {
        for (const [skillId, delta] of Object.entries(answerRecord.skillDeltas)) {
          skillDeltas[skillId] = (skillDeltas[skillId] ?? 0) + delta;
        }
      }
      let finalModel = finishSession(model, {
        id: session.id,
        startedAt: session.startedAt,
        finishedAt: new Date().toISOString(),
        mode: session.mode,
        score,
        total: session.questions.length,
        skillDeltas,
      });
      const best = Math.max(finalModel.legacyQuizBest ?? 0, score);
      if (best !== finalModel.legacyQuizBest) {
        finalModel = { ...finalModel, legacyQuizBest: best };
      }
      updateLegacyQuizBest(vehicleId, score);
      setModel(finalModel);
      saveLearnerModel(vehicleId, finalModel);
      setPhase("result");
      playFeedback("complete");
      return;
    }
    setIndex((value) => value + 1);
    setSelectedId(null);
  };

  if (!bank) {
    if (bankError) {
      return (
        <div className="quiz-shell" data-testid="quiz-shell">
          <div className="quiz-intro" role="alert">
            <span className="quiz-eyebrow">Desafio de raciocínio</span>
            <h2>Não foi possível abrir o desafio.</h2>
            <p>{bankError}</p>
            <button
              type="button"
              className="quiz-start"
              data-testid="quiz-retry"
              onClick={() => setReloadToken((value) => value + 1)}
            >
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="quiz-shell" data-testid="quiz-shell">
        <div className="quiz-intro" role="status" data-testid="quiz-loading">
          <span className="quiz-eyebrow">Desafio de raciocínio</span>
          <h2>Carregando itens curados…</h2>
        </div>
      </div>
    );
  }

  if (phase === "result" && session) {
    const total = session.questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const touchedSkillIds = [
      ...new Set(answers.flatMap((record) => itemById.get(record.itemId)?.skillIds ?? [])),
    ];
    const touchedSummaries = summarizeSkills(model, bank.skills, touchedSkillIds);
    const systemIds = [
      ...new Set(
        touchedSummaries
          .map((summary) => summary.skill.systemId)
          .filter((systemId, position, list) => list.indexOf(systemId) === position),
      ),
    ];
    const missedAnswers = answers
      .filter((record) => !record.correct)
      .map((record) => {
        const item = itemById.get(record.itemId);
        const question = session.questions.find((entry) => entry.item.id === record.itemId);
        const selected = question?.options.find((option) => option.id === record.optionId);
        const correct = question?.options.find((option) => option.correct);
        return item && selected && correct ? { item, selected, correct } : null;
      })
      .filter(
        (
          entry,
        ): entry is { item: LearningItem; selected: LearningOption; correct: LearningOption } =>
          entry !== null,
      );
    const answeredItemIds = answers.map((record) => record.itemId);
    const nextReview = nextReviewAt(model, bank.items, answeredItemIds);
    const nextStepRefs = missedAnswers.flatMap((entry) => entry.correct.contentRefs);
    const nextStepLinks = buildContentLinks(nextStepRefs, {
      parts,
      procedures,
      diagnostics,
      systems,
      onOpenPart,
      onOpenProcedure,
      onOpenDiagnostic,
      onOpenSystem,
    });
    const dueCount = countDueItems(model, bank.items);

    return (
      <div className="quiz-result" data-testid="quiz-result">
        <span className="quiz-eyebrow">Resultado da sessão</span>
        <div className="quiz-result__score" data-testid="quiz-result-score">
          {score}
          <small>/{total}</small>
        </div>
        <h2 ref={resultHeadingRef} tabIndex={-1}>
          {percentage >= 80
            ? "Raciocínio afiado."
            : percentage >= 50
              ? "Boa base, siga revisando."
              : "Vale revisar com calma."}
        </h2>
        <p>
          Você acertou {score} de {total} ({percentage}%). O resultado alimentou seu mapa de
          competências e agendou a próxima revisão neste aparelho.
        </p>
        <div className="quiz-result__grid">
          <section className="quiz-panel" data-testid="quiz-competency-map">
            <h3>Competências desta sessão</h3>
            {systemIds.length === 0 ? (
              <p>Nenhuma habilidade registrada ainda.</p>
            ) : (
              systemIds.map((systemId) => {
                const rows = touchedSummaries.filter(
                  (summary) => summary.skill.systemId === systemId,
                );
                return (
                  <div className="quiz-competency" key={systemId}>
                    <h4>{systemName(systemId, systems)}</h4>
                    <ul className="quiz-skill-list">
                      {rows.map(({ skill, state, level }) => (
                        <li
                          key={skill.id}
                          className="quiz-skill"
                          data-testid="quiz-skill"
                          data-skill-id={skill.id}
                          data-mastery={state.mastery}
                        >
                          <div className="quiz-skill__meta">
                            <span>{skill.title}</span>
                            <span>
                              {level.label} · {state.mastery}%
                            </span>
                          </div>
                          <div className="quiz-skill__bar" aria-hidden="true">
                            <span style={{ width: `${state.mastery}%` }} />
                          </div>
                          {Object.keys(state.misconceptions).length > 0 ? (
                            <small className="quiz-skill__note">
                              Pontos de atenção:{" "}
                              {Object.keys(state.misconceptions)
                                .map((value) => formatMisconception(value))
                                .join(", ")}
                            </small>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
          </section>
          <section className="quiz-panel" data-testid="quiz-next-step">
            <h3>Próximo passo</h3>
            <p data-testid="quiz-next-review">
              Próxima revisão: {formatReviewWhen(nextReview)}
              {dueCount > 0
                ? ` · ${dueCount} ${dueCount === 1 ? "item vencido" : "itens vencidos"}`
                : ""}
              .
            </p>
            {missedAnswers.length > 0 ? (
              <div data-testid="quiz-review-list">
                <h4>Para reforçar</h4>
                <ul className="quiz-review-list">
                  {missedAnswers.map(({ item, correct }) => (
                    <li key={item.id}>
                      <strong>{item.prompt}</strong>
                      <span>Resposta correta: {correct.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p>
                Sem erros nesta sessão. Avance para um conteúdo relacionado ou faça uma revisão
                depois.
              </p>
            )}
            {nextStepLinks.length > 0 ? (
              <div className="quiz-links">
                <strong>Revisar no conteúdo:</strong>
                {nextStepLinks.map((link) => (
                  <button
                    key={link.key}
                    type="button"
                    className="quiz-link"
                    data-testid="quiz-content-link"
                    onClick={link.onClick}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            ) : null}
          </section>
        </div>
        <div className="quiz-actions">
          <button
            type="button"
            className="quiz-start"
            data-testid="quiz-restart"
            onClick={() => startSession("quick")}
          >
            Nova sessão rápida
            <Icon name="arrowRight" />
          </button>
          <button
            type="button"
            className="quiz-start quiz-start--secondary"
            data-testid="quiz-review-start"
            disabled={!hasReviewHistory(model, bank.items)}
            onClick={() => startSession("review")}
          >
            Revisar pendências
          </button>
        </div>
      </div>
    );
  }

  if (phase === "active" && session && currentQuestion) {
    const total = session.questions.length;
    const progress = ((index + 1) / total) * 100;
    const isCorrect = selectedOption?.correct === true;
    const links = buildContentLinks(
      [...(selectedOption?.contentRefs ?? []), ...(correctOption?.contentRefs ?? [])],
      {
        parts,
        procedures,
        diagnostics,
        systems,
        onOpenPart,
        onOpenProcedure,
        onOpenDiagnostic,
        onOpenSystem,
      },
    );
    const otherOptions = currentQuestion.options.filter(
      (option) => !option.correct && option.id !== selectedId,
    );

    return (
      <div
        className="quiz-shell"
        data-testid="quiz-shell"
        data-question={index + 1}
        data-score={score}
        data-finished="false"
        data-item-id={currentQuestion.item.id}
        data-session-mode={session.mode}
      >
        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="Progresso da sessão"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + 1}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="quiz-meta" aria-live="polite">
          <span>
            {session.mode === "review" ? "Revisão" : "Sessão rápida"} · pergunta {index + 1} de{" "}
            {total}
          </span>
          <span>
            {score} {score === 1 ? "acerto" : "acertos"}
          </span>
        </div>
        <div className="quiz-context-meta">
          <span>{systemName(currentQuestion.item.systemId, systems)}</span>
          {currentSkillNames.length > 0 ? <span>{currentSkillNames.join(" · ")}</span> : null}
        </div>
        <h2 className="quiz-question">{currentQuestion.item.prompt}</h2>
        {currentQuestion.item.context ? (
          <p className="quiz-context">{currentQuestion.item.context}</p>
        ) : null}
        {currentQuestion.item.evidence.length > 0 ? (
          <dl className="quiz-evidence" data-testid="quiz-evidence">
            {currentQuestion.item.evidence.map((entry) => (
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
        <fieldset className="quiz-options" aria-label="Alternativas">
          {currentQuestion.options.map((option, optionIndex) => {
            const isSelected = selectedId === option.id;
            const showCorrect = answered && option.correct;
            const showWrong = isSelected && !option.correct;
            return (
              <button
                key={option.id}
                type="button"
                className={`quiz-option${showCorrect ? " is-correct" : ""}${showWrong ? " is-wrong" : ""}`}
                data-testid="quiz-option"
                data-option-id={option.id}
                data-option-index={optionIndex}
                disabled={answered}
                onClick={() => answer(option.id)}
              >
                <span className="quiz-option__letter" aria-hidden="true">
                  {OPTION_LETTERS[optionIndex] ?? optionIndex + 1}
                </span>
                <span>{option.text}</span>
              </button>
            );
          })}
        </fieldset>
        {answered && selectedOption ? (
          <div
            className={`quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}`}
            data-testid="quiz-feedback"
            role="status"
          >
            <strong>{isCorrect ? "Correto." : "Quase."}</strong> {currentQuestion.item.explanation}
            <div className="quiz-feedback__choice">
              <strong>{isCorrect ? "Sua escolha:" : "Por que sua escolha falha:"}</strong>{" "}
              {optionFeedbackText(selectedOption)}
              {!isCorrect && selectedOption.misconception ? (
                <em data-testid="quiz-misconception">
                  {" "}
                  Ponto de atenção: {formatMisconception(selectedOption.misconception)}.
                </em>
              ) : null}
            </div>
            {!isCorrect && correctOption ? (
              <div className="quiz-feedback__correct">
                <strong>Resposta correta:</strong> {correctOption.text}. {correctOption.feedback}
              </div>
            ) : null}
            {otherOptions.length > 0 ? (
              <details className="quiz-reasons">
                <summary>Ver por que as outras alternativas não servem</summary>
                <ul>
                  {otherOptions.map((option) => (
                    <li key={option.id}>
                      <strong>{option.text}:</strong> {option.feedback}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
            {links.length > 0 ? (
              <div className="quiz-links">
                <strong>Revisar no conteúdo:</strong>
                {links.map((link) => (
                  <button
                    key={link.key}
                    type="button"
                    className="quiz-link"
                    data-testid="quiz-content-link"
                    onClick={link.onClick}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            ) : null}
            <span className="quiz-source-note">
              Fonte:{" "}
              {[...new Set(currentQuestion.item.sourceIds)]
                .map(
                  (sourceId) => sources.find((source) => source.id === sourceId)?.title ?? sourceId,
                )
                .join(" · ")}
            </span>
          </div>
        ) : null}
        <div className="quiz-nav">
          <button
            type="button"
            className="quiz-next"
            data-testid="quiz-next"
            disabled={!answered}
            onClick={next}
          >
            {index + 1 === total ? "Ver resultado" : "Próxima"}
            <Icon name="arrowRight" />
          </button>
        </div>
      </div>
    );
  }

  const introSummaries = summarizeSkills(model, bank.skills).filter(
    (summary) => summary.state.evidenceCount > 0,
  );
  const systemSummaries = systems
    .map((system) => {
      const rows = introSummaries.filter((summary) => summary.skill.systemId === system.id);
      if (rows.length === 0) {
        return null;
      }
      const average = Math.round(
        rows.reduce((sum, row) => sum + row.state.mastery, 0) / rows.length,
      );
      return { system, average, count: rows.length };
    })
    .filter((entry): entry is { system: System; average: number; count: number } => entry !== null);
  const reviewAvailable = hasReviewHistory(model, bank.items);
  const practicedCount = Object.values(model.items).filter((state) => state.exposures > 0).length;

  return (
    <div className="quiz-shell" data-testid="quiz-shell">
      <div className="quiz-intro" data-testid="quiz-intro">
        <span className="quiz-eyebrow">Desafio de raciocínio</span>
        <h2>Pense como mecânico, não decore.</h2>
        <p>
          Situações reais de Motor e Arrefecimento: leia evidências, escolha o próximo teste,
          reconheça riscos e entenda o porquê de cada alternativa. O progresso fica neste aparelho.
        </p>
        <div className="quiz-stats">
          <span>{bank.items.length} itens curados</span>
          <span>{bank.skills.length} habilidades</span>
          {model.legacyQuizBest ? (
            <span data-testid="quiz-legacy-best">Melhor resultado: {model.legacyQuizBest}/10</span>
          ) : null}
          {practicedCount > 0 ? (
            <span data-testid="quiz-practiced-count">{practicedCount} itens praticados</span>
          ) : null}
        </div>
        {systemSummaries.length > 0 ? (
          <div className="quiz-intro__mastery" data-testid="quiz-intro-mastery">
            <strong>Seu domínio agora</strong>
            <ul>
              {systemSummaries.map(({ system, average, count }) => (
                <li key={system.id}>
                  <span>{system.name}</span>
                  <span>
                    {masteryLevel(average, 1).label} · {average}% ({count}{" "}
                    {count === 1 ? "habilidade" : "habilidades"})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="quiz-actions">
          <button
            type="button"
            className="quiz-start"
            data-testid="quiz-start"
            onClick={() => startSession("quick")}
          >
            Sessão rápida
            <Icon name="arrowRight" />
          </button>
          <button
            type="button"
            className="quiz-start quiz-start--secondary"
            data-testid="quiz-review-start"
            disabled={!reviewAvailable}
            onClick={() => startSession("review")}
          >
            Revisar pendências
          </button>
        </div>
        {!reviewAvailable ? (
          <p className="quiz-hint">
            A revisão fica disponível depois da primeira sessão, priorizando o que você errou ou
            está mais fraco.
          </p>
        ) : null}
      </div>
    </div>
  );
}
