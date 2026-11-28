import { CircleCheck, CircleX } from "lucide-react";
import type { CodeEvaluation } from "../../../types";
import reading from "../../../styles/ReadingPanel.module.scss";
import styles from "./CodeEvaluationFeedback.module.scss";

const verdicts: Record<CodeEvaluation["verdict"], string> = {
  passed: "Все тесты пройдены",
  failed: "Есть непройденные тесты",
  time_limit: "Превышен лимит времени",
  runtime_error: "Ошибка выполнения",
  compilation_error: "Синтаксическая ошибка",
};

const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export function CodeEvaluationFeedback({ evaluation }: { evaluation: CodeEvaluation }) {
  const { verdict, timeMs, memoryKb, tests } = evaluation;
  const passed = tests.filter((test) => test.passed).length;

  return (
    <div className={reading.panel}>
      <div className={styles.summary}>
        <h3 className={reading.label}>Автотесты</h3>
        <p>{verdicts[verdict]}</p>
      </div>

      <dl className={styles.metrics}>
        {tests.length > 0 && (
          <div>
            <dt>Тесты</dt>
            <dd>{passed} из {tests.length}</dd>
          </div>
        )}
        <div>
          <dt>Время</dt>
          <dd>{timeMs === null ? "—" : `${numberFormat.format(timeMs)} мс`}</dd>
        </div>
        <div>
          <dt>Память</dt>
          <dd>{memoryKb === null ? "—" : `${numberFormat.format(memoryKb)} КБ`}</dd>
        </div>
      </dl>

      {tests.length > 0 && (
        <ul className={styles.tests} aria-label="Результаты автотестов">
          {tests.map(({ name, passed }) => {
            const Icon = passed ? CircleCheck : CircleX;
            return (
              <li key={name} data-passed={passed}>
                <Icon size={16} aria-hidden="true" />
                <span>{name}</span>
                <span className={styles.testStatus}>{passed ? "Пройден" : "Ошибка"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
