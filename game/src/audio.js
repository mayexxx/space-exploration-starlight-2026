// Oscillators are created only after the first input gesture.
export function createAudio() {
  let context = null, muted = false, lastBoost = 0;
  function unlock() {
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume();
  }
  function tone(freq, duration, type = 'sine', delay = 0) {
    if (!context || muted) return;
    const t = context.currentTime + delay;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(.055, t + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(t); oscillator.stop(t + duration);
  }
  return {
    unlock,
    toggle() { muted = !muted; return muted; },
    play(kind) {
      if (kind === 'discover') {
        tone(440, .18); tone(660, .2, 'sine', .1); tone(880, .3, 'sine', .2);
      } else if (kind === 'harvest') tone(540, .12, 'triangle');
      else if (kind === 'warning') tone(110, .23, 'sawtooth');
      else if (kind === 'scan') tone(620, .25);
      else if (kind === 'boost' && context && context.currentTime - lastBoost > .25) {
        lastBoost = context.currentTime; tone(95, .3, 'triangle');
      }
    }
  };
}
