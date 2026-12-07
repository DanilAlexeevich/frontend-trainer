import type { Question } from "../../types/index.ts";

export const javascriptQuestions: Question[] = [
  {
    id: "js-007",
    topicId: "javascript",
    type: "code-output",
    prompt: "Как изменится this, если вызвать метод через объект, а затем вызвать ту же функцию отдельно? Что выведет код?",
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
    prompt: "Что копирует оператор spread у объекта с вложенными данными? Какие значения останутся в original после изменений в copy?",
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
    prompt: "Что произойдёт при вызове typeof для переменной let до её объявления в том же блоке?",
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
    prompt: "Как с помощью try/catch обработать ошибку асинхронной функции save(), если она возвращает отклонённый промис?",
    referenceAnswer: "В асинхронной функции нужно написать await save() внутри try. Если промис отклонится, в точке await возникнет исключение и управление перейдёт в catch.",
    explanation: "Вызов save() сам по себе вернёт промис. Если не дождаться его внутри try, более позднее отклонение не попадёт в этот catch. Синхронное исключение при самом вызове catch перехватит.",
  },
  {
    id: "js-012",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какое значение получит следующий then, если предыдущий обработчик вычислил результат, но ничего не вернул?",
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
    prompt: "Как найти общие элементы двух массивов быстрее, чем искать каждый элемент первого массива через includes во втором? Оцени время работы обоих подходов, если длины массивов — n и m.",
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
    prompt: "Что выведет код, если сохранённая громкость равна нулю? Сравни, как операторы || и ?? выбирают значение по умолчанию.",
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
    prompt: "Каким методом массива можно из списка товаров получить их названия в исходном порядке?",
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
    prompt: "Как дождаться завершения всех промисов и узнать результат каждого, даже если некоторые завершились ошибкой?",
    referenceAnswer: "Передать промисы в Promise.allSettled. Когда все завершатся, метод вернёт результаты в порядке входного списка. У результата со статусом fulfilled есть поле value, а со статусом rejected — поле reason.",
    explanation: "Promise.all отклонит общий промис при первой ошибке. Уже запущенные запросы продолжат выполняться, но общего массива с их вердиктами Promise.all не даст.",
  },
  {
    id: "js-080",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем стрелочная функция отличается от обычной функции при работе с this?",
    referenceAnswer: "Стрелочная функция берёт this из внешней области. У обычной функции значение this зависит от способа вызова.",
    explanation: "Например, стрелочный колбэк внутри метода может использовать this этого метода. Вызов call или bind не задаст стрелочной функции другое this.",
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
    prompt: "Как Map сравнивает объекты, которые используются как ключи? Можно ли сохранить отдельные значения для двух объектов с одинаковыми полями?",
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
    id: "js-081",
    topicId: "javascript",
    type: "code-task",
    language: "js",
    prompt: "Реализуй isPalindrome(text). Проверь, читается ли слово одинаково слева направо и справа налево.",
    requirements: [
      "На входе строка из латинских букв. При сравнении игнорируй регистр и верни true или false.",
      "Пустую строку и слово из одной буквы считай палиндромами. Например, для 'Level' ответ true, для 'hello' — false.",
    ],
    starterCode: `function isPalindrome(text) {
  // Напиши решение
}`,
    referenceCode: `function isPalindrome(text) {
  const word = text.toLowerCase();
  return word === word.split("").reverse().join("");
}`,
    explanation: "Приведи буквы к одному регистру и сравни слово с его перевёрнутой копией. Другой вариант — сравнивать буквы с двух концов к середине.",
  },
  {
    id: "js-035",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Что передать в reduce при подсчёте суммы, чтобы пустой массив цен давал 0?",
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
    prompt: "Что возвращает map, если передать в него async-функцию? Как дождаться результатов всех вызовов и получить их в исходном порядке?",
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
    id: "js-082",
    topicId: "javascript",
    type: "code-task",
    language: "js",
    prompt: "Реализуй countWords(words). Подсчитай, сколько раз каждое слово встречается в массиве.",
    requirements: [
      "На входе массив строк. Сравнивай слова с учётом регистра.",
      "Верни Map, где ключ — слово, а значение — число его появлений. Для [] верни пустую Map.",
    ],
    starterCode: `function countWords(words) {
  // Напиши решение
}`,
    referenceCode: `function countWords(words) {
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`,
    explanation: "За один проход обновляй счётчик соответствующего слова. Map позволяет одинаково обрабатывать любые строковые ключи.",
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
    id: "js-083",
    topicId: "javascript",
    type: "code-task",
    language: "js",
    prompt: "Реализуй firstUnique(text). Найди первую букву строки, которая встречается в ней ровно один раз.",
    requirements: [
      "На входе строка из строчных латинских букв. Верни саму букву, а если такой нет — null.",
      "Например, для 'swiss' верни 'w'.",
    ],
    starterCode: `function firstUnique(text) {
  // Напиши решение
}`,
    referenceCode: `function firstUnique(text) {
  const counts = new Map();
  for (const letter of text) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  for (const letter of text) {
    if (counts.get(letter) === 1) return letter;
  }
  return null;
}`,
    explanation: "Первый проход считает частоты. Во втором проходе проверь буквы в исходном порядке и остановись на первой с частотой один.",
  },
  {
    id: "js-078",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем отличается последовательное ожидание двух независимых запросов от их параллельного запуска с Promise.all?",
    referenceAnswer: "Если второй запрос запустить после await первого, его начало будет отложено. Можно сначала запустить оба и передать их промисы в Promise.all. Результаты придут в порядке исходного массива, а отклонение одного промиса отклонит общий промис.",
    explanation: "Promise.all сам не запускает функции. Вызовы fetch или других функций создают операции, а Promise.all ожидает их результаты.",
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
    id: "js-068",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Какие значения считаются ложными в условиях JavaScript? Считаются ли пустой массив и пустой объект ложными?",
    referenceAnswer: "К ложным относятся false, 0 (включая -0), 0n, пустая строка, null, undefined и NaN. Пустые массив и объект истинны.",
    explanation: "Например, if ([]) выполнит ветку. Чтобы проверить, пуст ли массив, нужно проверить его length.",
  },
  {
    id: "js-069",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Чем map отличается от forEach? Какой метод выбрать, если нужен новый массив результатов?",
    options: [
      { id: "a", text: "forEach возвращает массив результатов, а map меняет исходный массив" },
      { id: "b", text: "Оба метода возвращают только последний результат" },
      { id: "c", text: "map возвращает новый массив результатов, forEach выполняет колбэк для элементов и возвращает undefined" },
      { id: "d", text: "map предназначен только для чисел, а forEach — для строк" },
    ],
    correctOptionId: "c",
    explanation: "Например, для массива цен после скидки удобен map. Для простого вывода каждой цены в консоль можно использовать forEach.",
  },
  {
    id: "js-070",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как надёжно проверить, что значение является массивом?",
    options: [
      { id: "a", text: "Array.isArray(value)" },
      { id: "b", text: "typeof value === 'array'" },
      { id: "c", text: "typeof value === 'object'" },
      { id: "d", text: "Boolean(value.length)" },
    ],
    correctOptionId: "a",
    explanation: "Массив — разновидность объекта, поэтому typeof для него вернёт 'object'. Array.isArray отличает массивы от обычных объектов.",
  },
  {
    id: "js-071",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем именованный экспорт ES-модуля отличается от экспорта по умолчанию? Как выглядит импорт в каждом случае?",
    referenceAnswer: "Именованные экспорты импортируют по именам в фигурных скобках, при необходимости используя as. У модуля может быть один экспорт по умолчанию, при импорте его локальное имя выбирают без фигурных скобок.",
    explanation: "Например, import Button from './Button.js' получает экспорт по умолчанию, а import { formatDate } from './dates.js' — именованный.",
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
    id: "js-072",
    topicId: "javascript",
    type: "code-output",
    prompt: "Какие значения выведет код для отсутствующего свойства и для явно заданного пустого значения?",
    language: "js",
    code: `const user = { city: null };
console.log(user.name, user.city);`,
    options: [
      { id: "a", text: "null null" },
      { id: "b", text: "undefined null" },
      { id: "c", text: "undefined undefined" },
      { id: "d", text: "null undefined" },
    ],
    correctOptionId: "b",
    explanation: "У объекта нет свойства name, поэтому чтение даёт undefined. Свойство city существует и содержит null.",
  },
  {
    id: "js-073",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что вернёт find, если условию подходят несколько элементов массива?",
    language: "js",
    code: `const numbers = [3, 8, 4, 9];
console.log(numbers.find(n => n % 2 === 0));`,
    options: [
      { id: "a", text: "1" },
      { id: "b", text: "[8, 4]" },
      { id: "c", text: "8" },
      { id: "d", text: "4" },
    ],
    correctOptionId: "c",
    explanation: "find возвращает первый подходящий элемент в порядке обхода. Для индекса первого совпадения есть findIndex, а для всех подходящих элементов — filter.",
  },
  {
    id: "js-053",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Что вернёт every() для пустого массива и почему? Как проверить, что в списке есть хотя бы одна строка и все строки прошли проверку?",
    referenceAnswer: "every возвращает true для пустого массива, потому что ни один элемент не нарушил условие. Добавь явную проверку rows.length > 0 && rows.every(row => row.valid).",
    explanation: "every проверяет, что все переданные элементы подходят. some проверяет наличие хотя бы одного подходящего элемента. Подмена every на some разрешила бы отправку с частью невалидных строк.",
  },
  {
    id: "js-074",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем примитивные значения отличаются от объектов при присваивании и передаче в функцию?",
    referenceAnswer: "В JavaScript аргументы и присваиваемые значения передаются по значению. У примитивов копируется само значение, у объектов копируется ссылка, поэтому две переменные могут указывать на один объект.",
    explanation: "Изменение поля через одну ссылку видно через другую. Переприсваивание параметра функции новому объекту не меняет переменную вызывающего кода.",
  },
  {
    id: "js-055",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как передать метод cart.add в качестве колбэка и сохранить объект cart в качестве this при последующем вызове?",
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
    id: "js-079",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Какие состояния может иметь промис в JavaScript?",
    options: [
      { id: "a", text: "started, paused и stopped" },
      { id: "b", text: "created и resolved, без отдельного состояния ошибки" },
      { id: "c", text: "pending, fulfilled и rejected" },
      { id: "d", text: "sync, async и deferred" },
    ],
    correctOptionId: "c",
    explanation: "Пока результат неизвестен, промис находится в состоянии pending. После успешного завершения или отклонения его итоговое состояние уже не меняется.",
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
    prompt: "Как сделать глубокую копию объекта встроенными средствами JavaScript, если в нём встречаются даты и циклические ссылки?",
    referenceAnswer: "Используй structuredClone(value). Он создаст новый объект, скопирует Date и восстановит цикл так, чтобы ссылка в копии указывала на копию.",
    explanation: "JSON.stringify не поддерживает циклические ссылки. Дата при обычной JSON-сериализации становится строкой. structuredClone подходит для поддерживаемых типов данных, но не клонирует функции и DOM-узлы.",
  },
  {
    id: "js-075",
    topicId: "javascript",
    type: "single-choice",
    prompt: "Как JavaScript ищет свойство объекта, если у самого объекта такого свойства нет?",
    options: [
      { id: "a", text: "Ищет свойство только в глобальном объекте" },
      { id: "b", text: "Сразу выбрасывает ReferenceError" },
      { id: "c", text: "Переходит по цепочке прототипов, пока не найдёт свойство или не дойдёт до null" },
      { id: "d", text: "Добавляет отсутствующее свойство со значением null" },
    ],
    correctOptionId: "c",
    explanation: "Поэтому массив получает методы вроде map из Array.prototype. Собственное свойство с тем же именем перекроет унаследованное.",
  },
  {
    id: "js-076",
    topicId: "javascript",
    type: "code-output",
    prompt: "Что будет выведено при вызове функции без return?",
    language: "js",
    code: `function total(a, b) {
  const sum = a + b;
}
console.log(total(2, 3));`,
    options: [
      { id: "a", text: "5" },
      { id: "b", text: "null" },
      { id: "c", text: "undefined" },
      { id: "d", text: "NaN" },
    ],
    correctOptionId: "c",
    explanation: "Локальная переменная sum получает число 5. Чтобы передать его вызывающему коду, нужно написать return sum.",
  },
  {
    id: "js-077",
    topicId: "javascript",
    type: "long-answer",
    prompt: "Чем стек отличается от очереди? Приведи по одному примеру использования.",
    referenceAnswer: "В стеке первым извлекают последний добавленный элемент (LIFO), в очереди — самый ранний из оставшихся (FIFO). Стек подходит для истории отмены действий, очередь — для обработки заявок по порядку.",
    explanation: "Для стека на массиве подходят push и pop. При выборе структуры для очереди важно учитывать, как часто элементы извлекают из начала.",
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
    id: "js-084",
    topicId: "javascript",
    type: "code-task",
    language: "js",
    prompt: "Реализуй sumCart(items). Посчитай стоимость корзины с учётом количества каждого товара.",
    requirements: [
      "Каждый элемент имеет целочисленные поля price (цена в копейках) и quantity (количество), оба неотрицательные.",
      "Верни сумму в копейках. У пустой корзины сумма 0. Все суммы помещаются в безопасное целое число.",
    ],
    starterCode: `function sumCart(items) {
  // Напиши решение
}`,
    referenceCode: `function sumCart(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}`,
    explanation: "Стоимость каждой позиции равна цене, умноженной на количество. При сложении целых копеек не нужно округлять промежуточные суммы.",
  },
  {
    id: "js-085",
    topicId: "javascript",
    type: "code-task",
    language: "js",
    prompt: "Реализуй uniqueById(items). Удали повторяющиеся записи из массива объектов по полю id.",
    requirements: [
      "id — число. Оставь первое появление каждого id и сохрани исходный порядок.",
      "Верни новый массив без изменения исходного. Для [] верни [].",
    ],
    starterCode: `function uniqueById(items) {
  // Напиши решение
}`,
    referenceCode: `function uniqueById(items) {
  const seen = new Set();
  return items.filter(item => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}`,
    explanation: "Запоминай уже встреченные id в Set. Объекты с одинаковым id могут различаться по другим полям, поэтому в множестве нужно хранить именно id.",
  },
];
