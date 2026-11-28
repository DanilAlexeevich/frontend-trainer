import type { CodeLanguage } from "../../../types";

export const codeLanguages: Record<CodeLanguage, { label: string; name: string; prism: string }> = {
  js: { label: "JS", name: "JavaScript", prism: "javascript" },
  jsx: { label: "JSX", name: "JSX", prism: "jsx" },
  ts: { label: "TS", name: "TypeScript", prism: "typescript" },
  tsx: { label: "TSX", name: "TSX", prism: "tsx" },
  css: { label: "CSS", name: "CSS", prism: "css" },
  html: { label: "HTML", name: "HTML", prism: "markup" },
  json: { label: "JSON", name: "JSON", prism: "json" },
};
