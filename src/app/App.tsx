import { useEffect, useRef, useState } from "react";
import { Button } from "../components/Button/Button";
import { connectQuizPersistence, type SaveStatus } from "../store/quizPersistence";
import { AppRouter } from "./router";
import styles from "./App.module.scss";

const messages: Record<Exclude<SaveStatus, "ready">, string> = {
  loading: "Загружаем прогресс…",
  "load-error": "Не удалось загрузить прогресс.",
  "save-error": "Изменения пока не сохранены на сервере.",
  conflict: "Прогресс изменился в другой вкладке или на другом устройстве. Эти изменения пока не сохранены.",
};

function App() {
  const [status, setStatus] = useState<SaveStatus>("loading");
  const persistence = useRef<ReturnType<typeof connectQuizPersistence> | null>(null);

  useEffect(() => {
    const connection = connectQuizPersistence(setStatus);
    persistence.current = connection;
    return () => {
      connection.disconnect();
      persistence.current = null;
    };
  }, []);

  const loaded = status !== "loading" && status !== "load-error";
  const canRetry = status === "load-error" || status === "save-error";

  return (
    <>
      <div
        className={styles.status}
        data-overlay={loaded}
        hidden={status === "ready"}
      >
        <span role="status">{status === "ready" ? "" : messages[status]}</span>
        {canRetry && (
          <Button variant="secondary" onClick={() => persistence.current?.retry()}>
            Повторить
          </Button>
        )}
      </div>
      {loaded && <AppRouter />}
    </>
  );
}

export default App;
