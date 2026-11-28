import type { CodeLanguage } from "../../../types";
import { CodeHighlight } from "./CodeHighlight";
import { codeLanguages } from "./codeLanguages";
import styles from "./CodeBlock.module.scss";

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  className?: string;
}

export function CodeBlock({
  code,
  language = "js",
  className = "",
}: CodeBlockProps) {
  const { label } = codeLanguages[language];

  return (
    <figure className={`${styles.block} ${className}`}>
      <figcaption className={styles.header}>
        <span className={styles.label}>{label}</span>
      </figcaption>

      <div
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={`Фрагмент кода, ${label}`}
      >
        <CodeHighlight code={code.trimEnd()} language={language} className={styles.pre} />
      </div>
    </figure>
  );
}
