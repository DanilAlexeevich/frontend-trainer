const indent = "  ";
const brackets: Readonly<Record<string, string>> = { "(": ")", "[": "]", "{": "}" };
const pairs: Readonly<Record<string, string>> = { ...brackets, "'": "'", '"': '"', "`": "`" };
const closers = new Set(Object.values(pairs));
const straightQuotes: Readonly<Record<string, string>> = { "‘": "'", "’": "'", "“": '"', "”": '"' };

export interface CodeEdit {
  from: number;
  to: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

export function replaceCode(from: number, to: number, text: string): CodeEdit {
  const caret = from + text.length;
  return { from, to, text, selectionStart: caret, selectionEnd: caret };
}

function startOfLine(code: string, position: number) {
  return position === 0 ? 0 : code.lastIndexOf("\n", position - 1) + 1;
}

function isEscaped(code: string, position: number) {
  return (code.slice(0, position).match(/\\+$/)?.[0].length ?? 0) % 2 === 1;
}

export function insertCode(code: string, start: number, end: number, input: string): CodeEdit | null {
  if (input === "\n") {
    const before = code.slice(startOfLine(code, start), start);
    const leading = before.match(/^[\t ]*/)?.[0] ?? "";
    const closing = brackets[before.trimEnd().at(-1) ?? ""];
    const inner = `\n${leading}${closing ? indent : ""}`;
    const edit = replaceCode(start, end, inner);
    if (closing && code[end] === closing) edit.text += `\n${leading}`;
    return edit;
  }

  if (input.length !== 1) return null;

  const character = straightQuotes[input] ?? input;
  const closing = pairs[character];
  const following = code[end] ?? "";
  const hasSelection = start !== end;
  const escapedQuote = closing === character && isEscaped(code, start);

  if (!hasSelection && !escapedQuote && character === following && closers.has(character)) {
    const caret = start + 1;
    return replaceCode(caret, caret, "");
  }

  const canClose = !escapedQuote && (!following || /[\s)\]}>,;:'"`]/.test(following));
  if (closing && (hasSelection || canClose)) {
    return {
      from: start,
      to: end,
      text: character + code.slice(start, end) + closing,
      selectionStart: start + 1,
      selectionEnd: end + 1,
    };
  }

  return character !== input ? replaceCode(start, end, character) : null;
}

export function deleteCodePair(code: string, start: number, end: number): CodeEdit | null {
  if (start !== end || start === 0 || start === code.length) return null;

  const previous = code[start - 1];
  const following = code[start];
  if (pairs[previous] !== following || (previous === following && isEscaped(code, start - 1))) return null;

  return replaceCode(start - 1, end + 1, "");
}

export function indentCode(code: string, start: number, end: number, outdent: boolean): CodeEdit {
  if (start === end && !outdent) return replaceCode(start, end, indent);

  const from = startOfLine(code, start);
  const lastPosition = end > start && code[end - 1] === "\n" ? end - 1 : end;
  const nextBreak = code.indexOf("\n", lastPosition);
  const to = nextBreak < 0 ? code.length : nextBreak;
  let lineStart = from;
  let selectionStart = start;
  let selectionEnd = end;

  const changedLines = code.slice(from, to).split("\n").map((line) => {
    const remove = outdent ? (line.match(/^(?:\t| {1,2})/)?.[0].length ?? 0) : 0;
    const offset = (position: number) => outdent ? -Math.min(remove, position - lineStart) : indent.length;
    if (lineStart <= start) selectionStart += offset(start);
    if (lineStart <= end) selectionEnd += offset(end);
    lineStart += line.length + 1;
    return outdent ? line.slice(remove) : indent + line;
  });

  return { from, to, text: changedLines.join("\n"), selectionStart, selectionEnd };
}
