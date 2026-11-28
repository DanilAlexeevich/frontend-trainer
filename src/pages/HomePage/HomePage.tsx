import { Link } from "react-router-dom";
import { Brain, BookOpen, History, ArrowRight } from "lucide-react";

import { topics, questions } from "../../data/questions";
import { useQuizStore } from "../../store/useQuizStore";
import styles from "./HomePage.module.scss";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";

export function HomePage() {
  const progress = useQuizStore((state) => state.progress);
  const sessionsCount = useQuizStore((state) => state.sessionsCount);
  const hasActiveSession = useQuizStore((state) => state.activeSession !== null);

  const totalQuestions = questions.length;

  const answeredQuestions = questions.filter(
    (question) => (progress[question.id]?.totalAttempts ?? 0) > 0,
  ).length;

  const masteredQuestions = questions.filter(
    (question) => progress[question.id]?.category === "easy",
  ).length;

  const masteryPercentage =
    totalQuestions > 0
      ? Math.round((masteredQuestions / totalQuestions) * 100)
      : 0;

  return (
    <div className={styles.page}>
      <section className={styles.welcome}>
        <p className={styles.welcomeText}>
          Тренируйся, закрепляй знания и отслеживай свой прогресс.
        </p>

        <Link to={hasActiveSession ? "/quiz" : "/quiz/setup"} className={styles.primaryButton}>
          <Brain size={20} aria-hidden="true" />
          <span>{hasActiveSession ? "Продолжить тренировку" : "Начать тренировку"}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Всего вопросов</span>
          <strong className={styles.statValue}>{totalQuestions}</strong>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statLabel}>Просмотрено</span>
          <strong className={styles.statValue}>{answeredQuestions}</strong>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statLabel}>Освоено</span>
          <strong className={styles.statValue}>{masteredQuestions}</strong>
        </article>

        <article className={styles.statCard}>
          <span className={styles.statLabel}>Тестов пройдено</span>
          <strong className={styles.statValue}>{sessionsCount}</strong>
        </article>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2 className={styles.sectionTitle}>Общий прогресс</h2>
            <p className={styles.sectionHint}>Вопросы, которые ты уже освоил</p>
          </div>

          <strong className={styles.percent}>{masteryPercentage}%</strong>
        </div>

        <ProgressBar value={masteryPercentage} label="Общий прогресс" />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h2 className={styles.sectionTitle}>Темы обучения</h2>
            <p className={styles.sectionHint}>
              Выбери направление для изучения
            </p>
          </div>

          <BookOpen
            size={22}
            className={styles.sectionIcon}
            aria-hidden="true"
          />
        </div>

        <div className={styles.topicList}>
          {topics.map((topic) => {
            const topicQuestions = questions.filter(
              (question) => question.topicId === topic.id,
            );

            const mastered = topicQuestions.filter(
              (question) => progress[question.id]?.category === "easy",
            ).length;

            const percentage =
              topicQuestions.length > 0
                ? Math.round((mastered / topicQuestions.length) * 100)
                : 0;

            return (
              <Link
                to={`/topics/${topic.id}`}
                className={styles.topicCard}
                key={topic.id}
                aria-labelledby={`topic-${topic.id}`}
              >
                <div className={styles.topicInfo}>
                  <div>
                    <h3 className={styles.topicTitle} id={`topic-${topic.id}`}>{topic.title}</h3>
                    {topic.description && (
                      <p className={styles.topicDescription}>
                        {topic.description}
                      </p>
                    )}
                  </div>

                  <span className={styles.topicCount}>
                    {mastered}/{topicQuestions.length}
                  </span>
                  <ArrowRight className={styles.topicArrow} size={18} aria-hidden="true" />
                </div>

                <ProgressBar value={percentage} label={`Прогресс по теме ${topic.title}`} />
              </Link>
            );
          })}
        </div>
      </section>

      <Link to="/history" className={styles.historyLink}>
        <History size={18} aria-hidden="true" />
        <span>Посмотреть историю тренировок</span>
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}
