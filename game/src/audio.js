// Biscuit, Lighthouse Cat — sounds made in code, no audio files: a soft
// click, a warm chime for a step done, a low note for a dead end, and a
// little arpeggio when the lamp lights. Silent until the first click.
export function createAudio() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, at, dur, type = 'sine', vol = 0.08) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + at);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }

  return {
    click() {
      tone(620, 0, 0.08, 'triangle', 0.05);
    },
    step() {
      tone(523, 0, 0.18);
      tone(784, 0.09, 0.22);
    },
    hint() {
      tone(220, 0, 0.2, 'sine', 0.06);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35));
    },
    lose() {
      tone(196, 0, 0.5, 'sine', 0.07);
      tone(147, 0.25, 0.7, 'sine', 0.07);
    },
  };
}
