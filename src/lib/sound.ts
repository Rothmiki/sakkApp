"use client";

let audioCtx: AudioContext | null = null;
let soundEnabledFlag = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabledFlag = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabledFlag;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || !soundEnabledFlag) return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainValue = 0.14,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export function playMoveSound() {
  playTone(210, 0.06, "triangle", 0.16);
  playTone(135, 0.05, "sine", 0.12, 0.01);
}

export function playCaptureSound() {
  playTone(165, 0.09, "sawtooth", 0.14);
  playTone(95, 0.08, "triangle", 0.18, 0.015);
}

export function playCheckSound() {
  playTone(540, 0.09, "square", 0.09);
  playTone(720, 0.12, "triangle", 0.1, 0.07);
}

export function playCastleSound() {
  playTone(200, 0.055, "triangle", 0.15);
  playTone(240, 0.055, "triangle", 0.15, 0.08);
}

export function playSuccessSound() {
  playTone(523.25, 0.11, "sine", 0.12, 0);
  playTone(659.25, 0.11, "sine", 0.12, 0.09);
  playTone(783.99, 0.18, "sine", 0.13, 0.18);
}

export function playChapterCompleteSound() {
  playTone(523.25, 0.12, "triangle", 0.14, 0);
  playTone(659.25, 0.12, "triangle", 0.14, 0.09);
  playTone(783.99, 0.14, "triangle", 0.14, 0.18);
  playTone(1046.5, 0.28, "sine", 0.16, 0.28);
}

export function playErrorSound() {
  playTone(185, 0.12, "sawtooth", 0.1, 0);
  playTone(145, 0.16, "sawtooth", 0.1, 0.1);
}
