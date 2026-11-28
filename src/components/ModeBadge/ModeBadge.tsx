import { modeLabels } from "../../features/quiz/modes";
import type { QuizMode } from "../../types";
import styles from "./ModeBadge.module.scss";

export function ModeBadge({ mode }: { mode: QuizMode }) {
  return (
    <span className={styles.badge} data-mode={mode}>
      {modeLabels[mode]}
    </span>
  );
}
