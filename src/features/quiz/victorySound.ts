let context: AudioContext | undefined;

// Unlock audio during the finishing tap, before any asynchronous grading.
export function prepareVictorySound() {
  if (typeof AudioContext === "undefined") return;
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume().catch(() => {});
  } catch {
    // Audio hardware may be unavailable, including during a phone call.
  }
}

export function playVictorySound(bursts: readonly number[]) {
  if (!context) return;
  const audio = context;
  const output = audio.createGain();
  output.connect(audio.destination);
  const start = audio.currentTime + 0.04;

  function tone(at: number, frequency: number, duration: number, volume: number, endPitch = frequency) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const time = start + at;
    oscillator.type = endPitch === frequency ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(endPitch, time + duration);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.start(time);
    oscillator.stop(time + duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }

  // An ascending C-major fanfare resolves to a ringing chord.
  tone(0, 523.25, 0.22, 0.13);
  tone(0.14, 659.25, 0.22, 0.13);
  tone(0.28, 783.99, 0.34, 0.13);
  tone(0.57, 659.25, 0.2, 0.11);
  tone(0.72, 783.99, 0.28, 0.12);
  for (const pitch of [523.25, 659.25, 1046.5]) tone(1.02, pitch, 0.95, 0.085);
  for (const at of bursts) tone(at, 164, 0.28, 0.18, 46);

  return () => output.disconnect();
}
