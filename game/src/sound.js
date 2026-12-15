// Twin Tides — WebAudio bleeps, synthesised in code, no audio files.
export function createSound() {
  let audio = null;

  function ensure() {
    if (!audio) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) audio = new Ctor();
      } catch (e) {
        audio = null;
      }
    }
    if (audio && audio.state === "suspended") audio.resume();
    return audio;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    found() { tone(880, 0.18, "sine", 0.25); tone(1318, 0.22, "sine", 0.2, 0.08); },
    wrong() { tone(160, 0.3, "sawtooth", 0.18); },
    hint() { tone(660, 0.12, "triangle", 0.2); tone(990, 0.14, "triangle", 0.16, 0.1); },
    level() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, "sine", 0.22, i * 0.1)); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, "sine", 0.22, i * 0.12)); },
    over() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, "triangle", 0.2, i * 0.14)); },
  };
}
