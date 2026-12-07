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
    id: "ts-034",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Для чего нужны обобщённые типы (generics) в TypeScript? Приведи пример функции, у которой тип результата зависит от типа аргумента.",
    referenceAnswer: "Generic задаёт параметр типа и связывает типы входа и выхода. Например, function identity<T>(value: T): T { return value; } подходит для разных типов и сохраняет тип переданного значения.",
    explanation: "При вызове identity с числом TypeScript сможет использовать результат как число. C any такая связь потерялась бы.",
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
    id: "ts-035",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем TypeScript помогает при разработке и что происходит с типами после сборки?",
    referenceAnswer: "Он проверяет совместимость типов до запуска и помогает редактору с подсказками. При преобразовании в JavaScript аннотации типов удаляются, а входные данные во время выполнения сами по себе не проверяются.",
    explanation: "Если сервер вернул неожиданные данные, интерфейс TypeScript не исправит и не проверит их. На границе приложения нужна проверка полученного значения.",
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
    id: "ts-036",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как описать параметр функции, который принимает строку или число?",
    options: [
      { id: "a", text: "value: string & number" },
      { id: "b", text: "value: string | number" },
      { id: "c", text: "value: [string, number]" },
      { id: "d", text: "value: typeof [string, number]" },
    ],
    correctOptionId: "b",
    explanation: "Объединение типов записывают через |. Для операций, доступных только строке, нужно сначала сузить тип.",
  },
  {
    id: "ts-037",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Для чего в TypeScript используют interface и type? В чём одно практически важное различие между ними?",
    referenceAnswer: "Оба позволяют описать форму объекта. Через type также удобно задавать объединения, например type Status = 'idle' | 'loading'. Интерфейсы поддерживают расширение через extends и объединение совместимых объявлений одного имени.",
    explanation: "Например, для объекта пользователя подойдут оба варианта. Для набора строковых статусов можно задать псевдоним типа с объединением литералов.",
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
    id: "ts-038",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как описать тип пропсов React-компонента, который принимает текст кнопки и обработчик нажатия без аргументов?",
    referenceAnswer: "Например, type ButtonProps = { text: string; onClick: () => void }. Этот тип указывают у параметра функции компонента.",
    explanation: "Сигнатура () => void описывает функцию, вызываемую без аргументов. Тогда при использовании кнопки TypeScript проверит и текст, и переданный обработчик.",
  },
  {
    id: "ts-039",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какой тип результата TypeScript выведет для функции loadCount?",
    language: "ts",
    code: `async function loadCount() {
  return 3;
}`,
    options: [
      { id: "a", text: "Promise<number>" },
      { id: "b", text: "number" },
      { id: "c", text: "Promise<void>" },
      { id: "d", text: "() => number" },
    ],
    correctOptionId: "a",
    explanation: "Вызов async-функции возвращает промис. При успешном завершении await loadCount() даст число.",
  },
  {
    id: "ts-040",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как типизировать пустой массив названий, если позже в него будут добавлять строки?",
    options: [
      { id: "a", text: "const names: [] = []" },
      { id: "b", text: "const names: string[] = []" },
      { id: "c", text: "const names: string = []" },
      { id: "d", text: "const names: [string] = []" },
    ],
    correctOptionId: "b",
    explanation: "Явное объявление типа задаёт тип элементов даже у пустого массива. В него можно добавить строку через push, а попытку добавить число компилятор отклонит.",
  },
  {
    id: "ts-041",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как сделать параметр функции необязательным в TypeScript, чтобы её можно было вызвать и без аргумента?",
    options: [
      { id: "a", text: "function greet(name: string | null) { /* … */ }" },
      { id: "b", text: "function greet(name: string) { /* … */ }" },
      { id: "c", text: "function greet(name?: string) { /* … */ }" },
      { id: "d", text: "function greet(name: [string]) { /* … */ }" },
    ],
    correctOptionId: "c",
    explanation: "Знак вопроса разрешает пропустить аргумент. При строгой проверке null внутри функции нужно учесть, что name может быть undefined.",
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
    id: "ts-042",
    topicId: "javascript",
    type: "single-choice",
    prompt: "В чём отличие кортежа [string, number] от массива (string | number)[]?",
    options: [
      { id: "a", text: "Кортеж разрешает только одинаковые типы элементов" },
      { id: "b", text: "Кортеж задаёт тип каждой позиции и ожидаемую длину, а массив допускает элементы обоих типов в произвольном порядке" },
      { id: "c", text: "Массив объединений обязан содержать ровно два элемента" },
      { id: "d", text: "Кортеж автоматически замораживает массив во время выполнения" },
    ],
    correctOptionId: "b",
    explanation: "Для пары [название, количество] TypeScript проверит строку на первой позиции и число на второй. У массива объединений такого порядка нет.",
  },
  {
    id: "ts-043",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какое значение можно передать в переменную типа Field?",
    language: "ts",
    code: `type User = { name: string; age: number };
type Field = keyof User;`,
    options: [
      { id: "a", text: "42" },
      { id: "b", text: "\"age\"" },
      { id: "c", text: "\"string\"" },
      { id: "d", text: "{ age: 18 }" },
    ],
    correctOptionId: "b",
    explanation: "keyof User даёт объединение имён свойств: \"name\" | \"age\". Типы значений свойств в это объединение не входят.",
  },
  {
    id: "ts-044",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какое присваивание пройдёт проверку типов для переменной taskStatus?",
    language: "ts",
    code: `type TaskStatus = "todo" | "doing" | "done";
let taskStatus: TaskStatus;`,
    options: [
      { id: "a", text: "taskStatus = true" },
      { id: "b", text: "taskStatus = \"finished\"" },
      { id: "c", text: "taskStatus = [\"doing\"]" },
      { id: "d", text: "taskStatus = \"doing\"" },
    ],
    correctOptionId: "d",
    explanation: "Объединение строковых литералов допускает только перечисленные значения. Строка с опечаткой не пройдёт проверку.",
  },
  {
    id: "ts-045",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Как описать объект пользователя с обязательным числовым id и необязательной строкой email?",
    referenceAnswer: "Например, interface User { id: number; email?: string }. При создании пользователя id обязателен, а email можно пропустить.",
    explanation: "Знак вопроса ставят после имени необязательного свойства. Объект только с id соответствует такому типу.",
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
    id: "ts-046",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как описать тип функции, которая принимает две строки и возвращает число?",
    options: [
      { id: "a", text: "(a: number, b: number) => string" },
      { id: "b", text: "(a: string, b: string) => number" },
      { id: "c", text: "[string, string, number]" },
      { id: "d", text: "(a: string, b: string) => void" },
    ],
    correctOptionId: "b",
    explanation: "Типы параметров пишутся в скобках, после стрелки указывается тип результата. По такой сигнатуре можно проверить, например, функцию сравнения строк.",
  },
  {
    id: "ts-047",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как TypeScript определяет тип переменной, если у неё есть начальное значение, но нет аннотации?",
    options: [
      { id: "a", text: "Считает каждую такую переменную типом any" },
      { id: "b", text: "Определяет тип только при первом чтении переменной" },
      { id: "c", text: "Выводит тип по значению и контексту объявления" },
      { id: "d", text: "Разрешает менять тип при каждом присваивании" },
    ],
    correctOptionId: "c",
    explanation: "Например, для let count = 0 будет выведен number. Позднее присваивание count = 'ноль' вызовет ошибку проверки типов.",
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
    id: "ts-048",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем отличаются void и never как типы результата функции?",
    referenceAnswer: "void означает, что вызывающий код не ожидает полезного результата. never означает, что функция вообще не возвращает управление обычным способом, например всегда выбрасывает исключение.",
    explanation: "Функция, которая только пишет сообщение в консоль и завершается, может иметь тип результата void. Если функция при каждом вызове бросает ошибку, её результат можно описать как never.",
  },
  {
    id: "ts-049",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Защищает ли приведение через as User от неверных данных, полученных из API?",
    options: [
      { id: "a", text: "Нет, as меняет представление типа для компилятора, но не проверяет данные при выполнении" },
      { id: "b", text: "Да, as автоматически проверяет поля ответа" },
      { id: "c", text: "Да, недостающие поля будут дополнены значениями по умолчанию" },
      { id: "d", text: "Да, браузер отклонит ответ с неправильным типом" },
    ],
    correctOptionId: "a",
    explanation: "Например, если в JSON нет имени, запись as User не добавит поле. Для внешних данных нужна проверка структуры.",
  },
];
