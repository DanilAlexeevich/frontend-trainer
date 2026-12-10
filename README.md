# Frontend Trainer

Для запуска нужен Node.js 24 с поддержкой `node:sqlite`.

- `npm run dev` запускает Vite и локальный API. Данные разработки хранятся в `.trainer/dev.sqlite`.
- `npm run build` собирает приложение. `npm run preview` открывает сборку с локальным API для проверки.
- Для запуска с iPhone настройте `TRAINER_PASSWORD` в окружении и выполните `npm start`. Логин — `trainer`. По умолчанию сервер слушает `127.0.0.1:3000`. Для доступа с телефона опубликуйте его через HTTPS-прокси.

Для рабочего сервера укажите `TRAINER_DB` с путём к SQLite-файлу на постоянном диске. По умолчанию используется `.trainer/quiz.sqlite`. Резервируйте базу, чтобы сохранить прогресс при потере диска. Режимы Vite предназначены для локальной разработки без авторизации.

### Установка на iPhone

1. Откройте HTTPS-адрес тренажёра в Safari и войдите.
2. Нажмите «Поделиться», выберите «На экран “Домой”» и включите «Открыть как веб-приложение», если Safari показывает этот переключатель.
3. Нажмите «Добавить». Значок Trainer открывает тренажёр в отдельном окне. Если при первом запуске iPhone запросит вход, используйте те же данные.

Для тренировки, загрузки прогресса и проверки ответов требуется подключение к серверу.

### Публикация на Vercel и Turso

Проект Vercel использует Vite, Node.js 24 и функции в `api/`. В настройках окружения публикуемого проекта задайте:

| Переменная | Значение |
| --- | --- |
| `TRAINER_PASSWORD` | Пароль входа в тренажёр. Логин — `trainer`. |
| `TURSO_DATABASE_URL` | URL базы libSQL в Turso. |
| `TURSO_AUTH_TOKEN` | Токен записи для этой базы. |
| `GIGACHAT_AUTH_KEY` | Значение Authorization Key из кабинета GigaChat для проверки развёрнутых ответов. |
| `JDOODLE_CLIENT_ID`, `JDOODLE_CLIENT_SECRET` | Учётные данные JDoodle для автотестов. |

Чтобы перенести локальный прогресс, создайте новую базу Turso из резервной копии действующей SQLite через [`turso db create --from-file`](https://docs.turso.tech/cli/db/create#examples). В режиме разработки используется `.trainer/dev.sqlite`, при `npm start` — `.trainer/quiz.sqlite`, если путь не задан через `TRAINER_DB`. При первом запросе история из старого формата автоматически переносится в отдельные записи. Для начала с пустого прогресса достаточно новой базы libSQL.

Перед установкой на iPhone проверьте открытие HTTPS-адреса, сохранение пройденного теста после перезагрузки и один сеанс проверки в GigaChat и JDoodle.

### Проверка развёрнутых ответов

Скопируйте значение поля Authorization Key в серверную переменную `GIGACHAT_AUTH_KEY`. Для `npm run dev` и `npm run preview` подойдёт файл `.env.local`. На Vercel добавьте ключ в Environment Variables для Production и опубликуйте новую версию. Сервер самостоятельно получает и обновляет токен доступа. По умолчанию используются модель `GigaChat-2` и доступ для физлиц `GIGACHAT_API_PERS`. Их можно поменять через `GIGACHAT_MODEL` и `GIGACHAT_SCOPE`. [Авторизация в GigaChat](https://developers.sber.ru/docs/ru/gigachat/api/reference/rest/gigachat-api)

По кнопке «Автопроверка» сервер отправляет развёрнутые ответы в GigaChat одним запросом. Каждая оценка, комментарий и рекомендации привязаны к ID вопроса. Для статистики оценка от 7 из 10 считается верным ответом.

### Автотесты JavaScript через JDoodle

Создайте Client ID и Client Secret в [JDoodle Compiler API](https://www.jdoodle.com/compiler-api). Для локального запуска добавьте их в `.env.local` и перезапустите Vite. Для `npm start` задайте эти же переменные в окружении процесса.

```dotenv
JDOODLE_CLIENT_ID=ваш_client_id
JDOODLE_CLIENT_SECRET=ваш_client_secret
```

Новая тренировка включает одну задачу на код в конце. Все автотесты задачи выполняются за один запуск JDoodle. Результат содержит список тестов, время CPU и память. Когда дневной лимит JDoodle исчерпан, можно сравнить своё решение с примером и оценить его вручную. В истории такой результат помечается как самопроверка.

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
