import { describe, expect, it } from "vitest";
import { deleteCodePair, indentCode, insertCode } from "../codeEditing";

describe("code editor operations", () => {
  it("pairs brackets and moves through an existing closing bracket", () => {
    expect(insertCode("return ", 7, 7, "[")).toEqual({
      from: 7, to: 7, text: "[]", selectionStart: 8, selectionEnd: 8,
    });
    expect(insertCode("return []", 8, 8, "]")).toEqual({
      from: 9, to: 9, text: "", selectionStart: 9, selectionEnd: 9,
    });
  });

  it("wraps selected code and keeps the contents selected", () => {
    expect(insertCode("item", 0, 4, "(")).toEqual({
      from: 0, to: 4, text: "(item)", selectionStart: 1, selectionEnd: 5,
    });
  });

  it("normalizes smart quotes and leaves escaped quotes to the browser", () => {
    expect(insertCode("", 0, 0, "“")?.text).toBe('""');
    expect(insertCode("\\", 1, 1, '"')).toBeNull();
    expect(insertCode("", 0, 0, "const x = '';")).toBeNull();
  });

  it("deletes an empty pair with one operation", () => {
    expect(deleteCodePair("({})", 2, 2)).toEqual({
      from: 1, to: 3, text: "", selectionStart: 1, selectionEnd: 1,
    });
    expect(deleteCodePair("{a}", 2, 2)).toBeNull();
    expect(deleteCodePair('\\""', 2, 2)).toBeNull();
  });

  it("indents a new line and aligns the closing brace with its opener", () => {
    expect(insertCode("  if (ok) {}", 11, 11, "\n")).toEqual({
      from: 11, to: 11, text: "\n    \n  ", selectionStart: 16, selectionEnd: 16,
    });
    expect(insertCode("  return item;", 14, 14, "\n")?.text).toBe("\n  ");
  });

  it("adds two spaces at the caret or to every selected line", () => {
    expect(indentCode("x", 1, 1, false).text).toBe("  ");
    expect(indentCode("one\ntwo\nthree", 1, 8, false)).toEqual({
      from: 0, to: 7, text: "  one\n  two", selectionStart: 3, selectionEnd: 12,
    });
  });

  it("outdents spaces and tabs without moving the selection outside its lines", () => {
    expect(indentCode("  one\n\ttwo", 1, 10, true)).toEqual({
      from: 0, to: 10, text: "one\ntwo", selectionStart: 0, selectionEnd: 7,
    });
  });
});
