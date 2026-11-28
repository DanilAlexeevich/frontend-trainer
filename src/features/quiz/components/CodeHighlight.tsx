import { Highlight, type PrismTheme } from "prism-react-renderer";
import type { CodeLanguage } from "../../../types";
import { codeLanguages } from "./codeLanguages";

const theme: PrismTheme = {
  plain: { color: "var(--code-text)", backgroundColor: "transparent" },
  styles: [
    { types: ["keyword", "selector", "important", "atrule"], style: { color: "var(--code-keyword)" } },
    { types: ["string", "char", "template-string", "attr-value", "inserted"], style: { color: "var(--code-string)" } },
    { types: ["number", "boolean", "constant", "symbol"], style: { color: "var(--code-number)" } },
    { types: ["function", "class-name", "maybe-class-name", "builtin"], style: { color: "var(--code-function)" } },
    { types: ["tag"], style: { color: "var(--code-tag)" } },
    { types: ["attr-name", "property"], style: { color: "var(--code-attr)" } },
    { types: ["comment", "prolog", "doctype"], style: { color: "var(--code-comment)", fontStyle: "italic" } },
  ],
};

export function CodeHighlight({ code, language, className }: {
  code: string;
  language: CodeLanguage;
  className: string;
}) {
  return (
    <Highlight theme={theme} code={code} language={codeLanguages[language].prism}>
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre className={className}>
          {tokens.map((line, lineIndex) => (
            <span key={lineIndex} {...getLineProps({ line })}>
              {line.map((token, tokenIndex) => (
                <span key={tokenIndex} {...getTokenProps({ token })} />
              ))}
            </span>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
