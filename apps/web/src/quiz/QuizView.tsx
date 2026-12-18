import type { Assembly, Part, System } from "@motor-aberto/schema";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { playFeedback } from "../feedback";
import { readVehicleStorage, writeVehicleStorage } from "../storage";
import { buildQuiz, type QuizQuestion } from "./quiz";

const BEST_KEY = "quiz-best";
const QUESTION_COUNT = 10;

function readBest(vehicleId: string): number {
  const raw = readVehicleStorage(vehicleId, BEST_KEY);
  if (raw === null) {
    return 0;
  }
  try {
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export default function QuizView({
  vehicleId,
  parts,
  assemblies,
  systems,
}: {
  vehicleId: string;
  parts: Part[];
  assemblies: Assembly[];
  systems: System[];
}) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(() => readBest(vehicleId));
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    writeVehicleStorage(vehicleId, BEST_KEY, String(best));
  }, [best, vehicleId]);

  useEffect(() => {
    if (!finished) {
      return;
    }
    const frame = requestAnimationFrame(() => resultHeadingRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [finished]);

  const start = () => {
    setQuestions(buildQuiz(parts, assemblies, QUESTION_COUNT, Date.now(), systems));
    setIndex(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  };

  const current = questions[index];

  const answer = (optionIndex: number) => {
    if (selected !== null || !current) {
      return;
    }

    setSelected(optionIndex);
    const correct = optionIndex === current.answerIndex;
    playFeedback(correct ? "correct" : "wrong");

    if (correct) {
      setScore((value) => value + 1);
    }
  };

  const next = () => {
    if (!current) {
      return;
    }

    if (index + 1 >= questions.length) {
      setBest((value) => Math.max(value, score));
      setFinished(true);
      playFeedback("complete");
      return;
    }

    setIndex((value) => value + 1);
    setSelected(null);
  };

  if (questions.length === 0) {
    return (
      <div className="quiz-shell" data-testid="quiz-shell">
        <div className="quiz-intro">
          <span className="quiz-eyebrow">Teste rápido</span>
          <h2>Teste de 10 perguntas</h2>
          <p>
            Cada pergunta usa as peças deste veículo: função, montagem, apelidos e “qual não
            pertence”. Você vê na hora se acertou e entende o porquê.
          </p>
          <div className="quiz-stats">
            <span>{parts.length} peças para revisar</span>
            <span>
              Melhor resultado: {best}/{QUESTION_COUNT}
            </span>
          </div>
          <button type="button" className="quiz-start" data-testid="quiz-start" onClick={start}>
            Começar
            <Icon name="arrowRight" />
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="quiz-result" data-testid="quiz-result">
        <div className="quiz-result__score">
          {score}
          <small>/{questions.length}</small>
        </div>
        <h2 ref={resultHeadingRef} tabIndex={-1}>
          {percentage >= 80
            ? "Mandou bem."
            : percentage >= 50
              ? "Está no caminho."
              : "Vale revisar o catálogo."}
        </h2>
        <p>
          Você acertou {score} de {questions.length} ({percentage}%). Melhor resultado: {best}/
          {questions.length}.
        </p>
        <button type="button" className="quiz-start" data-testid="quiz-restart" onClick={start}>
          Refazer quiz
        </button>
      </div>
    );
  }

  if (!current) {
    return null;
  }

  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div
      className="quiz-shell"
      data-testid="quiz-shell"
      data-question={index + 1}
      data-score={score}
      data-finished="false"
    >
      <div
        className="quiz-progress"
        role="progressbar"
        aria-label="Progresso do quiz"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + 1}
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="quiz-meta" aria-live="polite">
        <span>
          Pergunta {index + 1} de {questions.length}
        </span>
        <span>
          {score} {score === 1 ? "acerto" : "acertos"}
        </span>
      </div>

      <h2 className="quiz-question">{current.prompt}</h2>

      <div className="quiz-options">
        {current.options.map((option, optionIndex) => {
          const isSelected = selected === optionIndex;
          const isCorrect = selected !== null && optionIndex === current.answerIndex;
          const isWrong = isSelected && optionIndex !== current.answerIndex;

          return (
            <button
              key={option}
              type="button"
              className={`quiz-option${isCorrect ? " is-correct" : ""}${isWrong ? " is-wrong" : ""}`}
              data-testid="quiz-option"
              data-option-index={optionIndex}
              disabled={selected !== null}
              onClick={() => answer(optionIndex)}
            >
              {option}
            </button>
          );
        })}
      </div>

      {selected !== null ? (
        <div
          className={`quiz-feedback ${selected === current.answerIndex ? "is-correct" : "is-wrong"}`}
          role="status"
        >
          <strong>{selected === current.answerIndex ? "Correto." : "Quase."}</strong>{" "}
          {current.explanation}
        </div>
      ) : null}

      <div className="quiz-nav">
        <button
          type="button"
          className="quiz-next"
          data-testid="quiz-next"
          disabled={selected === null}
          onClick={next}
        >
          {index + 1 === questions.length ? "Ver resultado" : "Próxima"}
          <Icon name="arrowRight" />
        </button>
      </div>
    </div>
  );
}
