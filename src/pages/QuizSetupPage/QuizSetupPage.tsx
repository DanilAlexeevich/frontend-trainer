import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Play } from "lucide-react";

import { Button } from "../../components/Button/Button";
import { modes } from "../../features/quiz/modes";
import { useQuizStore } from "../../store/useQuizStore";
import type { QuizLength, QuizMode } from "../../types";
import styles from "./QuizSetupPage.module.scss";

const lengths: QuizLength[] = [5, 20, 50];

export function QuizSetupPage() {
  const navigate = useNavigate();

  const prepareQuiz = useQuizStore((state) => state.prepareQuiz);
  const startQuiz = useQuizStore((state) => state.startQuiz);

  const [mode, setMode] = useState<QuizMode>("medium");
  const [length, setLength] = useState<QuizLength>(5);

  const selection = prepareQuiz(mode, length);
  const canStart = selection.availableLength > 0;

  const handleStart = () => {
    if (!canStart) return;

    startQuiz(mode, selection.questions);
    navigate("/quiz");
  };

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <div className={styles.icon}>
          <Brain size={22} aria-hidden="true" />
        </div>
        <h1 className={styles.title}>Новая тренировка</h1>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Режим тренировки</h2>

        <div className={styles.modeList}>
          {modes.map((item) => (
            <button
              type="button"
              key={item.value}
              className={styles.modeCard}
              data-mode={item.value}
              aria-pressed={mode === item.value}
              onClick={() => setMode(item.value)}
            >
              <span className={styles.modeLabel}>{item.label}</span>
              <span className={styles.modeDescription}>{item.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Количество вопросов</h2>

        <div className={styles.lengthList}>
          {lengths.map((item) => (
            <button
              type="button"
              key={item}
              className={styles.lengthButton}
              aria-pressed={length === item}
              onClick={() => setLength(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.availability}>
        <span>Доступно вопросов</span>
        <strong className={styles.availabilityValue}>
          {selection.availableLength}
        </strong>

        <div className={styles.warning} role="status">
          <p aria-hidden={!canStart || selection.hasEnoughQuestions}>
            В тренировке будет {selection.availableLength} из{" "}
            {selection.requestedLength} вопросов.
          </p>
          <p aria-hidden={canStart}>
            В этой категории пока нет доступных вопросов.
          </p>
        </div>
      </section>

      <Button
        fullWidth
        className={styles.startButton}
        disabled={!canStart}
        onClick={handleStart}
      >
        <Play size={18} aria-hidden="true" />
        Начать тренировку
      </Button>
    </div>
  );
}
