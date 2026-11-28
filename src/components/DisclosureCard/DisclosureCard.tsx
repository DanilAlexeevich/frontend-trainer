import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./DisclosureCard.module.scss";

interface DisclosureCardProps {
  title: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  compact?: boolean;
  className?: string;
  children: ReactNode;
}

export function DisclosureCard({ title, meta, aside, compact, className, children }: DisclosureCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <details
      className={className ? `${styles.card} ${className}` : styles.card}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary className={styles.summary}>
        <span className={styles.summaryText}>
          {meta}
          <span className={styles.title} data-compact={compact}>{title}</span>
        </span>
        <span className={styles.summaryAside}>
          {aside}
          <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
        </span>
      </summary>
      {expanded && <div className={styles.content}>{children}</div>}
    </details>
  );
}
