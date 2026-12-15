// Tiny WebAudio bleeps, synthesised in code: no audio files, nothing to fetch.
// The context is created on the first sound so browsers' autoplay rules stay happy.

export function createSound() {
  let context = null;

  function audio() {
    if (!context) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        context = new Ctor();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, dur, type, when, vol) {
    const ctx = audio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const start = ctx.currentTime + (when || 0);
    gain.gain.setValueAtTime(vol || 0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  return {
    found() {
      tone(660, 0.09, 'sine', 0);
      tone(880, 0.12, 'sine', 0.08);
    },
    wrong() {
      tone(160, 0.18, 'sawtooth', 0, 0.05);
    },
    hint() {
      tone(520, 0.08, 'sine', 0, 0.05);
    },
    level() {
      [523, 659, 784].forEach((freq, i) => tone(freq, 0.14, 'triangle', i * 0.09));
    },
    win() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.18, 'triangle', i * 0.11));
    },
    over() {
      [392, 330, 262].forEach((freq, i) => tone(freq, 0.2, 'sine', i * 0.12));
    },
  };
}
