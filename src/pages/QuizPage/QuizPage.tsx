import { useEffect, useRef, useState } from "react";
import { Navigate, useBlocker, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Flag,
  LoaderCircle,
  Volume2,
  VolumeX,
} from "lucide-react";

import { QuestionRenderer } from "../../features/quiz/components/QuestionRenderer";
import { CodeBlock } from "../../features/quiz/components/CodeBlock";
import { useQuizSounds } from "../../features/quiz/useQuizSounds";
import { prepareVictorySound } from "../../features/quiz/victorySound";
import {
  quizEvaluationPath,
  readQuizReview,
} from "../../features/quiz/quizEvaluation";
import { Button } from "../../components/Button/Button";
import { ConfirmDialog } from "../../components/ConfirmDialog/ConfirmDialog";
import { ModeBadge } from "../../components/ModeBadge/ModeBadge";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";
import { useQuizStore } from "../../store/useQuizStore";
import type { Question } from "../../types";
import { QuizWind } from "./QuizWind";
import styles from "./QuizPage.module.scss";

const questionTypeLabels: Record<Question["type"], string> = {
  "single-choice": "Один правильный ответ",
  "code-output": "Результат выполнения кода",
  "short-answer": "Краткий ответ",
  "long-answer": "Развёрнутый ответ",
  "code-task": "Практическое задание",
};

const evaluationErrors: Record<string, string> = {
  gigachat_temporarily_unavailable: "GigaChat временно недоступен. Можно повторить автопроверку позже или проверить ответы самостоятельно.",
  gigachat_access_denied: "GigaChat отклонил авторизацию. Проверь ключ и права доступа к модели.",
  gigachat_balance_exhausted: "В пакете GigaChat закончились токены. Можно проверить ответы самостоятельно.",
  not_configured: "Проверка пока не настроена. Ответы сохранены для повторной проверки.",
  quota_exceeded: "Достигнут лимит запросов GigaChat. Повтори попытку позже или проверь ответы самостоятельно.",
  jdoodle_not_configured: "JDoodle пока не настроен. Решение доступно для повторной проверки.",
  jdoodle_access_denied: "JDoodle отклонил доступ. Проверь Client ID и Client Secret.",
  jdoodle_unavailable: "JDoodle не вернул результат. Попробуй ещё раз.",
};

type SelfCheck = NonNullable<ReturnType<typeof readQuizReview>> & {
  assessments: Map<string, boolean>;
  reason: "manual" | "jdoodle_quota";
};

