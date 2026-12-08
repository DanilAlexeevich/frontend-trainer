import { useEffect, useRef } from "react";
import { playVictorySound } from "../../features/quiz/victorySound";
import styles from "./ResultPage.module.scss";

// Coordinates are fractions of the viewport. Times mark the instant of each burst.
const salvos = [
  { x: 0.19, y: 0.36, at: 0.38, color: "#eaa225" },
  { x: 0.82, y: 0.28, at: 0.68, color: "#21b6a5" },
  { x: 0.48, y: 0.19, at: 1.02, color: "#a574e5" },
  { x: 0.72, y: 0.60, at: 1.34, color: "#ef7082" },
  { x: 0.28, y: 0.64, at: 1.55, color: "#479ce2" },
];
const sparkLifetime = 0.98;

function drawSalvo(ctx: CanvasRenderingContext2D, salvo: typeof salvos[number], elapsed: number, radius: number) {
  const age = elapsed - salvo.at;
  if (age < -0.36 || age >= sparkLifetime) return;

  ctx.strokeStyle = salvo.color;
  if (age < 0) {
    const remaining = -age / 0.36;
    const height = remaining * remaining * radius * 1.7;
    ctx.globalAlpha = 1 - remaining;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-height * 0.18, height);
    ctx.lineTo(-height * 0.18 - 2, height + 12);
    ctx.stroke();
    return;
  }

  if (age < 0.24) {
    ctx.globalAlpha = 0.7 * (1 - age / 0.24);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 2 + age * radius * 1.25, 0, 2 * Math.PI);
    ctx.stroke();
  }

  const tail = Math.max(0, age - 0.085);
  const headDistance = radius * (1 - Math.exp(-3.2 * age));
  const tailDistance = radius * (1 - Math.exp(-3.2 * tail));
  const gravity = radius * 0.34;
  ctx.globalAlpha = Math.min(1, (sparkLifetime - age) * 2.4);
  for (let i = 0; i < 36; i++) {
    const angle = i * 2.4 + salvo.at;
    const speed = 0.52 + ((i * 17) % 31) / 50;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.8;
    ctx.strokeStyle = i % 5 === 0 ? "#ffc766" : salvo.color;
    ctx.beginPath();
    ctx.moveTo(dx * tailDistance, dy * tailDistance + gravity * tail * tail);
    ctx.lineTo(dx * headDistance, dy * headDistance + gravity * age * age);
    ctx.stroke();
  }
}

export function QuizCelebration({ soundEnabled }: { soundEnabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (soundEnabled) return playVictorySound(salvos.map(({ at }) => at));
  }, [soundEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || motion.matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const start = performance.now();
    const end = salvos[salvos.length - 1].at + sparkLifetime;

    const stop = () => {
      cancelAnimationFrame(frame);
      canvas.hidden = true;
      canvas.width = canvas.height = 1;
      motion.removeEventListener("change", stop);
    };

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      if (elapsed >= end) {
        stop();
        return;
      }

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      const radius = Math.min(width * 0.27, height * 0.23, 155);
      for (const salvo of salvos) {
        ctx.save();
        ctx.translate(width * salvo.x, height * salvo.y);
        drawSalvo(ctx, salvo, elapsed, radius);
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };

    canvas.hidden = false;
    frame = requestAnimationFrame(draw);
    motion.addEventListener("change", stop);
    return stop;
  }, []);

  return <canvas hidden ref={canvasRef} className={styles.fireworks} aria-hidden="true" />;
}
