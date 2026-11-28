import { useId, useState } from "react";
import { CircleCheck, CircleX } from "lucide-react";

import { DisclosureCard } from "../../../components/DisclosureCard/DisclosureCard";
import type { QuizSession } from "../../../types";
import reading from "../../../styles/ReadingPanel.module.scss";
import { getReferenceAnswer } from "../utils/getReferenceAnswer";
import { CodeBlock } from "./CodeBlock";
import { AnswerEvaluationFeedback } from "./AnswerEvaluationFeedback";
import { CodeEvaluationFeedback } from "./CodeEvaluationFeedback";
import styles from "./QuizReview.module.scss";

type AnswerFilter = "all" | "correct" | "incorrect";

export function QuizReview({ session }: { session: QuizSession }) {
  const headingId = useId();
  const [filter, setFilter] = useState<AnswerFilter>("all");
  const filters: { value: AnswerFilter; label: string; count: number }[] = [
    { value: "all", label: "Все", count: session.totalQuestions },
    { value: "correct", label: "Верные", count: session.correctAnswers },
    {
      value: "incorrect",
      label: "Ошибки",
      count: session.totalQuestions - session.correctAnswers,
    },
  ];
  const results = session.results
    .map((result, index) => ({ ...result, number: index + 1 }))
    .filter(({ answer }) => filter === "all" || answer.isCorrect === (filter === "correct"));

  return (
    <section className={styles.review} aria-labelledby={headingId}>
      <h2 className={styles.title} id={headingId}>Разбор ответов</h2>

      <div className={styles.filters} role="group" aria-label="Фильтр ответов">
        {filters.map(({ value, label, count }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label} <span className={styles.count}>{count}</span>
          </button>
        ))}
      </div>

      {results.length === 0 && (
        <p className={styles.empty}>
          {filter === "incorrect"
            ? "В этой тренировке нет ошибок."
            : filter === "correct"
              ? "В этой тренировке нет верных ответов."
              : "Разбор ответов для этой тренировки недоступен."}
        </p>
      )}

      {results.map(({ questionSnapshot: question, answer, number }) => {
        const userAnswer = question.type === "single-choice" || question.type === "code-output"
          ? question.options.find(({ id }) => id === answer.value)?.text ?? answer.value
          : answer.value;
        const correctAnswer = getReferenceAnswer(question);
        const StatusIcon = answer.isCorrect ? CircleCheck : CircleX;

        return (
          <DisclosureCard
            key={question.id}
            title={question.prompt}
            compact
            className={answer.isCorrect ? styles.correct : styles.incorrect}
            meta={(
              <span className={styles.cardMeta}>
                <span>Вопрос {number}</span>
                <span className={styles.verdict}>
                  <StatusIcon size={16} aria-hidden="true" />
                  {answer.isCorrect ? "Верно" : "Неверно"}
                </span>
              </span>
            )}
          >
            {question.type === "code-output" && (
              <CodeBlock code={question.code} language={question.language} />
            )}

            <dl className={styles.answers}>
              <div className={reading.panel}>
                <dt className={reading.label}>Твой ответ</dt>
                <dd>
                  {question.type === "code-task" ? (
                    <CodeBlock code={userAnswer} language={question.language} />
                  ) : (
                    <p className={reading.text}>{userAnswer}</p>
                  )}
                </dd>
              </div>
              {correctAnswer && correctAnswer !== userAnswer && (
                <div className={reading.panel} data-tone="success">
                  <dt className={reading.label}>
                    {question.type === "long-answer" ? "Пример ответа" : "Правильный ответ"}
                  </dt>
                  <dd className={reading.text}>{correctAnswer}</dd>
                </div>
              )}
            </dl>
            {answer.evaluation && (
              <div className={reading.panel}>
                <h3 className={reading.label}>Обратная связь</h3>
                <AnswerEvaluationFeedback evaluation={answer.evaluation} />
              </div>
            )}
            {answer.codeEvaluation && <CodeEvaluationFeedback evaluation={answer.codeEvaluation} />}
            {answer.selfAssessed && <p className={reading.label}>Самопроверка</p>}
            {question.type === "code-task" && question.referenceCode && (
              <div className={reading.panel} data-tone="success">
                <h3 className={reading.label}>Пример решения</h3>
                <CodeBlock code={question.referenceCode} language={question.language} />
              </div>
            )}
            <div className={reading.panel}>
              <h3 className={reading.label}>Объяснение</h3>
              <p className={reading.text}>{question.explanation}</p>
            </div>
          </DisclosureCard>
        );
      })}
    </section>
  );
}
