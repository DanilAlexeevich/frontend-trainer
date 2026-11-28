import { useEffect, useEffectEvent, useId, useRef, type KeyboardEvent, type MouseEvent } from "react";
import { ListIndentDecrease, ListIndentIncrease } from "lucide-react";
import type { CodeLanguage } from "../../../../types";
import { CodeHighlight } from "../CodeHighlight";
import { codeLanguages } from "../codeLanguages";
import { evaluationAnswerMaxLength } from "../../quizEvaluation";
import { deleteCodePair, indentCode, insertCode, replaceCode, type CodeEdit } from "../../utils/codeEditing";
import blockStyles from "../CodeBlock.module.scss";
import styles from "./CodeEditor.module.scss";

const symbols = [
  ["(", "Открывающая круглая скобка"], [")", "Закрывающая круглая скобка"],
  ["{", "Открывающая фигурная скобка"], ["}", "Закрывающая фигурная скобка"],
  ["[", "Открывающая квадратная скобка"], ["]", "Закрывающая квадратная скобка"],
  ["'", "Одинарная кавычка"], ['"', "Двойная кавычка"], ["`", "Обратная кавычка"],
  ["=>", "Стрелка"], ["=", "Знак равенства"], [";", "Точка с запятой"],
  [":", "Двоеточие"], [",", "Запятая"],
];

function keepEditorFocus(event: MouseEvent<HTMLDivElement>) {
  event.preventDefault();
}

interface CodeEditorProps {
  value: string;
  language: CodeLanguage;
  readOnly: boolean;
  state?: "correct" | "incorrect";
  onChange: (value: string) => void;
}

export function CodeEditor({ value, language, readOnly, state, onChange }: CodeEditorProps) {
  const highlight = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const editing = useRef(false);
  const tabMovesFocus = useRef(false);
  const hintId = useId();
  const { label, name } = codeLanguages[language];

  function syncScroll(input: HTMLTextAreaElement) {
    if (highlight.current) {
      highlight.current.style.translate = `${-input.scrollLeft}px ${-input.scrollTop}px`;
    }
  }

  function applyEdit(input: HTMLTextAreaElement, edit: CodeEdit, event?: InputEvent) {
    const { from, to, text, selectionStart, selectionEnd } = edit;
    if (input.value.length - (to - from) + text.length > evaluationAnswerMaxLength) return;

    event?.preventDefault();
    if (input.value.slice(from, to) !== text) {
      editing.current = true;
      try {
        input.setSelectionRange(from, to);
        // The browser editing command keeps these edits in native undo history where supported.
        if (!document.execCommand(text ? "insertText" : "delete", false, text)) {
          input.setRangeText(text, from, to);
        }
        onChange(input.value);
      } finally {
        editing.current = false;
      }
    }
    input.setSelectionRange(selectionStart, selectionEnd);
    syncScroll(input);
  }

  const handleBeforeInput = useEffectEvent((input: HTMLTextAreaElement, event: InputEvent) => {
    if (input.readOnly || editing.current || event.isComposing || !event.cancelable) return;

    const { value, selectionStart, selectionEnd } = input;
    let edit: CodeEdit | null = null;
    if (event.inputType === "deleteContentBackward") {
      edit = deleteCodePair(value, selectionStart, selectionEnd);
    } else if (event.inputType === "insertLineBreak" || event.inputType === "insertParagraph") {
      edit = insertCode(value, selectionStart, selectionEnd, "\n");
    } else if (event.inputType === "insertText" && event.data) {
      edit = insertCode(value, selectionStart, selectionEnd, event.data);
    }

    if (edit) applyEdit(input, edit, event);
  });

  useEffect(() => {
    const input = editor.current;
    if (!input) return;

    const beforeInput = (event: InputEvent) => handleBeforeInput(input, event);
    input.addEventListener("beforeinput", beforeInput);
    return () => input.removeEventListener("beforeinput", beforeInput);
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (readOnly || event.nativeEvent.isComposing) return;

    if (event.key === "Escape") tabMovesFocus.current = true;
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;

    if (tabMovesFocus.current) {
      tabMovesFocus.current = false;
      return;
    }

    event.preventDefault();
    const input = event.currentTarget;
    applyEdit(input, indentCode(input.value, input.selectionStart, input.selectionEnd, event.shiftKey));
  }

  function changeIndent(outdent: boolean) {
    const input = editor.current;
    if (!input || input.readOnly) return;

    input.focus({ preventScroll: true });
    applyEdit(input, indentCode(input.value, input.selectionStart, input.selectionEnd, outdent));
  }

  function typeSymbol(symbol: string) {
    const input = editor.current;
    if (!input || input.readOnly) return;

    input.focus({ preventScroll: true });
    const { value, selectionStart, selectionEnd } = input;
    const edit = insertCode(value, selectionStart, selectionEnd, symbol)
      ?? replaceCode(selectionStart, selectionEnd, symbol);
    applyEdit(input, edit);
  }

  return (
    <div className={styles.editor} data-state={state}>
      <div className={`${blockStyles.header} ${styles.header}`}>
        <span className={blockStyles.label}>{label}</span>
        {!readOnly && (
          <div className={styles.indentKeys} role="group" aria-label="Отступы" onMouseDown={keepEditorFocus}>
            <button type="button" className={styles.key} aria-label="Уменьшить отступ" onClick={() => changeIndent(true)}>
              <ListIndentDecrease size={18} aria-hidden="true" />
            </button>
            <button type="button" className={styles.key} aria-label="Добавить отступ" onClick={() => changeIndent(false)}>
              <ListIndentIncrease size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div className={styles.surface}>
        <div className={styles.highlight} aria-hidden="true">
          <div ref={highlight}>
            <CodeHighlight
              code={value.endsWith("\n") ? `${value} ` : value}
              language={language}
              className={styles.code}
            />
          </div>
        </div>
        <textarea
          ref={editor}
          className={styles.input}
          aria-label={`Решение на ${name}`}
          aria-describedby={readOnly ? undefined : hintId}
          value={value}
          onChange={(event) => {
            tabMovesFocus.current = false;
            onChange(event.target.value);
          }}
          onBlur={() => { tabMovesFocus.current = false; }}
          onKeyDown={handleKeyDown}
          onScroll={(event) => syncScroll(event.currentTarget)}
          placeholder="Напиши решение…"
          readOnly={readOnly}
          rows={7}
          maxLength={evaluationAnswerMaxLength}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
        />
      </div>
      {!readOnly && (
        <>
          <div className={styles.symbols} role="group" aria-label="Символы кода" onMouseDown={keepEditorFocus}>
            {symbols.map(([symbol, title]) => (
              <button type="button" className={styles.key} key={symbol} aria-label={title} onClick={() => typeSymbol(symbol)}>
                {symbol}
              </button>
            ))}
          </div>
          <p className={styles.keyboardHint} id={hintId}>
            Tab и Shift+Tab меняют отступ. Esc, затем Tab переводят фокус дальше.
          </p>
        </>
      )}
    </div>
  );
}
