import type { Question } from "../../types/index.ts";

export const typescriptQuestions: Question[] = [
  {
    id: "ts-001",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем unknown отличается от any? Как безопасно вызвать строковый метод у значения типа unknown?",
    referenceAnswer: 'С unknown компилятор требует проверить значение перед использованием. Например, внутри if (typeof value === "string") значение имеет тип string и можно вызвать value.trim(). any разрешает такой вызов без проверки.',
    explanation: "Приведение через as string само по себе не проверяет и не преобразует данные. Если значение пришло извне, нужна проверка во время выполнения.",
  },
  {
    id: "ts-002",
    topicId: "javascript",
    type: "code-output",
    language: "ts",
    prompt: "Как проверка typeof влияет на тип value в ветке, где вызывается toFixed?",
    code: `function format(value: string | number) {
  if (typeof value === "number") {
    return value.toFixed(2);
  }

  return value.trim();
}`,
    options: [
      { id: "a", text: "string | number" },
      { id: "b", text: "string" },
      { id: "c", text: "number" },
      { id: "d", text: "unknown" },
    ],
    correctOptionId: "c",
    explanation: "Проверка typeof сужает тип value до number в ветке if. После выхода из этой ветки через return остаётся только случай string.",
  },
  {
    id: "ts-003",
    topicId: "javascript",
    type: "code-output",
    language: "ts",
    prompt: "Какой тип TypeScript выведет для result при включённом strictNullChecks?",
    code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}

const result = first([1, 2, 3]);`,
    options: [
      { id: "a", text: "number | undefined" },
      { id: "b", text: "number" },
      { id: "c", text: "number[]" },
      { id: "d", text: "1 | 2 | 3" },
    ],
    correctOptionId: "a",
    explanation: "Из аргумента number[] компилятор выводит T = number. Объявленный возвращаемый тип T | undefined остаётся объединением даже при вызове с непустым массивом.",
  },
  {
    id: "ts-004",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Каким будет тип свойства при чтении, если в TypeScript оно объявлено как nickname?: string и включён strictNullChecks?",
    options: [
      { id: "a", text: "string | null" },
      { id: "b", text: "string" },
      { id: "c", text: "unknown" },
      { id: "d", text: "string | undefined" },
    ],
    correctOptionId: "d",
    explanation: "Вопросительный знак разрешает не передавать поле. Чтение отсутствующего поля возвращает undefined. Чтобы вызвать метод строки, сначала проверь значение или подставь значение по умолчанию.",
  },
  {
    id: "ts-005",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как в TypeScript описать загрузку, успешный ответ и ошибку запроса так, чтобы поле data можно было читать только после проверки успешного состояния?",
    referenceAnswer: 'Создать объединение объектов с общим полем status. В варианте { status: "success" } добавить поле data, в варианте { status: "error" } — поле error, а в loading оставить только status. При проверке state.status === "success" TypeScript сузит объединение до объекта с data.',
    explanation: "Литеральный status связывает каждое состояние с его полями. Если сделать data и error просто необязательными свойствами одного объекта, проверка status сама по себе не докажет, что data существует.",
  },
  {
    id: "ts-006",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Какой встроенный тип TypeScript позволяет выбрать из User только поле id, сохранив его тип?",
    options: [
      { id: "a", text: 'Omit<User, "id">' },
      { id: "b", text: 'Pick<User, "id">' },
      { id: "c", text: "Partial<User>" },
      { id: "d", text: 'User["id"]' },
    ],
    correctOptionId: "b",
    explanation: 'Pick берёт указанные свойства и возвращает объектный тип. User["id"] возвращает только тип значения поля. При этом Pick не удаляет свойства из объектов во время выполнения.',
  },
  {
    id: "ts-007",
    topicId: "javascript",
    type: "code-output",
    language: "ts",
    prompt: "Что запрещает readonly у свойства объекта — переназначить само свойство или изменить вложенное поле? Выбери строку, на которой компилятор выдаст ошибку.",
    code: `type Config = {
  readonly theme: { dark: boolean };
};

const config: Config = { theme: { dark: false } };
config.theme.dark = true;       // 1
config.theme = { dark: true }; // 2`,
    options: [
      { id: "a", text: "Только на строке 1" },
      { id: "b", text: "Только на строке 2" },
      { id: "c", text: "На обеих строках" },
      { id: "d", text: "Ошибок не будет" },
    ],
    correctOptionId: "b",
    explanation: "readonly запрещает записывать новое значение в config.theme. Вложенное свойство dark не помечено readonly и по-прежнему доступно для записи.",
  },
  {
    id: "ts-008",
    topicId: "javascript",
    type: "code-output",
    language: "ts",
    prompt: "Какие значения допускает тип Tab?",
    code: `const tabs = ["list", "details"] as const;
type Tab = typeof tabs[number];`,
    options: [
      { id: "a", text: "Любую строку" },
      { id: "b", text: "Только числа 0 и 1" },
      { id: "c", text: 'Только строки "list" и "details"' },
      { id: "d", text: 'Только весь кортеж ["list", "details"]' },
    ],
    correctOptionId: "c",
    explanation: "Благодаря as const элементы кортежа сохраняют свои литеральные типы. Индексация типом number объединяет возможные типы элементов.",
  },
  {
    id: "ts-009",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как типизировать функцию getValue(obj, key), чтобы TypeScript принимал только ключи переданного объекта и выводил точный тип выбранного свойства?",
    referenceAnswer: "Задать T как тип объекта и K extends keyof T как тип ключа. Сигнатура getValue<T, K extends keyof T>(obj: T, key: K): T[K] ограничивает ключ и сохраняет точный тип значения.",
    explanation: 'Например, для объекта с числовым id и строковым name результат getValue(obj, "name") имеет тип string. Сигнатура с возвращаемым типом T[keyof T] дала бы объединение типов всех свойств.',
  },
  {
    id: "ts-010",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как описать объект с двумя обязательными строковыми полями home и catalog через Record?",
    options: [
      { id: "a", text: 'Record<"home" | "catalog", string>' },
      { id: "b", text: 'Record<string, "home" | "catalog">' },
      { id: "c", text: 'Partial<Record<"home" | "catalog", string>>' },
      { id: "d", text: 'Array<"home" | "catalog">' },
    ],
    correctOptionId: "a",
    explanation: "Первый параметр Record задаёт требуемые ключи, второй — тип их значений. Partial сделал бы оба поля необязательными.",
  },
  {
    id: "ts-011",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как при помощи never проверить, что switch обработал все варианты объединения и компилятор заметит добавление нового варианта?",
    referenceAnswer: "В default присвоить значение переменной типа never или передать в функцию assertNever(value: never). В каждой обработанной ветке нужно завершить выполнение. Если все варианты учтены, в default значение имеет тип never. Если добавится новый вариант, TypeScript сообщит об ошибке.",
    explanation: "Один лишь default, который возвращает значение или бросает ошибку, не проверяет полноту switch. Проверка появляется, когда тип оставшегося значения должен быть never.",
  },
  {
    id: "ts-012",
    topicId: "javascript",
    type: "code-output",
    language: "ts",
    prompt: "Можно ли присвоить переменную с полями name и id переменной типа Named, в котором объявлено только name? Какие поля будут доступны через person?",
    code: `type Named = { name: string };
const fromApi = { name: "Аня", id: 7 };
const person: Named = fromApi;`,
    options: [
      { id: "a", text: "Ошибка: в типе Named нет id" },
      { id: "b", text: "Ошибка: объект не объявлен как Named" },
      { id: "c", text: "Присваивание разрешено, и через person можно читать id" },
      { id: "d", text: "Присваивание разрешено, а через person виден только name" },
    ],
    correctOptionId: "d",
    explanation: "Структура fromApi содержит обязательное поле name нужного типа. Статический тип person — Named, поэтому TypeScript не даст обратиться к person.id. В самом объекте при выполнении программы поле id сохранится.",
  },
  {
    id: "ts-013",
    topicId: "javascript",
    type: "code-output",
    prompt: "Сохранит ли TypeScript конкретные имена ключей объекта при проверке через satisfies? Какой тип получится у Route в примере?",
    language: "ts",
    code: `const links = {
  home: "/",
  catalog: "/catalog",
} satisfies Record<string, string>;

type Route = keyof typeof links;`,
    options: [
      { id: "a", text: "\"home\" | \"catalog\"" },
      { id: "b", text: "string" },
      { id: "c", text: "\"/\" | \"/catalog\"" },
      { id: "d", text: "string | number" },
    ],
    correctOptionId: "a",
    explanation: "satisfies проверяет соответствие Record<string, string> и сохраняет конкретный тип объекта. keyof берёт имена его полей, поэтому Route — объединение home и catalog.",
  },
  {
    id: "ts-014",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как описать перегрузки функции normalize, которая для строки возвращает строку без крайних пробелов, а для числа — округлённое число?",
    referenceAnswer: "Объявить перегрузки function normalize(value: string): string и function normalize(value: number): number. Затем добавить одну реализацию с параметром и результатом string | number. В теле проверить тип аргумента и вызвать trim() или Math.round().",
    explanation: "При вызове компилятор выбирает подходящую сигнатуру перегрузки. Одна публичная сигнатура (value: string | number) => string | number не сохраняет связь между входом и результатом.",
  },
  {
    id: "ts-015",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Какой тип параметра позволит функции читать массив строк, запретит изменять его и подойдёт как для обычного, так и для readonly-массива?",
    options: [
      { id: "a", text: "string[]" },
      { id: "b", text: "[string]" },
      { id: "c", text: "readonly string[]" },
      { id: "d", text: "Readonly<string>" },
    ],
    correctOptionId: "c",
    explanation: "Обычный массив подходит туда, где нужен доступ только на чтение. Через readonly string[] компилятор разрешает читать элементы и вызывать немутирующие методы, а push недоступен.",
  },
  {
    id: "ts-016",
    topicId: "javascript",
    type: "code-output",
    prompt: "Делает ли Partial необязательными вложенные поля? Определи, примет ли TypeScript показанное обновление адреса.",
    language: "ts",
    code: `type Profile = {
  name: string;
  address: { city: string; zip: string };
};

const patch: Partial<Profile> = {
  address: { city: "Казань" },
};`,
    options: [
      { id: "a", text: "Примет, Partial делает необязательными все вложенные поля" },
      { id: "b", text: "Не примет, потому что отсутствует name" },
      { id: "c", text: "Не примет, потому что отсутствует address.zip" },
      { id: "d", text: "Примет, потому что address — объект" },
    ],
    correctOptionId: "c",
    explanation: "Partial делает необязательными только поля самого Profile. Если address передан, его тип по-прежнему требует и city, и zip. Частичное обновление адреса нужно описать отдельно.",
  },
  {
    id: "ts-017",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как явно типизировать функцию проверки isProduct, чтобы после filter(isProduct) TypeScript видел массив товаров? До фильтрации в массиве встречаются и товары, и разделители.",
    referenceAnswer: "Задать предикат типа: function isProduct(row: Product | Divider): row is Product. В теле вернуть проверку отличительного поля, например row.kind === \"product\", если kind у разделителя имеет другое значение.",
    explanation: "Предикат типа связывает результат true с типом конкретного аргумента. Сигнатура с явным boolean такой связи не выражает, поэтому TypeScript не сужает тип элементов результата filter.",
  },
  {
    id: "ts-018",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какой тип получится, если взять тип результата loadUser и применить к нему Awaited?",
    language: "ts",
    code: `type User = { id: number; name: string };
declare function loadUser(id: number): Promise<User>;

type Data = Awaited<ReturnType<typeof loadUser>>;`,
    options: [
      { id: "a", text: "Promise<User>" },
      { id: "b", text: "number" },
      { id: "c", text: "User | undefined" },
      { id: "d", text: "User" },
    ],
    correctOptionId: "d",
    explanation: "ReturnType извлекает объявленный результат функции, здесь Promise<User>. Awaited раскрывает тип значения, которое получится после await, здесь User.",
  },
  {
    id: "ts-019",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какой тип получает first при включённых strictNullChecks и noUncheckedIndexedAccess?",
    language: "ts",
    code: `declare const titles: string[];
const first = titles[0];`,
    options: [
      { id: "a", text: "string" },
      { id: "b", text: "string | undefined" },
      { id: "c", text: "string | null" },
      { id: "d", text: "never" },
    ],
    correctOptionId: "b",
    explanation: "TypeScript знает тип элементов, но не знает, есть ли элемент по индексу 0. С noUncheckedIndexedAccess чтение из массива учитывает возможность получить undefined. У кортежа с обязательной первой позицией такой неопределённости нет.",
  },
  {
    id: "ts-020",
    topicId: "javascript",
    type: "code-output",
    prompt: "Чем пропуск необязательного свойства отличается от явной передачи undefined? Какие строки скомпилируются при включённых strictNullChecks и exactOptionalPropertyTypes?",
    language: "ts",
    code: `type Filters = { query?: string };

const a: Filters = {};                   // 1
const b: Filters = { query: undefined }; // 2
const c: Filters = { query: "" };        // 3`,
    options: [
      { id: "a", text: "1 и 2" },
      { id: "b", text: "Только 3" },
      { id: "c", text: "1 и 3" },
      { id: "d", text: "Все три" },
    ],
    correctOptionId: "c",
    explanation: "query? позволяет опустить свойство. Если оно присутствует, значение должно соответствовать string. Для явного undefined нужно объявить query?: string | undefined.",
  },
  {
    id: "ts-021",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что произойдёт при запуске этого кода, если элемента с id=\"total\" нет на странице? Обрати внимание на оператор ! после querySelector.",
    language: "ts",
    code: `function setTotal() {
  document.querySelector("#total")!.textContent = "100";
}`,
    options: [
      { id: "a", text: "Выполнение остановится с TypeError" },
      { id: "b", text: "Элемент будет создан автоматически" },
      { id: "c", text: "Присваивание пропустится" },
      { id: "d", text: "Компилятор добавит проверку на null" },
    ],
    correctOptionId: "a",
    explanation: "Постфиксный ! исключает null и undefined только для проверки типов. После компиляции проверка отсутствует. querySelector вернёт null, поэтому запись textContent завершится ошибкой.",
  },
  {
    id: "ts-022",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что произойдёт с типом общего свойства id при пересечении двух типов, если один объявляет его числом, а другой строкой?",
    language: "ts",
    code: `type Numeric = { id: number };
type Textual = { id: string };

type Id = (Numeric & Textual)["id"];`,
    options: [
      { id: "a", text: "number | string" },
      { id: "b", text: "number" },
      { id: "c", text: "unknown" },
      { id: "d", text: "never" },
    ],
    correctOptionId: "d",
    explanation: "Значение свойства id должно одновременно удовлетворять number и string. Ни одно значение не подходит, поэтому тип свойства — never. Оператор & не выбирает последнее объявление.",
  },
  {
    id: "ts-023",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какие ключи даёт keyof для объединения типов Photo и Note из примера?",
    language: "ts",
    code: `type Photo = { id: number; url: string };
type Note = { id: number; body: string };

type Key = keyof (Photo | Note);`,
    options: [
      { id: "a", text: "\"id\" | \"url\" | \"body\"" },
      { id: "b", text: "Только \"id\"" },
      { id: "c", text: "\"url\" | \"body\"" },
      { id: "d", text: "number" },
    ],
    correctOptionId: "b",
    explanation: "Без сужения объединения доступны только поля, гарантированные во всех его вариантах. Общий ключ здесь — id. Объединение всех ключей можно получить отдельным keyof для каждого варианта и объединением результатов.",
  },
  {
    id: "ts-024",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какие строки может содержать переменная типа EventName?",
    language: "ts",
    code: `type Operation = "add" | "remove";
type EventName = \`cart:\${Operation}\`;`,
    options: [
      { id: "a", text: "\"add\" и \"remove\"" },
      { id: "b", text: "Любую строку, начинающуюся с \"cart:\"" },
      { id: "c", text: "\"cart:add\" и \"cart:remove\"" },
      { id: "d", text: "Только \"cart:\"" },
    ],
    correctOptionId: "c",
    explanation: "Шаблонный литеральный тип подставляет по очереди каждый вариант Operation. Получается объединение двух конкретных строк.",
  },
  {
    id: "ts-025",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как из типа данных формы получить тип её ошибок? Имена полей должны совпадать, а для каждого поля можно указать строку с ошибкой или пропустить его.",
    referenceAnswer: "Описать отображаемый тип: type FieldErrors<T> = { [K in keyof T]?: string }. Для формы использовать FieldErrors<ProductDraft>.",
    explanation: "keyof T задаёт набор имён, а отображаемый тип строит новое свойство для каждого имени. Строка описывает сообщение, знак ? позволяет не указывать поля, в которых ошибок нет.",
  },
  {
    id: "ts-026",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как импортировать класс User только как тип, если он нужен для аннотаций и его значение в этом файле не используется?",
    options: [
      { id: "a", text: "import type { User } from \"./user\"" },
      { id: "b", text: "import \"./user\"" },
      { id: "c", text: "await import(\"./user\")" },
      { id: "d", text: "import { typeof User } from \"./user\"" },
    ],
    correctOptionId: "a",
    explanation: "import type вносит имя в пространство типов и удаляется из выходного JavaScript. Через такой импорт нельзя использовать класс как значение, например писать new User() или instanceof User.",
  },
  {
    id: "ts-027",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какие роли допустимы для EditableRole?",
    language: "ts",
    code: `type Role = "admin" | "editor" | "guest";
type EditableRole = Exclude<Role, "guest">;`,
    options: [
      { id: "a", text: "Только \"guest\"" },
      { id: "b", text: "\"admin\" | \"editor\"" },
      { id: "c", text: "\"admin\" | \"editor\" | \"guest\"" },
      { id: "d", text: "never" },
    ],
    correctOptionId: "b",
    explanation: "Exclude удаляет из объединения варианты, совместимые со вторым аргументом. Здесь исключается гостевая роль, а admin и editor остаются.",
  },
  {
    id: "ts-028",
    topicId: "javascript",
    type: "code-output",
    prompt: "Как тип Parameters представляет обязательный и необязательный аргументы функции save? Выбери тип SaveArgs из примера.",
    language: "ts",
    code: `declare function save(id: number, name?: string): Promise<void>;
type SaveArgs = Parameters<typeof save>;`,
    options: [
      { id: "a", text: "Promise<void>" },
      { id: "b", text: "number | string | undefined" },
      { id: "c", text: "[id: number, name: string]" },
      { id: "d", text: "[id: number, name?: string]" },
    ],
    correctOptionId: "d",
    explanation: "Parameters извлекает типы параметров функции в кортеж. Порядок и необязательность сохраняются, поэтому допустимы как [7], так и [7, «Имя»].",
  },
  {
    id: "ts-029",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как работает тип по умолчанию у обобщённого типа? Если объявлен Page<T = string> с полем items: T[], какой тип у items при использовании Page без аргумента?",
    options: [
      { id: "a", text: "unknown[]" },
      { id: "b", text: "any[]" },
      { id: "c", text: "string[]" },
      { id: "d", text: "T[] с неуказанным T" },
    ],
    correctOptionId: "c",
    explanation: "Если параметр типа опущен, используется значение по умолчанию. Page означает Page<string>, а Page<number> всё ещё можно указать явно.",
  },
  {
    id: "ts-030",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как в React с TypeScript описать параметр обработчика onChange текстового поля и прочитать введённый текст?",
    referenceAnswer: "Указать event: React.ChangeEvent<HTMLInputElement> и читать event.currentTarget.value. Можно импортировать ChangeEvent как тип из react.",
    explanation: "При такой сигнатуре currentTarget описан как HTMLInputElement, поэтому value имеет тип string. Специальное приведение типа для чтения поля не нужно.",
  },
  {
    id: "ts-031",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Какой встроенный тип TypeScript уберёт null и undefined из объединения MaybeName = string | null | undefined?",
    options: [
      { id: "a", text: "Required<MaybeName>" },
      { id: "b", text: "Exclude<MaybeName, undefined>" },
      { id: "c", text: "Partial<MaybeName>" },
      { id: "d", text: "NonNullable<MaybeName>" },
    ],
    correctOptionId: "d",
    explanation: "NonNullable оставляет только варианты, отличные от null и undefined. Exclude<MaybeName, undefined> сохранил бы null. Оба инструмента меняют типы и не проверяют значение при выполнении.",
  },
  {
    id: "ts-032",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как ограничить параметр типа обобщённой функции, чтобы она принимала значения со свойством length и возвращала значение того же типа, что и аргумент?",
    referenceAnswer: "Написать сигнатуру function withLength<T extends { length: number }>(value: T): T. Она требует числовой length и возвращает тот же тип T, который TypeScript вывел из аргумента.",
    explanation: "Ограничение гарантирует только необходимую структуру. Если параметр объявить просто как { length: number } и возвращать этот тип, информация о том, что передали строку или массив, потеряется.",
  },
  {
    id: "ts-033",
    topicId: "javascript",
    type: "code-output",
    prompt: "Можно ли при strictFunctionTypes передать обработчик только для собак туда, где ожидают обработчик для любого животного? Посмотри на присваивание в примере.",
    language: "ts",
    code: `type Animal = { name: string };
type Dog = Animal & { bark(): void };

const handleDog = (dog: Dog) => dog.bark();
const handleAnimal: (animal: Animal) => void = handleDog;`,
    options: [
      { id: "a", text: "Присваивание разрешено, потому что Dog содержит name" },
      { id: "b", text: "Присваивание запрещено, поскольку handleAnimal можно вызвать с Animal без bark" },
      { id: "c", text: "Присваивание запрещено, потому что обе функции должны вернуть Dog" },
      { id: "d", text: "Присваивание разрешено, результат handleDog автоматически оборачивается в проверку" },
    ],
    correctOptionId: "b",
    explanation: "Обещание обработать произвольный Animal нельзя выполнить функцией, которая требует Dog. Для типа обычной функции strictFunctionTypes выявляет эту подмену при присваивании.",
  },
];
