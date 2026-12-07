const suites = {
  "js-081": {
    entryPoint: "isPalindrome",
    tests: [
      {
        name: "Палиндромы разной длины",
        run: `(solve) => {
          assert.equal(solve("Level"), true);
          assert.equal(solve("aBBa"), true);
        }`,
      },
      {
        name: "Слова с несовпадающей парой",
        run: `(solve) => {
          assert.equal(solve("hello"), false);
          assert.equal(solve("abca"), false);
        }`,
      },
      {
        name: "Пустая строка и одна буква",
        run: `(solve) => {
          assert.equal(solve(""), true);
          assert.equal(solve("X"), true);
        }`,
      },
    ],
  },
  "js-082": {
    entryPoint: "countWords",
    tests: [
      {
        name: "Повторяющиеся слова",
        run: `(solve) => {
          const result = solve(["кот", "дом", "кот"]);
          assert.equal(result.size, 2);
          assert.equal(result.get("кот"), 2);
          assert.equal(result.get("дом"), 1);
        }`,
      },
      {
        name: "Регистр и специальные имена",
        run: `(solve) => {
          const result = solve(["A", "a", "__proto__"]);
          assert.equal(result.size, 3);
          for (const word of ["A", "a", "__proto__"]) assert.equal(result.get(word), 1);
        }`,
      },
      {
        name: "Пустой массив",
        run: `(solve) => {
          const result = solve([]);
          assert.equal(Object.prototype.toString.call(result), "[object Map]");
          assert.equal(result.size, 0);
        }`,
      },
    ],
  },
  "js-083": {
    entryPoint: "firstUnique",
    tests: [
      {
        name: "Порядок букв",
        run: `(solve) => {
          assert.equal(solve("swiss"), "w");
          assert.equal(solve("aabbcd"), "c");
        }`,
      },
      {
        name: "Нет уникальных букв",
        run: `(solve) => {
          assert.equal(solve("aabb"), null);
          assert.equal(solve(""), null);
        }`,
      },
      {
        name: "Одна буква и конец строки",
        run: `(solve) => {
          assert.equal(solve("a"), "a");
          assert.equal(solve("ababc"), "c");
        }`,
      },
    ],
  },
  "js-084": {
    entryPoint: "sumCart",
    tests: [
      {
        name: "Несколько товаров",
        run: `(solve) => {
          assert.equal(solve([{price: 99, quantity: 3}, {price: 205, quantity: 2}]), 707);
        }`,
      },
      {
        name: "Пустая корзина",
        run: `(solve) => {
          assert.equal(solve([]), 0);
        }`,
      },
      {
        name: "Нулевая цена или количество",
        run: `(solve) => {
          assert.equal(solve([{price: 100, quantity: 0},{price: 0, quantity: 4},{price: 75, quantity: 1}]), 75);
        }`,
      },
    ],
  },
  "js-085": {
    entryPoint: "uniqueById",
    tests: [
      {
        name: "Первое появление каждого id",
        run: `(solve) => {
          const items = [{ id: 2, name: "A" }, { id: 1, name: "B" }, { id: 2, name: "C" }];
          const expected = structuredClone(items.slice(0, 2));
          assert.deepStrictEqual(structuredClone(solve(items)), expected);
          assert.equal(items.length, 3);
        }`,
      },
      {
        name: "Новый массив без изменений входа",
        run: `(solve) => {
          const items = Object.freeze([{ id: 1 }, { id: 0 }]);
          const result = solve(items);
          assert.ok(Array.isArray(result));
          assert.notEqual(result, items);
          assert.deepStrictEqual(structuredClone(result), items);
        }`,
      },
      {
        name: "Пустой массив и одинаковые id",
        run: `(solve) => {
          assert.deepStrictEqual(structuredClone(solve([])), []);
          assert.deepStrictEqual(structuredClone(solve([{ id: 0 }, { id: 0 }])), [{ id: 0 }]);
        }`,
      },
    ],
  },
  "js-005": {
    entryPoint: "myPromiseAll",
    tests: [
      {
        name: "Промисы и обычные значения",
        run: `async (solve) => {
          const result = solve([Promise.resolve("готово"), 7]);
          assert.equal(typeof result.then, "function");
          assert.deepStrictEqual(Array.from(await result), ["готово", 7]);
        }`,
      },
      {
        name: "Исходный порядок результатов",
        run: `async (solve) => {
          let resolveFirst;
          const first = new Promise(resolve => { resolveFirst = resolve; });
          const result = solve([first, Promise.resolve("второй")]);
          await Promise.resolve();
          resolveFirst("первый");
          assert.deepStrictEqual(Array.from(await result), ["первый", "второй"]);
        }`,
      },
      {
        name: "Отклонение без ожидания остальных промисов",
        run: `async (solve) => {
          const error = new Error("failure");
          const rejected = Promise.reject(error);
          rejected.catch(() => {});
          const result = solve([new Promise(() => {}), rejected]);
          await assert.rejects(result, caught => caught === error);
        }`,
      },
      {
        name: "Пустой массив",
        run: `async (solve) => {
          assert.deepStrictEqual(Array.from(await solve([])), []);
        }`,
      },
    ],
  },
  "js-006": {
    entryPoint: "debounce",
    tests: [
      {
        name: "Вызов только после указанной задержки",
        run: `(solve, clock) => {
          let calls = 0;
          const debounced = solve(() => { calls++; }, 20);
          debounced();
          clock.advance(19);
          assert.equal(calls, 0);
          clock.advance(1);
          assert.equal(calls, 1);
        }`,
      },
      {
        name: "Перезапуск таймера при повторном вызове",
        run: `(solve, clock) => {
          const calls = [];
          const debounced = solve(value => calls.push(value), 20);
          debounced("старое");
          clock.advance(10);
          debounced("новое");
          clock.advance(10);
          assert.deepStrictEqual(calls, []);
          clock.advance(10);
          assert.deepStrictEqual(calls, ["новое"]);
        }`,
      },
      {
        name: "Аргументы и this последнего вызова",
        run: `(solve, clock) => {
          const calls = [];
          const debounced = solve(function (...args) { calls.push([this.id, ...args]); }, 20);
          debounced.call({ id: "старый" }, 1);
          debounced.call({ id: "новый" }, 2, 3);
          clock.advance(20);
          assert.deepStrictEqual(calls, [["новый", 2, 3]]);
        }`,
      },
    ],
  },
  "js-015": {
    entryPoint: "twoSumIndices",
    tests: [
      {
        name: "Индексы пары в исходном массиве",
        run: `(solve) => {
          const input = Object.freeze([12, -4, 6, 1, 3]);
          const pair = solve(input, 2);
          assert.ok(Array.isArray(pair));
          assert.deepStrictEqual(Array.from(pair), [1, 2]);
        }`,
      },
      {
        name: "Разные индексы одинаковых значений",
        run: `(solve) => {
          assert.deepStrictEqual(Array.from(solve([3, 3, 5], 6)), [0, 1]);
          assert.equal(solve([3], 6), null);
        }`,
      },
      {
        name: "Любая из нескольких пар",
        run: `(solve) => {
          const input = [1, 2, 3, 4];
          const pair = solve(input, 5);
          assert.ok(Array.isArray(pair) && pair.length === 2);
          const [i, j] = pair;
          assert.ok(Number.isInteger(i) && Number.isInteger(j) && 0 <= i && i < j && j < input.length);
          assert.equal(input[i] + input[j], 5);
        }`,
      },
      {
        name: "Пустой массив и отсутствие пары",
        run: `(solve) => {
          assert.equal(solve([], 0), null);
          assert.equal(solve([1, 2, 3], 20), null);
        }`,
      },
    ],
  },
  "js-016": {
    entryPoint: "isBalancedBrackets",
    tests: [
      {
        name: "Вложенные и последовательные пары",
        run: `(solve) => {
          assert.equal(solve("{[()]}[]"), true);
          assert.equal(solve("({[]})"), true);
        }`,
      },
      {
        name: "Нарушен порядок или вид скобок",
        run: `(solve) => {
          assert.equal(solve("([)]"), false);
          assert.equal(solve("(]"), false);
          assert.equal(solve(")("), false);
        }`,
      },
      {
        name: "Пустая строка и незакрытая скобка",
        run: `(solve) => {
          assert.equal(solve(""), true);
          assert.equal(solve("(()"), false);
          assert.equal(solve("())"), false);
        }`,
      },
    ],
  },
  "js-017": {
    entryPoint: "binarySearch",
    tests: [
      {
        name: "Число в начале, середине и конце",
        run: `(solve) => {
          const input = [-9, -3, 0, 4, 11, 15];
          assert.equal(solve(input, -9), 0);
          assert.equal(solve(input, 4), 3);
          assert.equal(solve(input, 15), 5);
        }`,
      },
      {
        name: "Пустой массив, один элемент и промах",
        run: `(solve) => {
          assert.equal(solve([], 0), -1);
          assert.equal(solve([7], 7), 0);
          assert.equal(solve([7], 5), -1);
          assert.equal(solve([-2, 0, 8], 2), -1);
        }`,
      },
      {
        name: "Поиск без линейного обхода",
        run: `(solve) => {
          let reads = 0;
          const input = new Proxy(Array.from({ length: 4096 }, (_, index) => index * 2), {
            get(target, key, receiver) {
              if (typeof key === "string" && /^[0-9]+$/.test(key)) reads++;
              return Reflect.get(target, key, receiver);
            },
          });
          assert.equal(solve(input, 8188), 4094);
          assert.ok(reads <= 64);
        }`,
      },
    ],
  },
  "js-018": {
    entryPoint: "chunk",
    tests: [
      {
        name: "Порядок элементов и короткая последняя группа",
        run: `(solve) => {
          const groups = solve(Object.freeze([1, 2, 3, 4, 5]), 2);
          assert.ok(Array.isArray(groups) && Array.from(groups).every(Array.isArray));
          assert.deepStrictEqual(Array.from(groups, group => Array.from(group)), [[1, 2], [3, 4], [5]]);
        }`,
      },
      {
        name: "Размер 1 и размер больше массива",
        run: `(solve) => {
          const source = ["a", "b"];
          assert.deepStrictEqual(Array.from(solve(source, 1), group => Array.from(group)), [["a"], ["b"]]);
          assert.deepStrictEqual(Array.from(solve(source, 9), group => Array.from(group)), [["a", "b"]]);
          assert.deepStrictEqual(source, ["a", "b"]);
        }`,
      },
      {
        name: "Пустой массив",
        run: `(solve) => {
          const groups = solve([], 3);
          assert.ok(Array.isArray(groups));
          assert.equal(groups.length, 0);
        }`,
      },
    ],
  },
  "js-019": {
    entryPoint: "once",
    tests: [
      {
        name: "Аргументы и this первого вызова",
        run: `(solve) => {
          let calls = 0;
          const wrapped = solve(function (a, b) {
            calls++;
            return this.offset + a + b;
          });
          assert.equal(calls, 0);
          assert.equal(wrapped.call({ offset: 10 }, 1, 2), 13);
          assert.equal(wrapped.call({ offset: 99 }, 5, 6), 13);
          assert.equal(calls, 1);
        }`,
      },
      {
        name: "Повторный вызов возвращает тот же объект",
        run: `(solve) => {
          const wrapped = solve(() => ({}));
          assert.equal(wrapped(), wrapped());
        }`,
      },
      {
        name: "Результат undefined, false или 0",
        run: `(solve) => {
          for (const expected of [undefined, false, 0]) {
            let calls = 0;
            const wrapped = solve(() => { calls++; return expected; });
            assert.equal(wrapped(), expected);
            assert.equal(wrapped(), expected);
            assert.equal(calls, 1);
          }
        }`,
      },
    ],
  },
  "js-020": {
    entryPoint: "runSequentially",
    tests: [
      {
        name: "Вторая функция ждёт завершения первой",
        run: `async (solve) => {
          let release;
          let firstFinished = false;
          let secondStartedEarly = false;
          const gate = new Promise(resolve => { release = resolve; });
          const result = solve([
            () => gate.then(() => { firstFinished = true; return "first"; }),
            () => { secondStartedEarly = !firstFinished; return 2; },
          ]);
          assert.equal(typeof result?.then, "function");
          release();
          assert.deepStrictEqual(Array.from(await result), ["first", 2]);
          assert.equal(secondStartedEarly, false);
        }`,
      },
      {
        name: "Останавливается на отклонении промиса или исключении",
        run: `async (solve) => {
          const error = new Error("failure");
          for (const fail of [() => Promise.reject(error), () => { throw error; }]) {
            let started = false;
            const result = solve([() => 1, fail, () => { started = true; }]);
            await assert.rejects(result, reason => reason === error);
            assert.equal(started, false);
          }
        }`,
      },
      {
        name: "Пустой список",
        run: `async (solve) => {
          const result = solve([]);
          assert.equal(typeof result?.then, "function");
          const values = await result;
          assert.ok(Array.isArray(values));
          assert.equal(values.length, 0);
        }`,
      },
    ],
  },
  "js-029": {
    entryPoint: "mergeSorted",
    tests: [
      {
        name: "Отрицательные числа, повторы и разные длины",
        run: `(solve) => {
          const a = Object.freeze([-9, 0, 4, 4]);
          const b = Object.freeze([-2, 4, 10]);
          const result = solve(a, b);
          assert.ok(Array.isArray(result));
          assert.deepStrictEqual(Array.from(result), [-9, -2, 0, 4, 4, 4, 10]);
        }`,
      },
      {
        name: "Пустой вход и новый массив при любом результате",
        run: `(solve) => {
          const a = Object.freeze([1, 2]);
          assert.notEqual(solve(a, []), a);
          assert.notEqual(solve([], a), a);
          assert.deepStrictEqual(Array.from(solve(a, [])), [1, 2]);
          assert.deepStrictEqual(Array.from(solve([], a)), [1, 2]);
          assert.deepStrictEqual(Array.from(solve([], [])), []);
        }`,
      },
      {
        name: "Остаток каждого из массивов",
        run: `(solve) => {
          assert.deepStrictEqual(Array.from(solve([5, 7], [1, 2])), [1, 2, 5, 7]);
          assert.deepStrictEqual(Array.from(solve([1], [2, 6, 10])), [1, 2, 6, 10]);
        }`,
      },
    ],
  },
  "js-030": {
    entryPoint: "flattenArray",
    tests: [
      {
        name: "Глубокая вложенность и порядок",
        run: `(solve) => {
          const input = Object.freeze([1, Object.freeze([2, [], [3, [4]]]), 5]);
          const result = solve(input);
          assert.ok(Array.isArray(result));
          assert.deepStrictEqual(Array.from(result), [1, 2, 3, 4, 5]);
          let nested = 42;
          for (let depth = 0; depth < 100; depth++) nested = [nested];
          assert.deepStrictEqual(Array.from(solve(nested)), [42]);
        }`,
      },
      {
        name: "Объекты, строки, null и undefined остаются элементами",
        run: `(solve) => {
          const object = { child: [1, 2] };
          const result = Array.from(solve([[object, "abc"], null, undefined, false, 0]));
          assert.equal(result[0], object);
          assert.deepStrictEqual(result.slice(1), ["abc", null, undefined, false, 0]);
        }`,
      },
      {
        name: "Пустые массивы на разных уровнях",
        run: `(solve) => {
          assert.deepStrictEqual(Array.from(solve([])), []);
          assert.deepStrictEqual(Array.from(solve([[], [[[]]], []])), []);
        }`,
      },
    ],
  },
  "js-031": {
    entryPoint: "groupByKey",
    tests: [
      {
        name: "Порядок групп и элементов, один вызов getKey на элемент",
        run: `(solve) => {
          const items = Object.freeze(["beta", "alpha", "boat", "ant"]);
          const seen = [];
          const groups = solve(items, item => { seen.push(item); return item[0]; });
          assert.equal(Object.prototype.toString.call(groups), "[object Map]");
          assert.deepStrictEqual(seen, Array.from(items));
          assert.deepStrictEqual(Array.from(groups.keys()), ["b", "a"]);
          assert.deepStrictEqual(Array.from(groups.get("b")), ["beta", "boat"]);
          assert.deepStrictEqual(Array.from(groups.get("a")), ["alpha", "ant"]);
        }`,
      },
      {
        name: "Разные типы ключей и идентичность объекта",
        run: `(solve) => {
          const first = {};
          const second = {};
          const groups = solve([1, "1", first, second, first], item => item);
          assert.equal(groups.size, 4);
          assert.equal(groups.get(1).length, 1);
          assert.equal(groups.get("1").length, 1);
          assert.equal(groups.get(first).length, 2);
          assert.equal(groups.get(second).length, 1);
        }`,
      },
      {
        name: "Пустой массив",
        run: `(solve) => {
          const groups = solve([], () => { throw new Error("Unexpected call"); });
          assert.equal(Object.prototype.toString.call(groups), "[object Map]");
          assert.equal(groups.size, 0);
        }`,
      },
    ],
  },
  "js-032": {
    entryPoint: "throttleLeading",
    tests: [
      {
        name: "Первый вызов сразу и без отложенных повторов",
        run: `(solve, clock) => {
          const calls = [];
          const wrapped = solve(value => calls.push(value), 20);
          wrapped("first");
          assert.deepStrictEqual(calls, ["first"]);
          clock.advance(19);
          wrapped("ignored");
          clock.advance(1);
          assert.deepStrictEqual(calls, ["first"]);
          wrapped("next");
          assert.deepStrictEqual(calls, ["first", "next"]);
        }`,
      },
      {
        name: "Аргументы и this разрешённых вызовов",
        run: `(solve, clock) => {
          const calls = [];
          const wrapped = solve(function (...args) { calls.push([this.id, ...args]); }, 5);
          wrapped.call({ id: 1 }, "a", "b");
          wrapped.call({ id: 2 }, "ignored");
          clock.advance(5);
          wrapped.call({ id: 3 }, "c");
          assert.deepStrictEqual(calls, [[1, "a", "b"], [3, "c"]]);
        }`,
      },
      {
        name: "Следующий интервал начинается с разрешённого вызова",
        run: `(solve, clock) => {
          let calls = 0;
          const wrapped = solve(() => calls++, 10);
          wrapped();
          clock.advance(25);
          wrapped();
          clock.advance(9);
          wrapped();
          assert.equal(calls, 2);
          clock.advance(1);
          wrapped();
          assert.equal(calls, 3);
        }`,
      },
    ],
  },
  "js-033": {
    entryPoint: "retry",
    tests: [
      {
        name: "Успех без лишних попыток",
        run: `async (solve) => {
          let attempts = 0;
          const result = solve(() => { attempts++; return 0; }, 4);
          assert.equal(typeof result?.then, "function");
          assert.equal(await result, 0);
          assert.equal(attempts, 1);
        }`,
      },
      {
        name: "Повтор после исключения и отклонения",
        run: `async (solve) => {
          let attempts = 0;
          const result = solve(() => {
            attempts++;
            if (attempts === 1) throw new Error("first");
            if (attempts === 2) return Promise.reject(new Error("second"));
            return Promise.resolve("ok");
          }, 4);
          assert.equal(await result, "ok");
          assert.equal(attempts, 3);
        }`,
      },
      {
        name: "Последняя ошибка и лимит попыток",
        run: `async (solve) => {
          const errors = [new Error("first"), new Error("last")];
          let attempts = 0;
          await assert.rejects(solve(() => Promise.reject(errors[attempts++]), 2), error => error === errors[1]);
          assert.equal(attempts, 2);
          await assert.rejects(solve(() => { throw errors[0]; }, 1), error => error === errors[0]);
        }`,
      },
    ],
  },
  "js-034": {
    entryPoint: "mapWithLimit",
    tests: [
      {
        name: "Лимит параллельности, порядок старта и переиспользование места",
        run: `async (solve) => {
          const starts = [];
          const releases = [];
          let reachedTwo;
          let reachedThree;
          const twoStarted = new Promise(resolve => { reachedTwo = resolve; });
          const threeStarted = new Promise(resolve => { reachedThree = resolve; });
          const result = solve(["a", "b", "c"], 2, (item, index) => {
            starts.push(index);
            if (starts.length === 2) reachedTwo();
            if (starts.length === 3) reachedThree();
            return new Promise(resolve => { releases[index] = () => resolve(item.toUpperCase()); });
          });

          assert.equal(typeof result?.then, "function");
          await twoStarted;
          assert.deepStrictEqual(starts, [0, 1]);
          releases[1]();
          await threeStarted;
          assert.deepStrictEqual(starts, [0, 1, 2]);
          releases[2]();
          releases[0]();
          assert.deepStrictEqual(Array.from(await result), ["A", "B", "C"]);
        }`,
      },
      {
        name: "Лимит 1 и передача обоих аргументов worker",
        run: `async (solve) => {
          let active = 0;
          const result = await solve([4, 8], 1, async (number, index) => {
            assert.equal(active++, 0);
            await Promise.resolve();
            active--;
            return number + index;
          });
          assert.deepStrictEqual(Array.from(result), [4, 9]);
        }`,
      },
      {
        name: "Пустой список и лимит больше длины",
        run: `async (solve) => {
          const empty = solve([], 7, () => { throw new Error("Unexpected call"); });
          assert.equal(typeof empty?.then, "function");
          assert.deepStrictEqual(Array.from(await empty), []);
          assert.deepStrictEqual(Array.from(await solve([3, 5], 10, async n => n * 2)), [6, 10]);
        }`,
      },
    ],
  },
  "js-041": {
    entryPoint: "memoizeOne",
    tests: [
      {
        name: "Кешируется только последний вызов",
        run: `(solve) => {
          let calls = 0;
          const memoized = solve((...args) => { calls++; return args.length; });
          assert.equal(memoized(1), 1);
          assert.equal(memoized(1), 1);
          assert.equal(calls, 1);
          assert.equal(memoized(1, 2), 2);
          assert.equal(memoized(1), 1);
          assert.equal(calls, 3);
        }`,
      },
      {
        name: "Получатель вызова и сравнение через Object.is",
        run: `(solve) => {
          const memoized = solve(function (number) {
            return { receiver: this, number };
          });
          const first = {};
          const second = {};
          const initial = memoized.call(first, NaN);
          assert.equal(initial.receiver, first);
          assert.equal(memoized.call(first, NaN), initial);
          assert.equal(memoized.call(second, NaN).receiver, second);
          assert.equal(Object.is(memoized.call(second, 0).number, 0), true);
          assert.equal(Object.is(memoized.call(second, -0).number, -0), true);
        }`,
      },
      {
        name: "Кеширование undefined и сохранение записи после ошибки",
        run: `(solve) => {
          let calls = 0;
          const memoized = solve((value) => {
            calls++;
            if (value === "bad") throw new Error("bad input");
          });
          assert.equal(memoized("ok"), undefined);
          assert.throws(() => memoized("bad"), /bad input/);
          assert.equal(memoized("ok"), undefined);
          assert.equal(calls, 2);
        }`,
      },
    ],
  },
  "js-042": {
    entryPoint: "buildCommentTree",
    tests: [
      {
        name: "Потомки раньше родителей и несколько уровней",
        run: `(solve) => {
          const leaf = { id: 3, parentId: 2, text: "Leaf" };
          const root = { id: 1, parentId: null, text: "Root" };
          const child = { id: 2, parentId: 1, text: "Child" };
          const actual = solve([leaf, root, child]);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [
            { ...root, children: [{ ...child, children: [{ ...leaf, children: [] }] }] },
          ]);
        }`,
      },
      {
        name: "Порядок корней и порядок соседних ответов",
        run: `(solve) => {
          const firstRoot = { id: 7, parentId: null, text: "First" };
          const firstChild = { id: 9, parentId: 7, text: "First reply" };
          const secondRoot = { id: 1, parentId: null, text: "Second" };
          const secondChild = { id: 3, parentId: 7, text: "Second reply" };
          const comments = [firstRoot, firstChild, secondRoot, secondChild];
          const actual = solve(comments);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [
            { ...firstRoot, children: [{ ...firstChild, children: [] }, { ...secondChild, children: [] }] },
            { ...secondRoot, children: [] },
          ]);
        }`,
      },
      {
        name: "Пустой вход и сохранность исходных объектов",
        run: `(solve) => {
          assert.deepStrictEqual(Array.from(solve([])), []);
          const root = Object.freeze({ id: 0, parentId: null, text: "Root" });
          const child = Object.freeze({ id: 1, parentId: 0, text: "Child" });
          const actual = solve(Object.freeze([root, child]));
          assert.notEqual(actual[0], root);
          assert.notEqual(actual[0].children[0], child);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [
            { ...root, children: [{ ...child, children: [] }] },
          ]);
        }`,
      },
    ],
  },
  "js-043": {
    entryPoint: "createEmitter",
    tests: [
      {
        name: "Раздельные события, порядок и передача аргументов",
        run: `(solve) => {
          const emitter = solve();
          const calls = [];
          emitter.on("change", (...args) => calls.push(["first", ...args]));
          emitter.on("other", () => calls.push(["other"]));
          emitter.on("change", (...args) => calls.push(["second", ...args]));
          const value = {};
          emitter.emit("unknown");
          emitter.emit("change", 7, value);
          assert.deepStrictEqual(calls, [["first", 7, value], ["second", 7, value]]);
        }`,
      },
      {
        name: "Одна функция подписана дважды, отписки независимы",
        run: `(solve) => {
          const emitter = solve();
          let calls = 0;
          const listener = () => { calls++; };
          const first = emitter.on("change", listener);
          const second = emitter.on("change", listener);
          emitter.emit("change");
          assert.equal(calls, 2);
          first();
          first();
          emitter.emit("change");
          assert.equal(calls, 3);
          second();
          emitter.emit("change");
          assert.equal(calls, 3);
        }`,
      },
      {
        name: "Изменение подписок во время рассылки",
        run: `(solve) => {
          const emitter = solve();
          const calls = [];
          let added = false;
          emitter.on("change", () => {
            calls.push("first");
            unsubscribe();
            if (!added) {
              added = true;
              emitter.on("change", () => calls.push("late"));
            }
          });
          const unsubscribe = emitter.on("change", () => calls.push("second"));
          emitter.emit("change");
          assert.deepStrictEqual(calls, ["first", "second"]);
          emitter.emit("change");
          assert.deepStrictEqual(calls, ["first", "second", "first", "late"]);
        }`,
      },
    ],
  },
  "js-062": {
    entryPoint: "isAnagram",
    tests: [
      {
        name: "Буквы меняют порядок, повторы сохраняются",
        run: `(solve) => {
          assert.equal(solve("silent", "listen"), true);
          assert.equal(solve("aabbc", "cabba"), true);
        }`,
      },
      {
        name: "Разное число повторов или разные буквы",
        run: `(solve) => {
          assert.equal(solve("aab", "abb"), false);
          assert.equal(solve("abcd", "abce"), false);
        }`,
      },
      {
        name: "Пустые строки и несовпадающие длины",
        run: `(solve) => {
          assert.equal(solve("", ""), true);
          assert.equal(solve("", "a"), false);
          assert.equal(solve("ab", "abc"), false);
        }`,
      },
    ],
  },
  "js-063": {
    entryPoint: "longestUniqueSubstring",
    tests: [
      {
        name: "Новая граница окна не движется назад",
        run: `(solve) => {
          assert.equal(solve("abba"), 2);
          assert.equal(solve("tmmzuxt"), 5);
        }`,
      },
      {
        name: "Нужна подстрока, а не набор букв всей строки",
        run: `(solve) => {
          assert.equal(solve("pwwkew"), 3);
          assert.equal(solve("dvdf"), 3);
        }`,
      },
      {
        name: "Пустой ввод, повторы и строка без повторов",
        run: `(solve) => {
          assert.equal(solve(""), 0);
          assert.equal(solve("zzzz"), 1);
          assert.equal(solve("abcde"), 5);
        }`,
      },
    ],
  },
  "js-064": {
    entryPoint: "mergeIntervals",
    tests: [
      {
        name: "Несортированные отрезки и касание границ",
        run: `(solve) => {
          const actual = solve([[8, 10], [1, 3], [3, 5], [12, 13], [4, 7]]);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [[1, 7], [8, 10], [12, 13]]);
        }`,
      },
      {
        name: "Вложенный отрезок, отрицательные числа и пустой ввод",
        run: `(solve) => {
          const actual = solve([[-4, -1], [-3, -2], [0, 0], [-5, -4]]);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [[-5, -1], [0, 0]]);
          assert.deepStrictEqual(Array.from(solve([])), []);
        }`,
      },
      {
        name: "Исходные отрезки остаются неизменными",
        run: `(solve) => {
          const intervals = Object.freeze([
            Object.freeze([3, 7]),
            Object.freeze([1, 4]),
            Object.freeze([9, 11]),
          ]);
          const actual = solve(intervals);
          assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), [[1, 7], [9, 11]]);
        }`,
      },
    ],
  },
  "js-065": {
    entryPoint: "compose",
    tests: [
      {
        name: "Функции применяются справа налево",
        run: `(solve) => {
          const double = (number) => number * 2;
          const addOne = (number) => number + 1;
          const calculate = solve(Object.freeze([double, addOne]));
          assert.equal(calculate(3), 8);
          assert.equal(calculate(7), 16);
        }`,
      },
      {
        name: "Вызов откладывается до передачи значения",
        run: `(solve) => {
          const calls = [];
          const format = solve([
            (value) => { calls.push("left"); return "[" + value + "]"; },
            (value) => { calls.push("right"); return value.name; },
          ]);
          assert.deepStrictEqual(calls, []);
          assert.equal(format({ name: "Ada" }), "[Ada]");
          assert.deepStrictEqual(calls, ["right", "left"]);
        }`,
      },
      {
        name: "Пустая композиция возвращает исходное значение",
        run: `(solve) => {
          const identity = solve([]);
          const value = { name: "Ada" };
          assert.equal(identity(value), value);
          assert.equal(identity(undefined), undefined);
        }`,
      },
    ],
  },
  "js-066": {
    entryPoint: "promisifyNode",
    tests: [
      {
        name: "Асинхронный callback, аргументы и this",
        run: `async (solve) => {
          const calculate = solve(function (left, right, callback) {
            Promise.resolve().then(() => callback(null, this.factor * (left + right)));
          });
          const result = calculate.call({ factor: 3 }, 1, 5);
          assert.equal(typeof result?.then, "function");
          assert.equal(await result, 18);
        }`,
      },
      {
        name: "Ошибка callback и синхронное исключение",
        run: `async (solve) => {
          const callbackError = new Error("callback failed");
          const thrownError = new Error("function failed");
          const first = solve((callback) => callback(callbackError));
          const second = solve(() => { throw thrownError; });
          await assert.rejects(first(), (error) => error === callbackError);
          await assert.rejects(second(), (error) => error === thrownError);
        }`,
      },
      {
        name: "Успех с undefined в позиции ошибки",
        run: `async (solve) => {
          const read = solve((callback) => callback(undefined, 0));
          assert.equal(await read(), 0);
        }`,
      },
    ],
  },
  "js-067": {
    entryPoint: "createLRUCache",
    tests: [
      {
        name: "Чтение обновляет порядок использования",
        run: `(solve) => {
          const cache = solve(2);
          cache.set("a", 1);
          cache.set("b", 2);
          assert.equal(cache.get("a"), 1);
          cache.set("c", 3);
          assert.equal(cache.get("b"), undefined);
          assert.equal(cache.get("a"), 1);
          assert.equal(cache.get("c"), 3);
        }`,
      },
      {
        name: "Запись существующего ключа обновляет его без роста размера",
        run: `(solve) => {
          const cache = solve(2);
          cache.set("a", 1);
          cache.set("b", 2);
          cache.set("a", 0);
          cache.set("c", 3);
          assert.equal(cache.get("b"), undefined);
          assert.equal(cache.get("a"), 0);
          assert.equal(cache.get("c"), 3);
        }`,
      },
      {
        name: "Промах не вытесняет запись и кеши независимы",
        run: `(solve) => {
          const first = solve(1);
          const second = solve(1);
          first.set("a", false);
          assert.equal(first.get("missing"), undefined);
          assert.equal(first.get("a"), false);
          assert.equal(second.get("a"), undefined);
          second.set("a", 200);
          first.set("b", null);
          assert.equal(first.get("a"), undefined);
          assert.equal(first.get("b"), null);
          assert.equal(second.get("a"), 200);
        }`,
      },
    ],
  },
};

