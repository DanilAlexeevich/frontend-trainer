import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { History, Play } from "lucide-react";

import { Button } from "../../components/Button/Button";
import { DisclosureCard } from "../../components/DisclosureCard/DisclosureCard";
import { ModeBadge } from "../../components/ModeBadge/ModeBadge";
import { QuizReview } from "../../features/quiz/components/QuizReview";
import { quizHistoryPath, type QuizHistoryPage, type QuizSessionSummary } from "../../features/quiz/quizStorage";
import { useQuizStore } from "../../store/useQuizStore";
import type { QuizSession } from "../../types";
import styles from "./HistoryPage.module.scss";

const completedDateFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "medium",
  timeStyle: "short",
});

async function getHistory<T>(params: URLSearchParams, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${quizHistoryPath}?${params}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });
  if (!response.ok) throw new Error("Could not load quiz history");
  return response.json();
}

function HistoryReview({ id }: { id: string }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; session: QuizSession | null }>();

  useEffect(() => {
    const controller = new AbortController();
    void getHistory<QuizSession>(new URLSearchParams({ id }), controller.signal).then(
      (session) => {
        if (!controller.signal.aborted) setResult({ attempt, session });
      },
      () => {
        if (!controller.signal.aborted) setResult({ attempt, session: null });
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  if (result?.attempt !== attempt) return <p role="status">Загружаем разбор…</p>;
  if (result.session) return <QuizReview session={result.session} />;

  return (
    <div className={styles.feedback}>
      <p role="status">Не удалось загрузить разбор.</p>
      <Button variant="secondary" onClick={() => setAttempt(attempt + 1)}>Повторить</Button>
    </div>
  );
}

function HistoryEntry({ session, localSession }: { session: QuizSessionSummary; localSession?: QuizSession }) {
  return (
    <DisclosureCard
      title={(
        <time dateTime={session.completedAt}>
          {completedDateFormat.format(new Date(session.completedAt))}
        </time>
      )}
      meta={(
        <span className={styles.entryMode}>
          <ModeBadge mode={session.mode} />
        </span>
      )}
      aside={(
        <span className={styles.entryScore}>
          <strong>{session.percentage}%</strong>
          <span>{session.correctAnswers} из {session.totalQuestions}</span>
        </span>
      )}
      className={styles.entry}
    >
      {localSession ? <QuizReview session={localSession} /> : <HistoryReview id={session.id} />}
    </DisclosureCard>
  );
}

export function HistoryPage() {
  const navigate = useNavigate();
  const localSessions = useQuizStore((state) => state.sessions);
  const hasActiveSession = useQuizStore((state) => state.activeSession !== null);
  const [request, setRequest] = useState<{ cursor: string | null }>({ cursor: null });
  const [loaded, setLoaded] = useState<{
    request?: typeof request;
    sessions: QuizSessionSummary[];
    cursor: string | null;
    failed?: boolean;
  }>({ sessions: [], cursor: null });

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (request.cursor) params.set("cursor", request.cursor);
    void getHistory<QuizHistoryPage>(params, controller.signal).then(
      ({ sessions, nextCursor }) => {
        if (!controller.signal.aborted) {
          setLoaded((previous) => ({
            request,
            sessions: request.cursor ? [...previous.sessions, ...sessions] : sessions,
            cursor: nextCursor,
          }));
        }
      },
      () => {
        if (!controller.signal.aborted) setLoaded((previous) => ({ ...previous, request, failed: true }));
      },
    );
    return () => controller.abort();
  }, [request]);

  const pending = loaded.request !== request;
  const sessions = [...new Map([...localSessions, ...loaded.sessions].map((session) => [session.id, session])).values()];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>История тренировок</h1>

      {sessions.length === 0 && !pending && !loaded.failed && (
        <section className={styles.empty} aria-labelledby="history-empty">
          <History size={26} aria-hidden="true" />
          <h2 id="history-empty">Пока нет завершённых тренировок</h2>
          <p>Здесь появятся результаты и разборы ответов.</p>
          <Button onClick={() => navigate(hasActiveSession ? "/quiz" : "/quiz/setup")}>
            <Play size={18} aria-hidden="true" />
            {hasActiveSession ? "Продолжить тренировку" : "Начать тренировку"}
          </Button>
        </section>
      )}
      {sessions.length > 0 && (
        <ul className={styles.list} role="list">
          {sessions.map((session) => (
            <li key={session.id} data-mode={session.mode}>
              <HistoryEntry session={session} localSession={localSessions.find(({ id }) => id === session.id)} />
            </li>
          ))}
        </ul>
      )}
      {pending && <p role="status">Загружаем историю…</p>}
      {!pending && loaded.failed && (
        <div className={styles.feedback}>
          <p role="status">Не удалось загрузить историю.</p>
          <Button variant="secondary" onClick={() => setRequest({ cursor: request.cursor })}>Повторить</Button>
        </div>
      )}
      {!pending && !loaded.failed && loaded.cursor && (
        <Button variant="secondary" onClick={() => setRequest({ cursor: loaded.cursor })}>
          Показать ещё
        </Button>
      )}
    </div>
  );
}
