let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function beep(freq: number, duration: number, type: OscillatorType = "sine") {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  beep(660, 0.12);
  setTimeout(() => beep(880, 0.1), 80);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  beep(220, 0.2, "square");
}

export function playVictorySound(enabled: boolean) {
  if (!enabled) return;
  beep(523, 0.1);
  setTimeout(() => beep(659, 0.1), 100);
  setTimeout(() => beep(784, 0.15), 200);
}

export async function fireConfetti(motionEnabled: boolean) {
  if (!motionEnabled || typeof window === "undefined") return;
  try {
    const confetti = (await import("canvas-confetti")).default;
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  } catch {
    // confetti optional
  }
}
