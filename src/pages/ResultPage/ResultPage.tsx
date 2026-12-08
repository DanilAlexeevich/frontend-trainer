import { Navigate, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { Button } from "../../components/Button/Button";
import { ModeBadge } from "../../components/ModeBadge/ModeBadge";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";
import { QuizReview } from "../../features/quiz/components/QuizReview";
import { useQuizStore } from "../../store/useQuizStore";
import { QuizCelebration } from "./QuizCelebration";
import styles from "./ResultPage.module.scss";

export function ResultPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const navigationType = useNavigationType();
  const session = useQuizStore((state) => state.sessions[0]);

  if (!session) return <Navigate to="/quiz/setup" replace />;

  return (
    <div className={styles.page}>
      {navigationType === "REPLACE" && state?.completedQuizId === session.id && (
        <QuizCelebration key={session.id} soundEnabled={state.soundEnabled} />
      )}
      <header className={styles.heading}>
        <h1>Тест завершён!</h1>
        <ModeBadge mode={session.mode} />
      </header>

      <section className={styles.summary} aria-labelledby="result-score">
        <div className={styles.scoreLine}>
          <h2 id="result-score">Результат</h2>
          <strong className={styles.score}>{session.percentage}%</strong>
        </div>
        <ProgressBar value={session.percentage} label="Доля верных ответов" />
        <dl className={styles.stats}>
          <div>
            <dt>Верные ответы</dt>
            <dd>{session.correctAnswers} из {session.totalQuestions}</dd>
          </div>
          <div>
            <dt>Ошибки</dt>
            <dd>{session.totalQuestions - session.correctAnswers}</dd>
          </div>
        </dl>
      </section>

      <QuizReview key={session.id} session={session} />

      <footer className={styles.actions}>
        <Button variant="secondary" onClick={() => navigate("/")}>
          <ArrowLeft size={18} aria-hidden="true" />
          На главную
        </Button>
        <Button onClick={() => navigate("/quiz/setup")}>
          <RotateCcw size={18} aria-hidden="true" />
          Новый тест
        </Button>
      </footer>
    </div>
  );
}
