import { createPortal } from "react-dom";
import styles from "./QuizPage.module.scss";

interface QuizWindProps {
  direction: "forward" | "backward";
  onEnd: () => void;
}

export function QuizWind({ direction, onEnd }: QuizWindProps) {
  return createPortal(
    <div
      className={styles.wind}
      data-direction={direction}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onEnd();
      }}
    >
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
        <path pathLength="1" d="M-70 170 C150 210 235 62 475 128 S760 212 1070 72" />
        <path pathLength="1" d="M-70 188 C150 227 244 83 464 146 S770 225 1070 90" />
        <path pathLength="1" d="M-70 425 C134 394 237 469 412 424 S645 311 700 355 C744 395 665 423 669 380 C680 325 830 336 1070 275" />
        <path pathLength="1" d="M-70 638 C180 722 333 551 535 595 S807 703 1070 569" />
        <path pathLength="1" d="M-70 659 C185 740 349 568 533 612 S825 714 1070 589" />
        <path pathLength="1" d="M-70 945 C144 931 305 789 483 838 S802 957 1070 813" />
      </svg>
    </div>,
    document.body,
  );
}
