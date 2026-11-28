import type { Question } from "../../types/index.ts";

export const javascriptQuestions: Question[] = [
  {
    id: "js-007",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет console.log? Обрати внимание, как вызывается одна и та же функция.",
    code: `function getName() {
  "use strict";
  return this?.name ?? "без имени";
}

const user = { name: "Маша", getName };
const read = user.getName;
console.log(user.getName(), read());`,
    options: [
      { id: "a", text: "Маша Маша" },
      { id: "b", text: "Маша без имени" },
      { id: "c", text: "без имени без имени" },
      { id: "d", text: "Возникнет TypeError" },
    ],
    correctOptionId: "b",
    explanation: "При вызове user.getName() значение this — объект user. Вызов read() не связан с объектом. В строгом режиме this равен undefined, поэтому срабатывают ?. и ??.",
  },
  {
    id: "js-008",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какие два числа выведет console.log после изменения копии?",
    code: `const original = { count: 1, settings: { size: 2 } };
const copy = { ...original };

copy.count = 3;
copy.settings.size = 4;

console.log(original.count, original.settings.size);`,
    options: [
      { id: "a", text: "3 4" },
      { id: "b", text: "1 2" },
      { id: "c", text: "3 2" },
      { id: "d", text: "1 4" },
    ],
    correctOptionId: "d",
    explanation: "Спред создаёт новый внешний объект. Значение count копируется, а settings в обоих объектах указывает на один вложенный объект. Чтобы изменить только копию, нужно отдельно скопировать и settings.",
  },
  {
    id: "js-009",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какой результат даст typeof до объявления переменной value в этом блоке?",
    code: `{
  console.log(typeof value);
  let value = 10;
}`,
    options: [
      { id: "a", text: "Возникнет ReferenceError" },
      { id: "b", text: "Выведет строку undefined" },
      { id: "c", text: "Выведет строку number" },
      { id: "d", text: "Возникнет SyntaxError" },
    ],
    correctOptionId: "a",
    explanation: "Переменная let уже принадлежит этому блоку, но до выполнения объявления к ней нельзя обращаться. Это временная мёртвая зона. Правило typeof для необъявленных имён здесь не применяется.",
  },
  {
    id: "js-010",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как убрать повторяющиеся строки из массива и сохранить порядок их первого появления?",
    options: [
      { id: "a", text: "items.sort()" },
      { id: "b", text: "items.filter(Boolean)" },
      { id: "c", text: "[...new Set(items)]" },
      { id: "d", text: "Array.from(items)" },
    ],
    correctOptionId: "c",
    explanation: "Set хранит каждое значение один раз и перебирает значения в порядке добавления. Спред собирает эти значения обратно в массив.",
  },
  {
    id: "js-011",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Внутри try вызывается функция save(), которая возвращает промис. Как обработать его отклонение в catch того же блока?",
    referenceAnswer: "В асинхронной функции нужно написать await save() внутри try. Если промис отклонится, в точке await возникнет исключение и управление перейдёт в catch.",
    explanation: "Вызов save() сам по себе вернёт промис. Если не дождаться его внутри try, более позднее отклонение не попадёт в этот catch. Синхронное исключение при самом вызове catch перехватит.",
  },
  {
    id: "js-012",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет второй обработчик then?",
    code: `Promise.resolve(3)
  .then((value) => {
    value * 2;
  })
  .then((value) => console.log(value));`,
    options: [
      { id: "a", text: "3" },
      { id: "b", text: "undefined" },
      { id: "c", text: "6" },
      { id: "d", text: "Ничего не выведет" },
    ],
    correctOptionId: "b",
    explanation: "Следующий then получает результат, возвращённый предыдущим обработчиком. В стрелочной функции с фигурными скобками нужен явный return. Здесь обработчик возвращает undefined.",
  },
  {
    id: "js-013",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Для каждого из n элементов массива a код вызывает b.includes(item), где в b лежит m элементов. Как оценить число сравнений в худшем случае и как его сократить?",
    referenceAnswer: "Один вызов includes может просмотреть все m элементов, поэтому всего будет до n × m сравнений, то есть O(n × m). Можно один раз построить Set из b и проверять наличие через has. При обычной реализации с хешированием и средней проверкой за O(1) получается O(n + m) по времени и до O(m) дополнительной памяти.",
    explanation: "Set имеет смысл создать до обхода a. Если создавать его внутри цикла, стоимость обработки b будет повторяться для каждого элемента.",
  },
  {
    id: "js-014",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Нужно отсортировать массив чисел items по возрастанию, сохранив исходный массив. Какой вариант подходит?",
    options: [
      { id: "a", text: "items.sort((a, b) => a - b)" },
      { id: "b", text: "items.slice().sort()" },
      { id: "c", text: "[...items].sort((a, b) => b - a)" },
      { id: "d", text: "[...items].sort((a, b) => a - b)" },
    ],
    correctOptionId: "d",
    explanation: "Спред создаёт копию массива, а a - b задаёт числовой порядок по возрастанию. Сам sort изменяет массив, на котором вызван. Без компаратора числа сортируются как строки.",
  },
  {
    id: "js-015",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй twoSumIndices(nums, target). Найди два элемента, сумма которых равна target.",
    requirements: [
      "Верни два разных индекса [i, j] в порядке i < j. Нумерация начинается с нуля.",
      "Числа в массиве и target — целые от −10⁹ до 10⁹. Если подходит несколько пар, верни любую. Если пары нет, верни null.",
      "Например, для [3, 3, 5] и цели 6 верни [0, 1]. Не меняй исходный массив.",
    ],
    starterCode: `function twoSumIndices(nums, target) {
  // Напиши решение
}`,
    referenceCode: `function twoSumIndices(nums, target) {
  const seen = new Map();

  for (let j = 0; j < nums.length; j++) {
    const complement = target - nums[j];
    if (seen.has(complement)) return [seen.get(complement), j];
    seen.set(nums[j], j);
  }

  return null;
}`,
    explanation: "Сначала ищем дополнение среди уже пройденных элементов, затем запоминаем текущий индекс. Такой порядок исключает повторное использование одного элемента. При средней операции Map за O(1) решение занимает O(n) времени и O(n) памяти.",
  },
  {
    id: "js-016",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй isBalancedBrackets(text). Проверь, правильно ли вложены скобки в строке.",
    requirements: [
      "Строка состоит только из символов (), [] и {}. Каждая открывающаяся скобка должна закрыться скобкой того же вида.",
      "Для «{[()]}» и пустой строки верни true. Для «([)]» верни false.",
    ],
    starterCode: `function isBalancedBrackets(text) {
  // Напиши решение
}`,
    referenceCode: `function isBalancedBrackets(text) {
  const closing = { "(": ")", "[": "]", "{": "}" };
  const expected = [];

  for (const char of text) {
    if (closing[char]) {
      expected.push(closing[char]);
    } else if (expected.pop() !== char) {
      return false;
    }
  }

  return expected.length === 0;
}`,
    explanation: "Стек хранит ожидаемые закрывающиеся скобки. Очередная закрывающаяся скобка должна совпасть с верхней, а в конце стек должен быть пуст. Сложность по времени O(n), по памяти в худшем случае O(n).",
  },
  {
    id: "js-017",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй binarySearch(nums, target). Верни индекс числа в отсортированном массиве.",
    requirements: [
      "В nums лежат разные целые числа, отсортированные по возрастанию. Индексация начинается с нуля.",
      "Если числа нет, в том числе в пустом массиве, верни -1.",
      "Используй бинарный поиск за O(log n). На каждом шаге сокращай область поиска примерно вдвое и не копируй части массива.",
    ],
    starterCode: `function binarySearch(nums, target) {
  // Напиши решение
}`,
    referenceCode: `function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;

  while (left <= right) {
    const middle = left + Math.floor((right - left) / 2);
    const value = nums[middle];
    if (value === target) return middle;
    if (value < target) left = middle + 1;
    else right = middle - 1;
  }

  return -1;
}`,
    explanation: "Храним обе границы включительно. После сравнения исключаем середину, если в ней нет искомого числа. Время O(log n), дополнительная память у итеративного решения O(1).",
  },
  {
    id: "js-018",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй chunk(items, size). Разбей массив на последовательные группы.",
    requirements: [
      "size — положительное целое число. Все группы содержат по size элементов. Последняя группа может быть короче.",
      "Сохрани порядок, не меняй исходный массив. Для пустого массива верни [].",
      "Например, chunk([1, 2, 3, 4, 5], 2) возвращает [[1, 2], [3, 4], [5]].",
    ],
    starterCode: `function chunk(items, size) {
  // Напиши решение
}`,
    referenceCode: `function chunk(items, size) {
  const groups = [];

  for (let start = 0; start < items.length; start += size) {
    groups.push(items.slice(start, start + size));
  }

  return groups;
}`,
    explanation: "slice возвращает новый массив и сам ограничивает правую границу длиной исходного массива. Каждый элемент копируется ровно в одну группу, поэтому время и размер результата линейны.",
  },
  {
    id: "js-019",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй once(fn). Верни обёртку, которая вызывает fn только при первом вызове.",
    requirements: [
      "Передай в fn аргументы и this первого вызова обёртки.",
      "Каждый вызов обёртки должен вернуть результат первого вызова fn, даже если это undefined, false или 0.",
      "Считай, что fn синхронная, не бросает исключений и не вызывает обёртку изнутри.",
    ],
    starterCode: `function once(fn) {
  // Напиши решение
}`,
    referenceCode: `function once(fn) {
  let called = false;
  let result;

  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}`,
    explanation: "Храним результат и факт вызова отдельно. Проверка самого результата не годится, потому что, например, undefined тоже может быть корректным результатом. Обычная функция позволяет взять this из вызова обёртки.",
  },
  {
    id: "js-020",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй runSequentially(tasks). Запусти функции из массива по одной, в порядке перечисления.",
    requirements: [
      "Вызывай каждую функцию без аргументов только после завершения предыдущей. Функция может вернуть значение или промис.",
      "Верни промис с массивом результатов в исходном порядке. Для пустого списка результат — [].",
      "Если функция бросит исключение или её промис отклонится, верни отклонённый промис с той же причиной. Остальные функции не запускай.",
    ],
    starterCode: `async function runSequentially(tasks) {
  // Напиши решение
}`,
    referenceCode: `async function runSequentially(tasks) {
  const results = [];

  for (const run of tasks) {
    results.push(await run());
  }

  return results;
}`,
    explanation: "await стоит внутри цикла, поэтому вызов следующей функции отложен. Если await получит отклонённый промис или run бросит исключение, асинхронная функция остановится и вернёт отклонённый промис.",
  },
  {
    id: "js-021",
    topicId: "javascript",
    type: "code-output",
    prompt: "У пользователя явно сохранена громкость 0. Что напечатают два выражения со значением по умолчанию?",
    code: `const volume = 0;
console.log(volume || 50, volume ?? 50);`,
    options: [
      { id: "a", text: "0 0" },
      { id: "b", text: "50 50" },
      { id: "c", text: "50 0" },
      { id: "d", text: "0 50" },
    ],
    correctOptionId: "c",
    explanation: "Для || число 0 считается ложным, поэтому выбирается 50. Оператор ?? использует значение справа только для null и undefined. Нулевая громкость сохраняется.",
  },
  {
    id: "js-022",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Из массива товаров нужно получить массив их названий в том же порядке. Какой вызов вернёт нужный результат?",
    options: [
      { id: "a", text: "products.map(product => product.name)" },
      { id: "b", text: "products.forEach(product => product.name)" },
      { id: "c", text: "products.filter(product => product.name)" },
      { id: "d", text: "products.find(product => product.name)" },
    ],
    correctOptionId: "a",
    explanation: "map собирает результаты вызовов функции в новый массив. forEach вызывает функцию для каждого элемента, но возвращает undefined. filter и find выбирают исходные элементы.",
  },
  {
    id: "js-023",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что напечатает код при проверке унаследованного свойства role?",
    code: `const prototype = { role: "reader" };
const account = Object.create(prototype);

console.log("role" in account, Object.hasOwn(account, "role"));`,
    options: [
      { id: "a", text: "false false" },
      { id: "b", text: "true true" },
      { id: "c", text: "false true" },
      { id: "d", text: "true false" },
    ],
    correctOptionId: "d",
    explanation: "Оператор in ищет свойство в самом объекте и в цепочке прототипов. Object.hasOwn проверяет только свойства самого объекта. У account собственного role нет.",
  },
  {
    id: "js-024",
    topicId: "javascript",
    type: "long-answer",
    prompt: "На странице три независимых блока. Нужно дождаться всех запросов, показать успешные блоки и отдельно обработать ошибки. Какой метод Promise для этого подходит?",
    referenceAnswer: "Передать промисы в Promise.allSettled. Когда все завершатся, метод вернёт результаты в порядке входного списка. У результата со статусом fulfilled есть поле value, а со статусом rejected — поле reason.",
    explanation: "Promise.all отклонит общий промис при первой ошибке. Уже запущенные запросы продолжат выполняться, но общего массива с их вердиктами Promise.all не даст.",
  },
  {
    id: "js-025",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что напечатает последний обработчик then после вызова finally?",
    code: `Promise.resolve("данные")
  .finally(() => "очистка")
  .then((value) => console.log(value));`,
    options: [
      { id: "a", text: "очистка" },
      { id: "b", text: "данные" },
      { id: "c", text: "undefined" },
      { id: "d", text: "Ничего не напечатает" },
    ],
    correctOptionId: "b",
    explanation: "Нормальное завершение finally сохраняет результат предыдущего промиса. Если обработчик finally бросит исключение или вернёт отклонённый промис, цепочка отклонится с новой причиной.",
  },
  {
    id: "js-026",
    topicId: "javascript",
    type: "code-output",
    prompt: "Как сработают значения по умолчанию при деструктуризации?",
    code: `const { page = 1, limit = 10, query = "all" } = {
  page: undefined,
  limit: 0,
  query: null,
};
console.log(page, limit, query);`,
    options: [
      { id: "a", text: "1 10 all" },
      { id: "b", text: "undefined 0 null" },
      { id: "c", text: "1 0 null" },
      { id: "d", text: "1 10 null" },
    ],
    correctOptionId: "c",
    explanation: "Значение по умолчанию срабатывает, когда свойство отсутствует или имеет значение undefined. При 0 и null исходные значения сохраняются.",
  },
  {
    id: "js-027",
    topicId: "javascript",
    type: "long-answer",
    prompt: "У тебя есть два разных объекта с одинаковыми полями. Нужно хранить отдельный результат для каждого из них. Как использовать Map для этого?",
    referenceAnswer: "Передать каждый объект в Map как ключ. Map различает объектные ключи по ссылке, поэтому у разных объектов с одинаковыми полями будут разные записи. Чтобы получить результат, нужно передать ту же ссылку.",
    explanation: "При использовании обычного объекта как словаря объектный ключ приводится к ключу свойства. Для двух обычных объектов это часто одна и та же строка «[object Object]».",
  },
  {
    id: "js-028",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Какой цикл перебирает значения массива items напрямую и позволяет прервать перебор через break?",
    options: [
      { id: "a", text: "for (const item in items)" },
      { id: "b", text: "items.forEach(item => …)" },
      { id: "c", text: "for (const item of Object.keys(items))" },
      { id: "d", text: "for (const item of items)" },
    ],
    correctOptionId: "d",
    explanation: "for…of читает значения через итератор массива. for…in и Object.keys работают с ключами свойств. Из функции, переданной в forEach, нельзя прервать внешний перебор через break.",
  },
  {
    id: "js-029",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй mergeSorted(a, b). Объедини два отсортированных массива чисел.",
    requirements: [
      "Оба массива отсортированы по неубыванию и могут быть пустыми. Сохрани все повторы.",
      "Верни новый отсортированный массив. Не меняй a и b.",
      "Реши задачу за O(a.length + b.length) и без повторной сортировки.",
    ],
    starterCode: `function mergeSorted(a, b) {
  // Напиши решение
}`,
    referenceCode: `function mergeSorted(a, b) {
  const result = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }

  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}`,
    explanation: "Сравнивай первые ещё не взятые элементы. Меньший из них идёт следующим в результате. После окончания одного массива просто добавь остаток второго.",
  },
  {
    id: "js-030",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй flattenArray(items). Собери элементы вложенных массивов в один плоский массив.",
    requirements: [
      "Во входных массивах нет пропусков и циклических ссылок. Глубина вложенности — до 100 уровней.",
      "Сохрани порядок. Обычные объекты, строки и null считай отдельными значениями. Массивы не изменяй.",
      "Например, [1, [2, [], [3]], null] превращается в [1, 2, 3, null]. Array.prototype.flat не используй.",
    ],
    starterCode: `function flattenArray(items) {
  // Напиши решение
}`,
    referenceCode: `function flattenArray(items) {
  const result = [];

  function visit(values) {
    for (const value of values) {
      if (Array.isArray(value)) visit(value);
      else result.push(value);
    }
  }

  visit(items);
  return result;
}`,
    explanation: "Обход в глубину раскрывает каждый вложенный массив на его месте. Остальные значения сразу записываются в результат, поэтому порядок сохраняется.",
  },
  {
    id: "js-031",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй groupByKey(items, getKey). Сгруппируй элементы по ключу, который возвращает getKey.",
    requirements: [
      "Верни Map, где ключу соответствует массив элементов этой группы. Вызывай getKey один раз на элемент.",
      "Сохрани порядок первого появления групп и исходный порядок элементов внутри каждой группы.",
      "Ключом может быть любое допустимое значение Map. Не изменяй исходный массив.",
    ],
    starterCode: `function groupByKey(items, getKey) {
  // Напиши решение
}`,
    referenceCode: `function groupByKey(items, getKey) {
  const groups = new Map();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
}`,
    explanation: "Map сохраняет порядок добавления ключей и различает, например, число 1 и строку «1». Элементы добавляются в свои группы по порядку обхода.",
  },
  {
    id: "js-032",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй throttleLeading(fn, interval). Разреши вызов сразу, затем пропускай вызовы до конца интервала.",
    requirements: [
      "Первый вызов выполняет fn сразу и передаёт ей полученные this и аргументы.",
      "Вызовы до конца интервала игнорируй без отложенного выполнения. Новый интервал начинается только при очередном разрешённом вызове.",
      "interval — положительное число миллисекунд. Для разблокировки используй setTimeout. Возвращаемое значение обёртки не проверяется.",
    ],
    starterCode: `function throttleLeading(fn, interval) {
  // Напиши решение
}`,
    referenceCode: `function throttleLeading(fn, interval) {
  let blocked = false;
  return function (...args) {
    if (blocked) return;
    blocked = true;
    setTimeout(() => { blocked = false; }, interval);
    return fn.apply(this, args);
  };
}`,
    explanation: "Таймер только снимает блокировку. Он не вызывает fn. Поэтому серия частых вызовов не порождает отложенного исполнения в конце интервала.",
  },
  {
    id: "js-033",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй retry(run, maxAttempts). Повторяй операцию, пока она не выполнится успешно или не исчерпает попытки.",
    requirements: [
      "maxAttempts — положительное целое число, включая первую попытку. run вызывается без аргументов и может вернуть значение, промис или бросить исключение.",
      "Начинай следующую попытку только после неудачи предыдущей. Задержка между попытками не нужна.",
      "Верни промис с первым успешным результатом. Если все попытки неудачны, отклони промис с причиной последней ошибки.",
    ],
    starterCode: `async function retry(run, maxAttempts) {
  // Напиши решение
}`,
    referenceCode: `async function retry(run, maxAttempts) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (attempt === maxAttempts) throw error;
    }
  }
}`,
    explanation: "await внутри try даёт catch обработать и синхронное исключение, и отклонённый промис. После удачной попытки return завершает цикл.",
  },
  {
    id: "js-034",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй mapWithLimit(items, limit, worker). Обработай массив, ограничив число одновременных операций.",
    requirements: [
      "limit — положительное целое число. Один раз вызови worker(item, index) для каждого элемента плотного массива.",
      "Запускай операции по порядку элементов. Пока есть необработанные элементы, занимай свободное место сразу после завершения любой операции.",
      "Верни промис с результатами в порядке исходного массива. Для [] верни промис с []. Считай, что worker всегда завершается успешно.",
    ],
    starterCode: `async function mapWithLimit(items, limit, worker) {
  // Напиши решение
}`,
    referenceCode: `async function mapWithLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;

  async function takeItems() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }

  const slots = Array.from({ length: Math.min(limit, items.length) }, takeItems);
  await Promise.all(slots);
  return results;
}`,
    explanation: "Запусти до limit независимых циклов. Каждый цикл берёт следующий свободный индекс и ждёт свою операцию. Запись результата по индексу сохраняет порядок даже при разной скорости операций.",
  },
  {
    id: "js-035",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Функция суммирует цены через prices.reduce((sum, price) => sum + price). Что изменить, чтобы для пустого массива она вернула 0?",
    options: [
      { id: "a", text: "Передать 0 вторым аргументом в reduce" },
      { id: "b", text: "Задать sum = 0 в параметрах функции обратного вызова" },
      { id: "c", text: "Добавить ?? 0 после вызова reduce" },
      { id: "d", text: "Вызвать reduceRight с той же функцией" },
    ],
    correctOptionId: "a",
    explanation: "Начальное значение 0 используется как аккумулятор до первого элемента. Если массив пуст, reduce вернёт аккумулятор без вызова функции. Без начального значения reduce на пустом массиве бросает TypeError.",
  },
  {
    id: "js-036",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что напечатает console.log при сравнении числа и строки?",
    code: `const quantity = 0;
const input = "0";

console.log(quantity == input, quantity === input);`,
    options: [
      { id: "a", text: "true true" },
      { id: "b", text: "false false" },
      { id: "c", text: "true false" },
      { id: "d", text: "false true" },
    ],
    correctOptionId: "c",
    explanation: "При == строка «0» приводится к числу 0. Оператор === не выполняет такое преобразование, поэтому число и строка считаются разными.",
  },
  {
    id: "js-037",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что напечатает этот код, если в настройках нет объекта profile?",
    code: `const settings = {};
console.log(settings.profile?.name);`,
    options: [
      { id: "a", text: "null" },
      { id: "b", text: "Возникнет TypeError" },
      { id: "c", text: "false" },
      { id: "d", text: "undefined" },
    ],
    correctOptionId: "d",
    explanation: "Оператор ?. проверяет значение слева. Здесь settings.profile равно undefined, поэтому чтение name пропускается и выражение возвращает undefined.",
  },
  {
    id: "js-038",
    topicId: "javascript",
    type: "code-output",
    prompt: "Как JSON.stringify обработает undefined в объекте и массиве?",
    code: `const payload = { name: undefined, tags: [undefined] };
console.log(JSON.stringify(payload));`,
    options: [
      { id: "a", text: "{\"name\":null,\"tags\":[null]}" },
      { id: "b", text: "{\"tags\":[null]}" },
      { id: "c", text: "{\"tags\":[]}" },
      { id: "d", text: "{\"name\":\"undefined\",\"tags\":[\"undefined\"]}" },
    ],
    correctOptionId: "b",
    explanation: "Поле объекта со значением undefined пропускается. В массиве на месте undefined записывается null, поэтому позиции элементов сохраняются.",
  },
  {
    id: "js-039",
    topicId: "javascript",
    type: "long-answer",
    prompt: "После const names = await users.map(async user => loadName(user.id)) в names лежат промисы. Почему и как получить массив имён в исходном порядке, если все операции успешны?",
    referenceAnswer: "map синхронно собирает возвращаемые значения. Вызов async-функции возвращает промис, поэтому результат map — массив промисов. Нужно передать массив в Promise.all и дождаться результата: await Promise.all(users.map(user => loadName(user.id))).",
    explanation: "await ждёт промис или thenable. Обычный массив он возвращает целиком. Promise.all ждёт промисы из массива и выдаёт значения в исходном порядке, даже если вызовы завершились в другом порядке.",
  },
  {
    id: "js-040",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет console.log после удаления части массива через splice?",
    code: `const items = ["a", "b", "c", "d"];
const removed = items.splice(1, 2);

console.log(items.join("-"), removed.join("-"));`,
    options: [
      { id: "a", text: "a-b-c-d b-c" },
      { id: "b", text: "a-b d-c" },
      { id: "c", text: "b-c a-d" },
      { id: "d", text: "a-d b-c" },
    ],
    correctOptionId: "d",
    explanation: "splice(1, 2) удаляет два элемента начиная с индекса 1 и возвращает их. Исходный массив становится [«a», «d»], а удалённые элементы идут в исходном порядке: [«b», «c»].",
  },
  {
    id: "js-041",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй memoizeOne(fn). Обёртка должна запоминать результат только последнего успешного вызова.",
    requirements: [
      "Повторно верни сохранённый результат, если this и все аргументы совпадают с последним успешным вызовом по Object.is. Число аргументов тоже должно совпасть.",
      "При промахе вызови fn с тем же this и аргументами и запомни результат. Значение undefined тоже можно кешировать.",
      "Если fn бросает ошибку, пробрось её и сохрани предыдущую запись.",
    ],
    starterCode: `function memoizeOne(fn) {
  "use strict";
  // Твой код
}`,
    referenceCode: `function memoizeOne(fn) {
  "use strict";
  let lastCall;

  return function (...args) {
    if (lastCall && Object.is(lastCall.receiver, this) &&
        args.length === lastCall.args.length &&
        args.every((arg, index) => Object.is(arg, lastCall.args[index]))) {
      return lastCall.value;
    }

    const value = fn.apply(this, args);
    lastCall = { receiver: this, args, value };
    return value;
  };
}`,
    explanation: "Одна запись хранит контекст, аргументы и возвращённое значение. Запись заменяется только после успешного вызова fn. Сравнение по Object.is различает +0 и −0 и считает NaN совпадающим с NaN.",
  },
  {
    id: "js-042",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй buildCommentTree(comments). Преврати плоский массив комментариев в дерево.",
    requirements: [
      "У комментария есть уникальный числовой id, строка text и parentId. У корневого комментария parentId равен null. Все родители существуют, циклов нет.",
      "Верни массив корневых комментариев. Скопируй поля каждого комментария и добавь children — массив его прямых потомков.",
      "Сохрани исходный порядок корней и порядок детей у каждого родителя. Ребёнок может стоять в исходном массиве раньше родителя.",
      "Не изменяй исходный массив и его объекты. Для пустого массива верни [].",
    ],
    starterCode: `function buildCommentTree(comments) {
  // Твой код
}`,
    referenceCode: `function buildCommentTree(comments) {
  const nodes = new Map(
    comments.map((comment) => [comment.id, { ...comment, children: [] }])
  );
  const roots = [];

  for (const { id, parentId } of comments) {
    const node = nodes.get(id);
    if (parentId === null) roots.push(node);
    else nodes.get(parentId).children.push(node);
  }

  return roots;
}`,
    explanation: "Первый проход создаёт все узлы, второй связывает детей с родителями по id. Порядок добавления сохраняет порядок исходного массива. Нужны два прохода и O(n) дополнительной памяти.",
  },
  {
    id: "js-043",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй createEmitter(). Он должен возвращать объект с методами on(event, listener) и emit(event, ...args).",
    requirements: [
      "on подписывает функцию на событие со строковым именем и возвращает функцию отписки. Повторный вызов отписки ничего не меняет.",
      "emit вызывает обработчики в порядке подписки и передаёт им ...args. Событие без подписчиков ничего не делает.",
      "Две подписки одной функции считаются отдельными. Отписка удаляет только свою подписку.",
      "Если подписки изменились внутри обработчика, это повлияет только на следующие вызовы emit. Текущий вызов использует список на момент начала.",
    ],
    starterCode: `function createEmitter() {
  // Твой код
}`,
    referenceCode: `function createEmitter() {
  const subscriptions = new Map();

  return {
    on(event, listener) {
      let handlers = subscriptions.get(event);
      if (!handlers) {
        handlers = new Set();
        subscriptions.set(event, handlers);
      }

      const handler = (...args) => listener(...args);
      handlers.add(handler);

      return () => {
        if (handlers.delete(handler) && handlers.size === 0) {
          subscriptions.delete(event);
        }
      };
    },
    emit(event, ...args) {
      for (const handler of [...(subscriptions.get(event) ?? [])]) {
        handler(...args);
      }
    },
  };
}`,
    explanation: "Отдельная обёртка хранит каждую подписку, даже если исходный обработчик один и тот же. Перед рассылкой список копируется, чтобы добавление и удаление подписок не меняло текущий обход.",
  },
  {
    id: "js-044",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Запрос обёрнут в Promise.race с таймером, который отклоняет промис через секунду. Таймер сработал первым. Остановится ли исходный fetch и как его действительно отменить?",
    referenceAnswer: "Promise.race завершится с ошибкой таймера, но исходный fetch может продолжиться. Нужно передать fetch сигнал AbortController и при достижении таймаута вызвать controller.abort(). Если запрос завершился раньше, таймер стоит очистить.",
    explanation: "Promise.race выбирает промис, который первым завершился, но не управляет работой остальных. Для отмены нужен механизм самой операции. У fetch для этого есть AbortSignal.",
  },
  {
    id: "js-045",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет функция при чтении переменных за пределами блока if?",
    code: `function demo() {
  if (true) {
    var first = "видно";
    let second = "в блоке";
  }

  console.log(first, typeof second);
}

demo();`,
    options: [
      { id: "a", text: "видно undefined" },
      { id: "b", text: "видно string" },
      { id: "c", text: "undefined undefined" },
      { id: "d", text: "Возникнет ReferenceError" },
    ],
    correctOptionId: "a",
    explanation: "var внутри if имеет область видимости всей функции. let ограничен блоком if. Снаружи имя second не разрешается, и typeof для необъявленного имени возвращает строку «undefined».",
  },
  {
    id: "js-046",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какое значение вернёт read(), когда return есть и в try, и в finally?",
    code: `function read() {
  try {
    return "из try";
  } finally {
    return "из finally";
  }
}

console.log(read());`,
    options: [
      { id: "a", text: "из try" },
      { id: "b", text: "из finally" },
      { id: "c", text: "undefined" },
      { id: "d", text: "Возникнет SyntaxError" },
    ],
    correctOptionId: "b",
    explanation: "Блок finally выполняется перед выходом из try. Если в finally есть свой return, он заменяет уже подготовленный результат. Если finally завершится обычным образом, сохранится результат из try.",
  },
  {
    id: "js-047",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что выведет передача parseInt напрямую в map?",
    code: `const result = ["10", "10", "10"].map(parseInt);
console.log(result.join(" "));`,
    options: [
      { id: "a", text: "10 10 10" },
      { id: "b", text: "10 NaN 10" },
      { id: "c", text: "10 NaN 2" },
      { id: "d", text: "10 10 2" },
    ],
    correctOptionId: "c",
    explanation: "map передаёт в функцию значение и индекс. parseInt принимает индекс за основание. Основание 0 даёт обычный разбор «10», основание 1 недопустимо, а «10» в двоичной системе равно 2. Для десятичного разбора используй text => parseInt(text, 10).",
  },
  {
    id: "js-048",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что напечатают Number и две проверки на конечное число для пустого текстового поля?",
    code: `const input = "  ";
console.log(Number(input), Number.isFinite(input), Number.isFinite(Number(input)));`,
    options: [
      { id: "a", text: "NaN false false" },
      { id: "b", text: "0 true true" },
      { id: "c", text: "NaN true false" },
      { id: "d", text: "0 false true" },
    ],
    correctOptionId: "d",
    explanation: "Number превращает строку из одних пробелов в 0. Number.isFinite принимает конечные числа без преобразования, поэтому строка даёт false, а 0 — true. Если пустой ввод недопустим, проверяй его перед преобразованием.",
  },
  {
    id: "js-049",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Модуль экспортирует let count и функцию increment(), которая обновляет count. Другой ES-модуль импортирует оба имени. Что он прочитает из count после вызова increment()? Может ли импортирующий модуль сам присвоить count новое значение?",
    referenceAnswer: "Он прочитает обновлённое значение. Импорт связывает имя с актуальным значением из модуля-источника. Присваивать напрямую импортированной переменной нельзя. Обновление делает сам экспортирующий модуль, например через increment().",
    explanation: "Именованный импорт — живая связь с экспортом. Если сделать отдельную копию const saved = count, переменная saved будет содержать значение на момент этого присваивания.",
  },
  {
    id: "js-050",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Проверка 0.1 + 0.2 === 0.3 вернула false. Почему и как складывать цены, заданные с точностью до копейки?",
    referenceAnswer: "Тип Number хранит двоичные числа с плавающей точкой. Некоторые десятичные дроби представимы только приближённо. Для цен фиксированной точности храни и складывай целое число копеек в пределах диапазона безопасных целых, а форматирование делай при выводе.",
    explanation: "Ошибка возникает из-за представления чисел, а не из-за оператора сравнения. При чтении денежных десятичных строк сначала разбирай целую и дробную часть или используй десятичную арифметику.",
  },
  {
    id: "js-051",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что окажется в объекте после Object.fromEntries, если ключ встретился дважды?",
    code: `const sizes = Object.fromEntries([
  ["card", 10],
  ["modal", 20],
  ["card", 30],
]);

console.log(sizes.card, sizes.modal);`,
    options: [
      { id: "a", text: "10 20" },
      { id: "b", text: "30 20" },
      { id: "c", text: "30 undefined" },
      { id: "d", text: "Возникнет TypeError" },
    ],
    correctOptionId: "b",
    explanation: "Object.fromEntries обходит пары по порядку. Повторная запись ключа card заменяет его значение на 30. Значение modal остаётся 20.",
  },
  {
    id: "js-052",
    topicId: "javascript",
    type: "code-output",
    prompt: "Сколько раз map вызовет функцию для массива, созданного как Array(3)?",
    code: `let calls = 0;
const numbers = Array(3).map(() => ++calls);

console.log(calls, numbers.length);`,
    options: [
      { id: "a", text: "0 0" },
      { id: "b", text: "3 3" },
      { id: "c", text: "0 3" },
      { id: "d", text: "1 3" },
    ],
    correctOptionId: "c",
    explanation: "Array(3) создаёт массив длины 3 с пустыми позициями. map пропускает позиции без элементов и сохраняет длину. Чтобы сразу вычислить три элемента, подойдёт Array.from({ length: 3 }, (_, index) => index).",
  },
  {
    id: "js-053",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Кнопку «Отправить» включают по условию rows.every(row => row.valid). Почему она активна при пустом rows и как потребовать хотя бы одну строку?",
    referenceAnswer: "every возвращает true для пустого массива, потому что ни один элемент не нарушил условие. Добавь явную проверку rows.length > 0 && rows.every(row => row.valid).",
    explanation: "every проверяет, что все переданные элементы подходят. some проверяет наличие хотя бы одного подходящего элемента. Подмена every на some разрешила бы отправку с частью невалидных строк.",
  },
  {
    id: "js-054",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Пользователь видит одинаковую букву «й» в двух строках. В одной строке она записана отдельным символом, в другой — через «и» и комбинируемый знак. Почему строки могут не совпасть и как подготовить их к сравнению?",
    referenceAnswer: "JavaScript сравнивает последовательности кодовых единиц. Визуально одинаковая буква может иметь разные последовательности. Нормализуй обе строки через normalize(\"NFC\"), затем сравни результат.",
    explanation: "NFC приводит канонически эквивалентные последовательности к единому виду там, где это предусмотрено Unicode. Сравнение регистра или превращение разных букв в одну — отдельные правила поиска.",
  },
  {
    id: "js-055",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Нужно передать метод cart.add как callback. Метод читает this.items. Как заранее связать его с cart, сохранив передачу аргументов при будущем вызове?",
    options: [
      { id: "a", text: "Передать cart.add.bind(cart)" },
      { id: "b", text: "Передать cart.add.call(cart)" },
      { id: "c", text: "Передать cart.add.apply(cart, [])" },
      { id: "d", text: "Сохранить метод как const add = cart.add и передать add" },
    ],
    correctOptionId: "a",
    explanation: "bind возвращает новую вызываемую функцию с закреплённым this. call и apply запускают метод сразу. Сохранение обычного метода в отдельную переменную не привязывает исходный объект.",
  },
  {
    id: "js-056",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Три зеркала возвращают один и тот же файл. Нужно взять первый успешный результат, даже если самое быстрое зеркало сразу ответило ошибкой. Какой метод использовать?",
    options: [
      { id: "a", text: "Promise.race" },
      { id: "b", text: "Promise.all" },
      { id: "c", text: "Promise.any" },
      { id: "d", text: "Promise.allSettled" },
    ],
    correctOptionId: "c",
    explanation: "Promise.any выполняется при первом успешном результате. AggregateError возникает только если все входные промисы отклонились. Promise.race реагирует на первое завершение, в том числе на отказ.",
  },
  {
    id: "js-057",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что получит then после того, как catch обработает ошибку и вернёт запасное значение?",
    code: `Promise.reject(new Error("нет файла"))
  .catch(() => "копия")
  .then((value) => console.log(value));`,
    options: [
      { id: "a", text: "нет файла" },
      { id: "b", text: "копия" },
      { id: "c", text: "undefined" },
      { id: "d", text: "Обработчик then не выполнится" },
    ],
    correctOptionId: "b",
    explanation: "Обычный возврат из catch переводит продолжение цепочки в успешное состояние с возвращённым значением. Если бы catch выбросил ошибку или вернул отклонённый промис, последующий обработчик успеха пропустился бы.",
  },
  {
    id: "js-058",
    topicId: "javascript",
    type: "long-answer",
    prompt: "В объекте есть Date и ссылка на него самого. Нужно создать независимую копию, сохранив дату и циклическую ссылку. Какой встроенный способ подходит?",
    referenceAnswer: "Используй structuredClone(value). Он создаст новый объект, скопирует Date и восстановит цикл так, чтобы ссылка в копии указывала на копию.",
    explanation: "JSON.stringify не поддерживает циклические ссылки. Дата при обычной JSON-сериализации становится строкой. structuredClone подходит для поддерживаемых типов данных, но не клонирует функции и DOM-узлы.",
  },
  {
    id: "js-059",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Нужно связать временные метаданные с объектами так, чтобы ключ в хранилище сам по себе не удерживал объект в памяти. Перебирать ключи не нужно. Что выбрать?",
    options: [
      { id: "a", text: "Map" },
      { id: "b", text: "Обычный объект" },
      { id: "c", text: "WeakMap" },
      { id: "d", text: "Set" },
    ],
    correctOptionId: "c",
    explanation: "WeakMap позволяет связать значение с объектом, не препятствуя сборке ключа сборщиком мусора. У WeakMap нет обычного перебора ключей и предсказуемого момента удаления записи.",
  },
  {
    id: "js-060",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что вернут два вызова next() у этого генератора?",
    code: `function* ids() {
  yield 7;
  return 9;
}

const iterator = ids();
const first = iterator.next();
const second = iterator.next();
console.log(first.value, first.done, second.value, second.done);`,
    options: [
      { id: "a", text: "7 false 9 true" },
      { id: "b", text: "7 true 9 false" },
      { id: "c", text: "7 false undefined true" },
      { id: "d", text: "9 false 7 true" },
    ],
    correctOptionId: "a",
    explanation: "yield приостанавливает генератор с done: false. Следующий next продолжает выполнение до return. У результата завершения done: true, а value содержит возвращённое значение.",
  },
  {
    id: "js-061",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Очередь задач хранится в массиве, и для каждого извлечения вызывается shift(). Как сделать последовательное извлечение без сдвига остальных элементов после каждой операции?",
    referenceAnswer: "Храни индекс первого необработанного элемента. Добавляй новые задачи через push, а при извлечении читай элемент по индексу и увеличивай индекс. Освобождай использованные ссылки, а массив периодически уплотняй или используй кольцевой буфер.",
    explanation: "Индекс позволяет читать первый элемент очереди без перенумерации хвоста. Обнуление обработанных ячеек освобождает ссылки, а уплотнение ограничивает размер массива при длительной работе.",
  },
  {
    id: "js-062",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй isAnagram(first, second). Проверь, состоят ли две строки из одинаковых букв с одинаковым числом повторов.",
    requirements: [
      "Строки содержат только строчные латинские буквы от a до z.",
      "Верни true, если из букв first можно составить second, иначе false.",
      "Порядок букв может различаться. Две пустые строки считаются анаграммами.",
    ],
    starterCode: `function isAnagram(first, second) {
  // Твой код
}`,
    referenceCode: `function isAnagram(first, second) {
  if (first.length !== second.length) return false;

  const counts = new Map();
  for (const letter of first) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }

  for (const letter of second) {
    const count = counts.get(letter) ?? 0;
    if (count === 0) return false;
    counts.set(letter, count - 1);
  }

  return true;
}`,
    explanation: "Подсчитай каждую букву первой строки и расходуй по одному совпадению для второй. При одинаковой длине исчерпание счётчика раньше конца сразу доказывает, что строки различаются.",
  },
  {
    id: "js-063",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй longestUniqueSubstring(text). Верни длину самой длинной непрерывной подстроки без повторяющихся букв.",
    requirements: [
      "text состоит из строчных латинских букв от a до z.",
      "Для «abba» верни 2, для «pwwkew» — 3, для пустой строки — 0.",
      "Верни только число. Буквы подстроки должны идти подряд.",
    ],
    starterCode: `function longestUniqueSubstring(text) {
  // Твой код
}`,
    referenceCode: `function longestUniqueSubstring(text) {
  const lastIndex = new Map();
  let left = 0;
  let longest = 0;

  for (let right = 0; right < text.length; right++) {
    const letter = text[right];
    left = Math.max(left, (lastIndex.get(letter) ?? -1) + 1);
    lastIndex.set(letter, right);
    longest = Math.max(longest, right - left + 1);
  }

  return longest;
}`,
    explanation: "Скользящее окно хранит непрерывный участок без повторов. При повторе сдвигай левую границу за предыдущее вхождение, если оно ещё внутри окна. Граница движется только вперёд.",
  },
  {
    id: "js-064",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй mergeIntervals(intervals). Объедини пересекающиеся и соприкасающиеся отрезки.",
    requirements: [
      "Каждый отрезок задан парой целых [start, end], где start <= end. Вход может быть не отсортирован.",
      "Отрезки [1, 3] и [3, 5] объединяются в [1, 5]. Отрезки [1, 3] и [4, 5] остаются отдельными.",
      "Верни новый массив отрезков в порядке возрастания начала. Исходный массив и его пары должны остаться прежними.",
    ],
    starterCode: `function mergeIntervals(intervals) {
  // Твой код
}`,
    referenceCode: `function mergeIntervals(intervals) {
  const ordered = [...intervals].sort((left, right) => left[0] - right[0]);
  const merged = [];

  for (const [start, end] of ordered) {
    const previous = merged.at(-1);
    if (previous && start <= previous[1]) {
      previous[1] = Math.max(previous[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  return merged;
}`,
    explanation: "После сортировки по началу достаточно сравнивать следующий отрезок с последним объединённым. Новый правый край — максимум двух концов, поэтому вложенный отрезок не сокращает внешний.",
  },
  {
    id: "js-065",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй compose(functions). Из массива функций построй одну функцию, которая применяет их справа налево.",
    requirements: [
      "Каждая функция принимает одно значение и синхронно возвращает результат для следующей функции.",
      "compose([double, addOne])(3) должно дать 8, если double умножает на 2, а addOne прибавляет 1.",
      "При создании обёртки функции ещё не вызываются. Каждый вызов обёртки начинает обработку с переданного значения.",
      "Для пустого массива обёртка возвращает значение без изменений. Не меняй исходный массив.",
    ],
    starterCode: `function compose(functions) {
  // Твой код
}`,
    referenceCode: `function compose(functions) {
  return (value) => functions.reduceRight((result, apply) => apply(result), value);
}`,
    explanation: "reduceRight начинает справа и передаёт результат каждой функции следующей слева. Переданное значение служит начальным аккумулятором, поэтому пустой список даёт функцию тождества.",
  },
  {
    id: "js-066",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй promisifyNode(fn). Преврати функцию с завершающим callback(error, value) в функцию, возвращающую промис.",
    requirements: [
      "Передай исходные аргументы и callback последним аргументом. Сохрани this при вызове fn.",
      "При null или undefined в error выполни промис со значением value. Иначе отклони его с переданной ошибкой.",
      "Если fn бросает исключение до вызова callback, промис должен отклониться с этим исключением.",
    ],
    starterCode: `function promisifyNode(fn) {
  "use strict";
  // Твой код
}`,
    referenceCode: `function promisifyNode(fn) {
  "use strict";

  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (error, value) => {
        if (error === null || error === undefined) resolve(value);
        else reject(error);
      });
    });
  };
}`,
    explanation: "Добавленный callback связывает результат исходной функции с resolve или reject. Синхронное исключение внутри исполнителя new Promise автоматически превращается в отклонение.",
  },
  {
    id: "js-067",
    topicId: "javascript",
    type: "code-task",
    prompt: "Реализуй createLRUCache(capacity). Кеш ограниченного размера должен удалять ключ, которым дольше всего не пользовались.",
    requirements: [
      "capacity — положительное целое число. Ключи — строки, значения могут быть любыми, кроме undefined.",
      "Верни объект с get(key) и set(key, value). get отсутствующего ключа возвращает undefined.",
      "Успешный get и любой set делают ключ самым недавно использованным. set существующего ключа обновляет значение без добавления записи.",
      "Если после вставки записей больше capacity, удали наименее недавно использованную.",
    ],
    starterCode: `function createLRUCache(capacity) {
  // Твой код
}`,
    referenceCode: `function createLRUCache(capacity) {
  const entries = new Map();

  return {
    get(key) {
      if (!entries.has(key)) return undefined;

      const value = entries.get(key);
      entries.delete(key);
      entries.set(key, value);
      return value;
    },
    set(key, value) {
      entries.delete(key);
      entries.set(key, value);

      if (entries.size > capacity) {
        entries.delete(entries.keys().next().value);
      }
    },
  };
}`,
    explanation: "Map обходит ключи в порядке вставки. Чтобы перенести существующий ключ в конец, удали и вставь его снова. При переполнении первый ключ будет самым старым по использованию.",
  },
];
