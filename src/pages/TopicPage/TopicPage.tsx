import { useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";

import { DisclosureCard } from "../../components/DisclosureCard/DisclosureCard";
import { questions, topics } from "../../data/questions";
import { CodeBlock } from "../../features/quiz/components/CodeBlock";
import { getReferenceAnswer } from "../../features/quiz/utils/getReferenceAnswer";
import { useQuizStore } from "../../store/useQuizStore";
import reading from "../../styles/ReadingPanel.module.scss";
import type { MasteryCategory, Question, Topic } from "../../types";
import styles from "./TopicPage.module.scss";

type CategoryFilter = "all" | MasteryCategory;

const categoryNames = {
  easy: "Освоен",
  medium: "Обычный",
  deadly: "Сложный",
} satisfies Record<MasteryCategory, string>;

const filters = [
  { value: "all", label: "Все" },
  { value: "easy", label: "Освоенные" },
  { value: "medium", label: "Обычные" },
  { value: "deadly", label: "Сложные" },
] as const;

function normalizeSearch(text: string) {
  return text.toLowerCase().replaceAll("ё", "е");
}

function TopicQuestionAnswer({ question }: { question: Question }) {
  const referenceAnswer = getReferenceAnswer(question);

  return (
    <>
      {question.type === "code-output" && (
        <CodeBlock code={question.code} language={question.language} />
      )}
      {question.type === "code-task" && (
        <>
          {question.requirements.length > 0 && (
            <div>
              <h2 className={reading.label}>Требования</h2>
              <ul className={styles.requirements}>
                {question.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
              </ul>
            </div>
          )}
          {question.referenceCode && (
            <div className={reading.panel} data-tone="success">
              <h2 className={reading.label}>Пример решения</h2>
              <CodeBlock code={question.referenceCode} language={question.language} />
            </div>
          )}
        </>
      )}
      {referenceAnswer && (
        <div className={reading.panel} data-tone="success">
          <h2 className={reading.label}>
            {question.type === "long-answer" ? "Пример ответа" : "Правильный ответ"}
          </h2>
          <p className={reading.text}>{referenceAnswer}</p>
        </div>
      )}
      <div className={reading.panel}>
        <h2 className={reading.label}>Объяснение</h2>
        <p className={reading.text}>{question.explanation}</p>
      </div>
    </>
  );
}

function TopicQuestions({ topic }: { topic: Topic }) {
  const progress = useQuizStore((state) => state.progress);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const topicQuestions = questions
    .filter((question) => question.topicId === topic.id)
    .map((question) => ({ question, category: progress[question.id]?.category ?? "medium" }));
  const counts: Record<CategoryFilter, number> = {
    all: topicQuestions.length,
    easy: 0,
    medium: 0,
    deadly: 0,
  };
  for (const { category } of topicQuestions) counts[category]++;

  const search = normalizeSearch(query.trim());
  const words = search ? search.split(/\s+/) : [];
  const visibleQuestions = topicQuestions.filter(({ question, category }) => {
    if (filter !== "all" && category !== filter) return false;
    if (words.length === 0) return true;

    const searchable = normalizeSearch([
      question.prompt,
      question.type === "code-output" ? question.code : "",
      ...(question.type === "code-task" ? question.requirements : []),
    ].join(" "));
    return words.every((word) => searchable.includes(word));
  });

  const status = search
    ? visibleQuestions.length > 0
      ? `Найдено ${visibleQuestions.length} из ${counts[filter]}`
      : "По запросу ничего не найдено."
    : visibleQuestions.length === 0
      ? "В этой категории пока нет вопросов."
      : "";

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <Link to="/" className={styles.backLink}>
          <ArrowLeft size={18} aria-hidden="true" />
          На главную
        </Link>
        <h1>{topic.title}</h1>
        {topic.description && <p>{topic.description}</p>}
      </header>

      {topicQuestions.length > 0 ? (
        <>
          <div className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Найти вопрос"
              aria-label="Поиск по вопросам"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className={styles.filters} role="group" aria-label="Категории освоения">
            {filters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                data-mode={value === "all" ? undefined : value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label} <span className={styles.count}>{counts[value]}</span>
              </button>
            ))}
          </div>
          <p className={styles.searchStatus} role="status">{status}</p>
          {visibleQuestions.length > 0 && (
            <ul className={styles.list} role="list">
              {visibleQuestions.map(({ question, category }) => (
                <li key={question.id} className={styles.questionRow} data-mode={category}>
                  <DisclosureCard
                    title={question.prompt}
                    className={styles.questionCard}
                    meta={<span className={styles.category}>{categoryNames[category]}</span>}
                  >
                    <TopicQuestionAnswer question={question} />
                  </DisclosureCard>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className={styles.searchStatus}>В этой теме пока нет вопросов.</p>
      )}
    </div>
  );
}

export function TopicPage() {
  const { topicId } = useParams();
  const topic = topics.find(({ id }) => id === topicId);

  return topic ? <TopicQuestions key={topic.id} topic={topic} /> : <Navigate to="/" replace />;
}