export function QuizPage() {
  const navigate = useNavigate();
  const sounds = useQuizSounds();
  const [slide, setSlide] = useState<"forward" | "backward">();

  const activeSession = useQuizStore((state) => state.activeSession);
  const latestSessionId = useQuizStore((state) => state.sessions[0]?.id);
  const cancelQuiz = useQuizStore((state) => state.cancelQuiz);
  const goToQuestion = useQuizStore((state) => state.goToQuestion);
  const finishQuiz = useQuizStore((state) => state.finishQuiz);
  const checkAndSubmitAnswer = useQuizStore(
    (state) => state.checkAndSubmitAnswer,
  );

  const [sessionId] = useState(() => activeSession?.id);

  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [selfCheck, setSelfCheck] = useState<SelfCheck | null>(null);
  const checkRequest = useRef<AbortController | null>(null);

  useEffect(() => () => {
    checkRequest.current?.abort();
    checkRequest.current = null;
  }, []);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      checkRequest.current === null &&
      selfCheck === null &&
      useQuizStore.getState().activeSession !== null &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  const currentIndex = activeSession?.currentQuestionIndex;

  // Новый вопрос: начинаем с верха страницы
  useEffect(() => {
    if (currentIndex !== undefined) window.scrollTo({ top: 0 });
  }, [currentIndex]);

  const handleExit = () => navigate("/quiz/setup");

  const handleStay = () => {
    if (blocker.state === "blocked") blocker.reset();
  };

  const handleLeave = () => {
    if (blocker.state === "blocked") {
      blocker.proceed();
      cancelQuiz();
    }
  };

  if (!activeSession) {
    if (blocker.state !== "unblocked") return null;

    const completed = sessionId !== undefined && sessionId === latestSessionId;
    return completed
      ? <Navigate to="/result" replace state={{ completedQuizId: sessionId, soundEnabled: sounds.enabled }} />
      : <Navigate to="/quiz/setup" replace />;
  }

  const { questions, currentQuestionIndex, mode, answers } = activeSession;
  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return <Navigate to="/quiz/setup" replace />;
  }

  const currentAnswer = answers.find(
    (item) => item.questionId === currentQuestion.id,
  );

  const currentNumber = currentQuestionIndex + 1;
  const totalQuestions = questions.length;
  const progress = (currentNumber / totalQuestions) * 100;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const pendingAnswers = answers.filter((answer) => answer.isCorrect === null);

  function startSelfCheck() {
    if (checkRequest.current || pendingAnswers.length === 0) return;

    setSelfCheck({
      evaluations: new Map(),
      assessments: new Map(),
      selfCheckQuestionIds: pendingAnswers.map(({ questionId }) => questionId),
      reason: "manual",
    });
    window.scrollTo({ top: 0 });
  }

  async function handleFinish() {
    if (!activeSession || checkRequest.current) return;
    if (sounds.enabled) prepareVictorySound();

    if (pendingAnswers.length === 0) {
      finishQuiz();
      return;
    }

    const controller = new AbortController();
    checkRequest.current = controller;
    setChecking(true);
    setCheckError("");
    window.scrollTo({ top: 0 });
    let errorMessage = "Проверка не удалась. Попробуй ещё раз.";

    try {
      const response = await fetch(quizEvaluationPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSession.id,
          answers: pendingAnswers.map(({ questionId, value }) => ({ questionId, answer: value })),
        }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(65_000)]),
      });
      if (!response.ok) {
        const { error } = await response.json();
        if (typeof error === "string" && Object.hasOwn(evaluationErrors, error)) {
          errorMessage = evaluationErrors[error];
        }
        throw new Error();
      }

      const review = readQuizReview(
        await response.json(),
        pendingAnswers.map(({ questionId }) => questionId),
        new Set(questions.filter((question) => question.type === "code-task").map(({ id }) => id)),
      );
      if (!review) throw new Error();
      const state = useQuizStore.getState();
      if (
        !controller.signal.aborted &&
        state.activeSession?.id === activeSession.id
      ) {
        if (review.selfCheckQuestionIds.length > 0) {
          setSelfCheck({ ...review, assessments: new Map(), reason: "jdoodle_quota" });
        } else {
          state.finishQuiz(review.evaluations);
        }
      }
    } catch {
      if (!controller.signal.aborted) {
        setCheckError(errorMessage);
      }
    } finally {
      if (checkRequest.current === controller) {
        checkRequest.current = null;
        setChecking(false);
      }
    }
  }

  function cueSlide(direction: "forward" | "backward") {
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      setSlide(direction);
    }
    sounds.play("swipe");
  }

  function showVerdict(correct: boolean) {
    sounds.play(correct ? "correct" : "incorrect");
    if (correct || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The app shell also stays mounted across the last self-assessment.
    document.getElementById("root")?.animate(
      [0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 300, easing: "ease-out" },
    );
  }

  function handleAnswer(value: string) {
    const result = checkAndSubmitAnswer(value);
    if (result.isCorrect !== null) showVerdict(result.isCorrect);
    if (result.status === "pending" && !isLastQuestion) cueSlide("forward");
  }

  const handlePrevious = () => {
    setCheckError("");
    goToQuestion(currentQuestionIndex - 1);
    cueSlide("backward");
  };

  const handleNext = () => {
    if (isLastQuestion) {
      void handleFinish();
    } else {
      goToQuestion(currentQuestionIndex + 1);
      cueSlide("forward");
    }
  };

  if (checking) {
    return (
      <section className={styles.waiting} role="status">
        <LoaderCircle size={32} className={styles.spinner} aria-hidden="true" />
        <h1>Выполняется проверка</h1>
        <p>После проверки откроется результат тренировки.</p>
      </section>
    );
  }

  if (selfCheck) {
    const nextId = selfCheck.selfCheckQuestionIds.find((id) => !selfCheck.assessments.has(id));
    const question = questions.find(({ id }) => id === nextId);
    const submitted = answers.find(({ questionId }) => questionId === nextId);

    if ((question?.type === "code-task" || question?.type === "long-answer") && submitted) {
      const isQuotaFallback = selfCheck.reason === "jdoodle_quota";
      const assess = (isCorrect: boolean) => {
        showVerdict(isCorrect);
        const assessments = new Map(selfCheck.assessments);
        assessments.set(question.id, isCorrect);
        if (assessments.size === selfCheck.selfCheckQuestionIds.length) {
          if (sounds.enabled) prepareVictorySound();
          finishQuiz(selfCheck.evaluations, assessments);
        } else {
          setSelfCheck({ ...selfCheck, assessments });
          window.scrollTo({ top: 0 });
        }
      };

      return (
        <section className={styles.page} aria-labelledby="self-check-heading">
          <header className={styles.selfCheckHeader}>
            <h1 className={styles.prompt} id="self-check-heading">
              {isQuotaFallback ? "Самопроверка решения" : "Самостоятельная проверка"}
            </h1>
            <p className={styles.pending}>
              {isQuotaFallback
                ? "Дневной лимит JDoodle исчерпан. Сравни решение с примером и оцени его."
                : "Сравни свой ответ с примером и оцени его."}
            </p>
          </header>
          <section className={styles.question} aria-labelledby="self-check-question">
            {selfCheck.selfCheckQuestionIds.length > 1 && (
              <span className={styles.questionType}>
                Ответ {selfCheck.assessments.size + 1} из {selfCheck.selfCheckQuestionIds.length}
              </span>
            )}
            <h2 className={styles.prompt} id="self-check-question">{question.prompt}</h2>
          </section>
          <section className={styles.reviewAnswer}>
            <h3>{question.type === "code-task" ? "Твоё решение" : "Твой ответ"}</h3>
            {question.type === "code-task"
              ? <CodeBlock code={submitted.value} language={question.language} />
              : <p>{submitted.value}</p>}
          </section>
          <section className={styles.reviewAnswer}>
            <h3>{question.type === "code-task" ? "Пример решения" : "Пример ответа"}</h3>
            {question.type === "code-task"
              ? question.referenceCode && <CodeBlock code={question.referenceCode} language={question.language} />
              : <p>{question.referenceAnswer}</p>}
            <p className={styles.explanation}>{question.explanation}</p>
          </section>
          <div className={styles.selfCheckActions}>
            <Button variant="secondary" onClick={() => assess(false)}>Есть ошибки</Button>
            <Button onClick={() => assess(true)}>
              {question.type === "code-task" ? "Решено верно" : "Ответ верный"}
            </Button>
          </div>
          {!isQuotaFallback && (
            <Button variant="ghost" onClick={() => setSelfCheck(null)}>К вариантам проверки</Button>
          )}
        </section>
      );
    }
  }

  return (
    <div className={styles.page}>
      {slide && <QuizWind key={currentQuestion.id} direction={slide} onEnd={() => setSlide(undefined)} />}
      <header className={styles.header}>
        <Button variant="ghost" className={styles.exitButton} onClick={handleExit}>
          <ArrowLeft size={18} aria-hidden="true" />
          Выйти
        </Button>

        <div className={styles.headerActions}>
          <ModeBadge mode={mode} />
          <Button
            variant="ghost"
            className={styles.soundToggle}
            aria-label="Звук в тесте"
            aria-pressed={sounds.enabled}
            title={sounds.enabled ? "Выключить звук" : "Включить звук"}
            onClick={sounds.toggle}
          >
            {sounds.enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </Button>
        </div>
      </header>

      <section className={styles.progress}>
        <div className={styles.progressInfo}>
          <span>
            Вопрос {currentNumber} из {totalQuestions}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>

        <ProgressBar value={progress} label="Прогресс теста" />
      </section>

      <div className={styles.questionViewport}>
        <div key={currentQuestion.id} className={styles.questionBody} data-slide={slide}>
          <section className={styles.question}>
            <span className={styles.questionType}>
              {currentQuestion.type === "code-output" && currentQuestion.language === "ts"
                ? "Типы TypeScript"
                : questionTypeLabels[currentQuestion.type]}
            </span>

            <h1 className={styles.prompt}>{currentQuestion.prompt}</h1>
          </section>

          <QuestionRenderer
            question={currentQuestion}
            answer={currentAnswer}
            onAnswer={handleAnswer}
          />

          {currentAnswer?.isCorrect === null && (
            <p className={styles.pending}>Ответ отправлен.</p>
          )}

          {typeof currentAnswer?.isCorrect === "boolean" && (
            <section
              className={styles.feedback}
              data-result={currentAnswer.isCorrect ? "correct" : "incorrect"}
              aria-live="polite"
            >
              <h2 className={styles.feedbackTitle}>
                {currentAnswer.isCorrect ? (
                  <CircleCheck size={20} aria-hidden="true" />
                ) : (
                  <CircleX size={20} aria-hidden="true" />
                )}
                {currentAnswer.isCorrect ? "Верно" : "Неверно"}
              </h2>
              <p className={styles.explanation}>{currentQuestion.explanation}</p>
            </section>
          )}
        </div>
      </div>

      <footer className={styles.footer}>
        {checkError && <p className={styles.error} role="alert">{checkError}</p>}
        <Button
          variant="secondary"
          disabled={currentQuestionIndex === 0}
          onClick={handlePrevious}
        >
          <ChevronLeft size={18} aria-hidden="true" />
          Назад
        </Button>

        <Button className={styles.nextButton} disabled={!currentAnswer} onClick={handleNext}>
          {isLastQuestion
            ? (checkError ? "Повторить проверку" : pendingAnswers.length ? "Автопроверка" : "Завершить")
            : "Далее"}
          {isLastQuestion ? (
            <Flag size={18} aria-hidden="true" />
          ) : (
            <ChevronRight size={18} aria-hidden="true" />
          )}
        </Button>
        {isLastQuestion && currentAnswer && pendingAnswers.length > 0 && (
          <Button variant="secondary" className={styles.manualCheck} onClick={startSelfCheck}>
            <BookOpen size={18} aria-hidden="true" />
            Проверить самостоятельно
          </Button>
        )}
      </footer>

      <ConfirmDialog
        open={blocker.state === "blocked"}
        title="Выйти из теста?"
        description="Тест не попадёт в историю. Учитываются только уже проверенные ответы."
        confirmLabel="Выйти"
        cancelLabel="Остаться"
        onConfirm={handleLeave}
        onCancel={handleStay}
      />
    </div>
  );
}
