import type { LearningSkill, Procedure, ProcedureDecision, Source } from "@motor-aberto/schema";
import { Icon } from "../components/Icon";
import type { LearnerModel } from "../learning/engine";
import { masteryLevel, skillState } from "../learning/mastery";
import type { DecisionRunState, ProcedureReport } from "./procedureDecisions";

const DECISION_KIND_LABELS: Record<ProcedureDecision["kind"], string> = {
  tool: "Ferramenta",
  torque: "Torque e especificação",
  order: "Ordem",
  verification: "Verificação",
  safety: "Segurança",
};

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function ProcedureDecisionCard({
  decision,
  state,
  sources,
  stepTitle,
  onAnswer,
  onRetry,
}: {
  decision: ProcedureDecision;
  state: DecisionRunState | undefined;
  sources: Source[];
  stepTitle?: string;
  onAnswer: (optionId: string) => void;
  onRetry: () => void;
}) {
  const answered = state?.selectedOptionId != null;
  const selectedOption = decision.options.find((option) => option.id === state?.selectedOptionId);
  const correctOption = decision.options.find((option) => option.correct);
  const sourceNames = [...new Set(decision.sourceIds)]
    .map((sourceId) => sources.find((source) => source.id === sourceId)?.title ?? sourceId)
    .join(" · ");

  return (
    <section
      className="procedure-decision"
      data-testid="procedure-decision"
      data-decision-id={decision.id}
      data-decision-kind={decision.kind}
      data-correct={state?.correct ? "true" : "false"}
      aria-label={`Decisão: ${decision.prompt}`}
    >
      <div className="procedure-decision__head">
        <span className="challenge-board__eyebrow">{DECISION_KIND_LABELS[decision.kind]}</span>
        {stepTitle ? <span className="procedure-decision__step">{stepTitle}</span> : null}
      </div>
      <p className="procedure-decision__prompt">{decision.prompt}</p>
      <fieldset className="quiz-options" aria-label={`Alternativas de ${decision.prompt}`}>
        {decision.options.map((option, optionIndex) => {
          const isSelected = state?.selectedOptionId === option.id;
          const showCorrect = answered && option.correct;
          const showWrong = isSelected && !option.correct;
          return (
            <button
              key={option.id}
              type="button"
              className={`quiz-option${showCorrect ? " is-correct" : ""}${showWrong ? " is-wrong" : ""}`}
              data-testid="procedure-decision-option"
              data-option-id={option.id}
              disabled={answered === true}
              onClick={() => onAnswer(option.id)}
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
          className={`quiz-feedback ${state?.correct ? "is-correct" : "is-wrong"}`}
          role="status"
          data-testid="procedure-decision-feedback"
        >
          <div>
            <strong>{state?.correct ? "Correto." : "Quase."}</strong> {selectedOption.feedback}
          </div>
          {state?.correct ? <p>{decision.explanation}</p> : null}
          {!state?.correct && selectedOption.consequence ? (
            <p
              className="procedure-decision__consequence"
              data-testid="procedure-decision-consequence"
            >
              <strong>Consequência:</strong> {selectedOption.consequence}
            </p>
          ) : null}
          {!state?.correct && correctOption ? (
            <p>
              <strong>Como corrigir:</strong> {correctOption.text}. {correctOption.feedback}
            </p>
          ) : null}
          {!state?.correct && selectedOption.misconception ? (
            <em>Ponto de atenção: {selectedOption.misconception.replaceAll("-", " ")}.</em>
          ) : null}
          {sourceNames ? <span className="quiz-source-note">Fonte: {sourceNames}</span> : null}
          {!state?.correct ? (
            <div>
              <button
                type="button"
                className="secondary-button"
                data-testid="procedure-decision-retry"
                onClick={onRetry}
              >
                <Icon name="arrowLeft" size={14} />
                Tentar novamente
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export function ProcedureDecisionReport({ report }: { report: ProcedureReport }) {
  const metric = (entry: { firstTry: number; total: number }): string =>
    entry.total > 0 ? `${entry.firstTry}/${entry.total}` : "—";
  return (
    <dl className="procedure-report" data-testid="procedure-report">
      <div data-testid="report-safety">
        <dt>Segurança</dt>
        <dd>{metric(report.safety)}</dd>
      </div>
      <div data-testid="report-specifications">
        <dt>Especificações</dt>
        <dd>{metric(report.specifications)}</dd>
      </div>
      <div data-testid="report-order">
        <dt>Ordem</dt>
        <dd>{metric(report.order)}</dd>
      </div>
      <div data-testid="report-autonomy">
        <dt>Autonomia</dt>
        <dd>{report.autonomy}%</dd>
      </div>
    </dl>
  );
}

export function ProcedureSkills({
  procedure,
  decisionStates,
  model,
  skillsById,
}: {
  procedure: Procedure;
  decisionStates: Readonly<Record<string, DecisionRunState>>;
  model: LearnerModel;
  skillsById: Record<string, LearningSkill> | null;
}) {
  const skillIds: string[] = [];
  for (const decision of procedure.steps.flatMap((step) => step.decisions)) {
    if (!decisionStates[decision.id]) {
      continue;
    }
    for (const skillId of decision.skillIds) {
      if (!skillIds.includes(skillId)) {
        skillIds.push(skillId);
      }
    }
  }
  if (skillIds.length === 0) {
    return null;
  }

  return (
    <section className="procedure-skills" data-testid="procedure-skills">
      <h3>Competências praticadas</h3>
      <ul>
        {skillIds.map((skillId) => {
          const state = skillState(model, skillId);
          const level = masteryLevel(state.mastery, state.evidenceCount);
          return (
            <li key={skillId} data-skill-id={skillId}>
              <span>{skillsById?.[skillId]?.title ?? skillId}</span>
              <strong>
                {level.label} · {state.mastery}%
              </strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
