import type { Question, Topic } from "../types/index.ts";
import { browserQuestions } from "./questions/browser.ts";
import { httpQuestions } from "./questions/http.ts";
import { javascriptQuestions } from "./questions/javascript.ts";
import { reactQuestions } from "./questions/react.ts";
import { typescriptQuestions } from "./questions/typescript.ts";

// Темы приложения
export const topics: Topic[] = [
  {
    id: "javascript",
    title: "JavaScript и TypeScript",
    description: "Основы JavaScript, асинхронность и типизация в TypeScript",
  },
  {
    id: "browser",
    title: "Браузер и Web",
    description: "DOM, CSSOM, сеть и работа браузера",
  },
  {
    id: "http",
    title: "HTTP и API",
    description: "Протокол HTTP, REST API и взаимодействие с сервером",
  },
  {
    id: "react",
    title: "React",
    description: "Компоненты, хуки и управление состоянием",
  },
];

// Банк вопросов
export const questions: Question[] = [
  {
    id: "js-001",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Что такое замыкание (Closure) в JavaScript?",
    options: [
      { id: "a", text: "Функция вместе с её лексическим окружением" },
      { id: "b", text: "Способ создания копии объекта" },
      { id: "c", text: "Механизм обработки ошибок" },
      { id: "d", text: "Способ остановки выполнения функции" },
    ],
    correctOptionId: "a",
    explanation:
      "Замыкание — это функция вместе с доступом к переменным из её внешнего лексического окружения, даже после завершения внешней функции.",
  },
  {
    id: "js-002",
    topicId: "javascript",
    type: "code-output",
    prompt: "В каком порядке браузер выведет числа из этого скрипта?",
    code: `console.log("1");

setTimeout(() => console.log("2"), 0);

Promise.resolve().then(() => console.log("3"));

console.log("4");`,
    options: [
      { id: "a", text: "1, 2, 3, 4" },
      { id: "b", text: "1, 4, 3, 2" },
      { id: "c", text: "1, 3, 4, 2" },
      { id: "d", text: "1, 4, 2, 3" },
    ],
    correctOptionId: "b",
    explanation:
      "Сначала выполняется синхронный код: 1 и 4. Затем выполняется микрозадача Promise с выводом 3. После неё выполняется задача setTimeout с выводом 2.",
  },
  {
    id: "js-003",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Чем отличается let от const?",
    options: [
      {
        id: "a",
        text: "let имеет функциональную область видимости, const — блочную",
      },
      { id: "b", text: "Переменную let можно переназначить, const — нельзя" },
      { id: "c", text: "const нельзя использовать внутри функций" },
      { id: "d", text: "Между ними нет никаких различий" },
    ],
    correctOptionId: "b",
    explanation:
      "Оба объявления имеют блочную область видимости. let допускает переназначение, const запрещает повторное присваивание. При этом содержимое объекта или массива, объявленного через const, менять можно.",
  },
  {
    id: "browser-094",
    topicId: "browser",
    type: "long-answer",
    prompt: "Какие задачи на веб-странице решают HTML, CSS и JavaScript?",
    referenceAnswer: "HTML задаёт структуру и смысл содержимого, CSS — внешний вид и раскладку, JavaScript — поведение и работу с данными.",
    explanation: "Например, HTML задаёт кнопку, CSS оформляет её, а обработчик на JavaScript может добавить товар в корзину после нажатия.",
  },
  {
    id: "browser-001",
    topicId: "browser",
    type: "single-choice",
    prompt: "Что такое DOM?",
    options: [
      { id: "a", text: "Язык описания внешнего вида страницы" },
      { id: "b", text: "Объектное представление HTML-документа в виде дерева" },
      { id: "c", text: "Протокол передачи данных между сервером и браузером" },
      { id: "d", text: "Механизм хранения файлов браузера" },
    ],
    correctOptionId: "b",
    explanation:
      "DOM (Document Object Model) — программное представление HTML-документа в виде дерева объектов, с которым JavaScript может взаимодействовать.",
  },
  {
    id: "browser-002",
    topicId: "browser",
    type: "single-choice",
    prompt: "Чем отличается Reflow от Repaint?",
    options: [
      {
        id: "a",
        text: "Reflow пересчитывает геометрию элементов, Repaint обновляет их визуальное отображение",
      },
      {
        id: "b",
        text: "Reflow обновляет цвета, Repaint пересчитывает размеры",
      },
      { id: "c", text: "Это два названия одного процесса" },
      { id: "d", text: "Reflow выполняется только при загрузке страницы" },
    ],
    correctOptionId: "a",
    explanation:
      "Reflow (layout) пересчитывает расположение и размеры элементов. Repaint обновляет пиксели при изменении внешнего вида, не требующем нового layout.",
  },
  {
    id: "http-080",
    topicId: "http",
    type: "long-answer",
    prompt: "Что такое HTTP? Кто отправляет запрос и кто возвращает ответ?",
    referenceAnswer: "HTTP — протокол обмена сообщениями между клиентом и сервером. Клиент отправляет запрос к ресурсу, а сервер возвращает ответ с кодом статуса, заголовками и, если нужно, телом.",
    explanation: "При открытии страницы браузер может запросить HTML-документ. После этого он отдельными запросами загрузит стили, изображения и данные.",
  },
  {
    id: "http-001",
    topicId: "http",
    type: "single-choice",
    prompt: "API требует входа. Что означают ответы 401 и 403?",
    options: [
      { id: "a", text: "401 — сервер недоступен, 403 — запрос не найден" },
      {
        id: "b",
        text: "401 — нет действительных данных для входа, 403 — сервер отказывает в доступе",
      },
      { id: "c", text: "401 — ошибка сервера, 403 — ошибка клиента" },
      { id: "d", text: "Оба статуса означают отсутствие ресурса" },
    ],
    correctOptionId: "b",
    explanation:
      "401 сообщает об отсутствии действительных данных аутентификации. При 403 сервер понял запрос, но отказывается его выполнять. Например, пользователь вошёл в систему, но у него нет доступа к ресурсу.",
  },
  {
    id: "http-002",
    topicId: "http",
    type: "single-choice",
    prompt: "Какой из перечисленных HTTP-методов считается идемпотентным, то есть допускает повтор одного и того же запроса с тем же ожидаемым эффектом на сервере?",
    options: [
      { id: "a", text: "POST" },
      { id: "b", text: "PATCH всегда" },
      { id: "c", text: "PUT" },
      { id: "d", text: "Ни один из перечисленных" },
    ],
    correctOptionId: "c",
    explanation:
      "PUT идемпотентен: повторение одинакового запроса должно приводить к тому же итоговому состоянию ресурса. POST по умолчанию не идемпотентен, а PATCH не гарантирует идемпотентность.",
  },
  {
    id: "react-111",
    topicId: "react",
    type: "long-answer",
    prompt: "Что такое React и зачем его используют?",
    referenceAnswer: "React — библиотека JavaScript для создания пользовательских интерфейсов. Интерфейс собирают из компонентов, которые описывают, что показать при текущих данных. При изменении данных React обновляет отображение.",
    explanation: "Например, корзину можно собрать из списка товаров, счётчика и итоговой суммы. После изменения количества товара компоненты получат актуальные данные, а React обновит нужные элементы страницы.",
  },
  {
    id: "react-001",
    topicId: "react",
    type: "single-choice",
    prompt: "Для чего предназначен useRef в React?",
    options: [
      {
        id: "a",
        text: "Для хранения значения, изменение которого не вызывает повторный рендер",
      },
      {
        id: "b",
        text: "Для автоматического обновления компонента при каждом изменении",
      },
      { id: "c", text: "Для выполнения HTTP-запросов" },
      { id: "d", text: "Для создания глобального хранилища состояния" },
    ],
    correctOptionId: "a",
    explanation:
      "useRef возвращает стабильный объект с полем current. Его можно менять без запуска повторного рендера компонента. Также ref часто используют для доступа к DOM-элементам.",
  },
  {
    id: "react-002",
    topicId: "react",
    type: "single-choice",
    prompt: "Как часто React выполняет useEffect в браузере, если вызвать хук без массива зависимостей?",
    options: [
      { id: "a", text: "Только один раз после монтирования" },
      { id: "b", text: "После каждого коммита, в котором компонент отрендерился" },
      { id: "c", text: "Только перед удалением компонента" },
      { id: "d", text: "Только при изменении props" },
    ],
    correctOptionId: "b",
    explanation:
      "React запускает эффект после применения результата рендера. Если эффект вернул cleanup, React вызывает его перед следующим запуском эффекта и при размонтировании.",
  },
  {
    id: "js-004",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Что выполнится раньше в браузере — обработчик then уже выполненного промиса или setTimeout с нулевой задержкой, если оба запланированы в одном скрипте? Почему?",
    referenceAnswer:
      "Сначала выполняется текущий синхронный код. Обработчик .then у уже выполненного промиса добавляется в очередь микрозадач. Колбэк setTimeout сможет выполниться в одной из следующих задач после истечения таймера. Прежде чем перейти к следующей задаче, цикл событий выполняет накопившиеся микрозадачи, поэтому .then срабатывает первым.",
    explanation:
      "Если промис ещё не выполнен, его обработчик попадёт в очередь только после выполнения промиса. В таком случае таймер может сработать первым.",
  },
  {
    id: "react-003",
    topicId: "react",
    type: "long-answer",
    prompt: "Зачем эффекту в React функция очистки? Объясни на примере чата, когда нужно отписаться от сообщений при смене комнаты и при уходе со страницы.",
    referenceAnswer:
      "Эффект подписывается на сообщения комнаты и возвращает функцию отписки. Идентификатор комнаты (roomId) входит в массив зависимостей. При смене комнаты React сначала отменяет старую подписку, затем запускает эффект для новой комнаты. При размонтировании компонента React отменяет последнюю подписку, вызвав её функцию очистки.",
    explanation:
      "Каждая функция очистки помнит свою подписку. Поэтому при переключении комнаты она отключает именно старое соединение.",
  },
  {
    id: "js-005",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй myPromiseAll для массива промисов и обычных значений.",
    requirements: [
      "Верни промис с массивом результатов в исходном порядке.",
      "Отклони его с первой полученной ошибкой, если один из промисов отклонится.",
      "Для пустого массива верни промис с пустым массивом.",
      "Реализуй логику без встроенного Promise.all.",
    ],
    starterCode: `function myPromiseAll(values) {
  // Напиши решение
}`,
    referenceCode: `function myPromiseAll(values) {
  return new Promise((resolve, reject) => {
    const items = Array.from(values);
    const results = new Array(items.length);
    let remaining = items.length;

    if (remaining === 0) {
      resolve(results);
      return;
    }

    items.forEach((value, index) => {
      Promise.resolve(value).then((result) => {
        results[index] = result;
        remaining -= 1;
        if (remaining === 0) resolve(results);
      }, reject);
    });
  });
}`,
    explanation:
      "Сохраняй результат по исходному индексу: промисы могут завершаться в другом порядке. Promise.resolve одинаково обрабатывает промисы и обычные значения.",
  },
  {
    id: "js-006",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй debounce(fn, delay), который вызывает fn после паузы между вызовами.",
    requirements: [
      "При каждом вызове обёртки отмени предыдущий таймер и запусти новый.",
      "Передай в fn аргументы последнего вызова и сохрани его this.",
      "Используй стандартные таймеры JavaScript.",
    ],
    starterCode: `function debounce(fn, delay) {
  // Напиши решение
}`,
    referenceCode: `function debounce(fn, delay) {
  let timer;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}`,
    explanation:
      "Таймер хранится в замыкании. Обычная функция-обёртка получает this при вызове, а стрелочная функция внутри таймера сохраняет его.",
  },
  ...javascriptQuestions,
  ...typescriptQuestions,
  ...browserQuestions,
  ...httpQuestions,
  ...reactQuestions,
];
