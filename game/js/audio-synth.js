// All sound is synthesised with WebAudio: a find chime that climbs with the
// streak, a soft thud for a misclick, a hint shimmer and a win fanfare.
export class AudioSynth {
  constructor() { this.ctx = null; this.muted = false; }
  ensureContext() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, at, dur, type = 'sine', gain = 0.16) {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.02);
  }
  playFindChime(streak) {
    const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
    [0, 4, 7].forEach((step, i) => this.tone(base * Math.pow(2, step / 12), i * 0.07, 0.32, 'triangle', 0.18));
  }
  playMisclickThud() { this.tone(118, 0, 0.18, 'sine', 0.22); this.tone(79, 0.02, 0.22, 'triangle', 0.14); }
  playHintShimmer() { [880, 1174, 1568].forEach((f, i) => this.tone(f, i * 0.06, 0.24, 'sine', 0.08)); }
  playWinFanfare() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.11, 0.5, 'triangle', 0.18)); }
  playLevelStart() { [392, 523, 659].forEach((f, i) => this.tone(f, i * 0.08, 0.3, 'triangle', 0.12)); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
