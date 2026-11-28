import styles from "./ProgressBar.module.scss";

type ProgressBarProps = {
  value: number; // 0–100
  label: string; // для скринридера
};

export function ProgressBar({ value, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <div className={styles.fill} style={{ width: `${clamped}%` }} />
    </div>
  );
}