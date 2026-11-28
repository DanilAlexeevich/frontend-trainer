import type { AnswerEvaluation } from "../../../types";
import styles from "./AnswerEvaluationFeedback.module.scss";

export function AnswerEvaluationFeedback({ evaluation }: { evaluation: AnswerEvaluation }) {
  return (
    <div className={styles.feedback}>
      <p className={styles.score}>Оценка <strong>{evaluation.score}/10</strong></p>
      <p>{evaluation.feedback}</p>
      {evaluation.improvements.length > 0 && (
        <ul className={styles.improvements} aria-label="Что можно улучшить">
          {evaluation.improvements.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      )}
    </div>
  );
}