type Suite = (typeof suites)[keyof typeof suites];
const suitesByQuestionId = new Map<string, Suite>(Object.entries(suites));

// This runner is sent to the external sandbox. The application server does not execute submissions.
const runner = String.raw`
const vm = require("vm");
const assert = require("assert").strict;
const source = require("fs").readFileSync(0, "utf8");

// Test fixtures are arrays from this realm. Match the restrictions in the solution realm.
if (entryPoint === "mergeSorted") {
  Array.prototype.sort = undefined;
  Array.prototype.toSorted = undefined;
}
if (entryPoint === "flattenArray") Array.prototype.flat = undefined;

function createClock() {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  return {
    setTimeout(callback, delay = 0, ...args) {
      const id = ++nextId;
      timers.set(id, { due: now + Math.max(0, Number(delay) || 0), callback, args });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    advance(duration) {
      const end = now + duration;
      while (true) {
        const next = [...timers].filter(([, timer]) => timer.due <= end)
          .sort((a, b) => a[1].due - b[1].due)[0];
        if (!next) break;
        const [id, timer] = next;
        timers.delete(id);
        now = timer.due;
        timer.callback(...timer.args);
      }
      now = end;
    }
  };
}

async function run() {
  let program;
  try {
    program = new vm.Script(source + "\n;" + entryPoint, { filename: "solution.js" });
  } catch {
    return { status: "compilation_error" };
  }

  const passed = [];
  for (const test of checks) {
    const clock = createClock();
    let timeout;
    try {
      const context = vm.createContext({
        setTimeout: clock.setTimeout,
        clearTimeout: clock.clearTimeout,
      });
      if (entryPoint === "myPromiseAll") vm.runInContext("Promise.all = undefined", context);
      if (entryPoint === "mergeSorted") {
        vm.runInContext("Array.prototype.sort = undefined; Array.prototype.toSorted = undefined", context);
      }
      if (entryPoint === "flattenArray") vm.runInContext("Array.prototype.flat = undefined", context);
      const solve = program.runInContext(context, { timeout: 500 });
      if (typeof solve !== "function") return { status: "runtime_error" };
      const deadline = new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Test did not settle")), 300);
      });
      await Promise.race([test(solve, clock), deadline]);
      passed.push(true);
    } catch (error) {
      if (error && error.code === "ERR_SCRIPT_EXECUTION_TIMEOUT") return { status: "time_limit" };
      passed.push(false);
    } finally {
      clearTimeout(timeout);
    }
  }
  return { status: "finished", passed };
}

run().then(result => process.stdout.write(JSON.stringify(result)));
`;

export function getCodeSuite(questionId: string) {
  const suite = suitesByQuestionId.get(questionId);
  if (!suite) return undefined;

  return {
    testNames: suite.tests.map(({ name }) => name),
    program: [
      `const entryPoint = ${JSON.stringify(suite.entryPoint)};`,
      `const checks = [${suite.tests.map(({ run }) => run).join(",\n")}];`,
      runner,
    ].join("\n"),
  };
}
