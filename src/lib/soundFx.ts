import type { VfxTriggerType } from '../types/kabaddi';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function triggerSubBoom(ctx: AudioContext, now: number, startFreq = 150) {
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(startFreq, now);
  sub.frequency.exponentialRampToValueAtTime(38, now + 0.36);

  subGain.gain.setValueAtTime(0.32, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.42);
}

export function playTriggerSound(type: VfxTriggerType): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'do_or_die') {
    triggerSubBoom(ctx, now, 160);
    const notes = [220, 277.18, 329.63, 440];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.05, now + idx * 0.045 + 0.35);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2100, now + idx * 0.045);
      filter.frequency.exponentialRampToValueAtTime(520, now + idx * 0.045 + 0.38);

      gain.gain.setValueAtTime(0.001, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.42);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.45);
    });
    return;
  }

  if (type === 'super_tackle') {
    triggerSubBoom(ctx, now, 175);
    const chord = [392.0, 493.88, 587.33, 783.99, 987.77];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.035);

      gain.gain.setValueAtTime(0.001, now + idx * 0.035);
      gain.gain.linearRampToValueAtTime(0.13, now + idx * 0.035 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.62);
    });
    return;
  }

  triggerSubBoom(ctx, now, 120);
  const tones = [880, 659.25];
  tones.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.13);

    gain.gain.setValueAtTime(0.001, now + idx * 0.13);
    gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.13 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.13);
    osc.stop(now + idx * 0.13 + 0.32);
  });
}
