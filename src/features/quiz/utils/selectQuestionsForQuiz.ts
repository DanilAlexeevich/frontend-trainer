import type {
  Question,
  QuestionProgress,
  QuizLength,
  QuizMode,
} from "../../../types";
import { shuffle } from "./shuffle";

type SelectQuestionsParams = {
  questions: Question[];
  progress: Record<string, QuestionProgress>;
  mode: QuizMode;
  length: QuizLength;
};

type SelectQuestionsResult = {
  questions: Question[];
  requestedLength: number;
  availableLength: number;
  hasEnoughQuestions: boolean;
};

export function selectQuestionsForQuiz({
  questions,
  progress,
  mode,
  length,
}: SelectQuestionsParams): SelectQuestionsResult {
  // Убираем возможные дубликаты по ID
  const uniqueQuestions = Array.from(
    new Map(questions.map((question) => [question.id, question])).values(),
  );

  // Оставляем вопросы только нужной категории
  const filteredQuestions = uniqueQuestions.filter((question) => {
    const questionProgress = progress[question.id];

    // Если прогресса пока нет, считаем вопрос новым (medium)
    const category = questionProgress?.category ?? "medium";

    return category === mode;
  });

  let selectedPool: Question[];

  if (mode === "medium") {
    // Новые вопросы имеют приоритет
    const unanswered = filteredQuestions.filter(
      (question) => (progress[question.id]?.totalAttempts ?? 0) === 0,
    );

    const answered = filteredQuestions.filter(
      (question) => (progress[question.id]?.totalAttempts ?? 0) > 0,
    );

    selectedPool = [...shuffle(unanswered), ...shuffle(answered)];
  } else {
    // Easy и deadly выбираются случайным образом
    selectedPool = shuffle(filteredQuestions);
  }

  const regularQuestions = selectedPool.filter((question) => question.type !== "code-task");
  const codeTask = selectedPool.find((question) => question.type === "code-task")
    ?? (selectedPool.length > 0
      ? shuffle(uniqueQuestions.filter((question) => question.type === "code-task"))[0]
      : undefined);
  const availableLength = regularQuestions.length + (codeTask ? 1 : 0);
  const selectedQuestions: Question[] = regularQuestions.slice(0, length - (codeTask ? 1 : 0));
  if (codeTask) selectedQuestions.push(codeTask);

  return {
    questions: selectedQuestions,
    requestedLength: length,
    availableLength,
    hasEnoughQuestions: availableLength >= length,
  };
}
