// Chiptune Synthesizer & Sound Effects using Web Audio API
const Sound = {
  ctx: null,
  enabled: true,
  bgmEnabled: true,
  bgmTimer: null,
  step: 0,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  tone(freq, type, duration, vol = 0.12, slideTo = null) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },

  playSlash() { this.tone(420, 'sawtooth', 0.11, 0.12, 110); },
  playHeavy() { this.tone(220, 'square', 0.22, 0.16, 65); },
  playSkill() { this.tone(520, 'triangle', 0.25, 0.15, 880); },
  playJump()  { this.tone(240, 'square', 0.12, 0.08, 480); },
  playDodge() { this.tone(320, 'sine', 0.1, 0.09, 160); },
  playHit()   { this.tone(150, 'sawtooth', 0.09, 0.14, 55); },
  playCrit()  { this.tone(780, 'square', 0.14, 0.14, 1120); },
  playHurt()  { this.tone(130, 'sawtooth', 0.24, 0.18, 45); },
  playCoin()  { this.tone(987, 'sine', 0.08, 0.09); setTimeout(() => this.tone(1318, 'sine', 0.14, 0.09), 60); },
  playLevelUp() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 'square', 0.16, 0.12), i * 85));
  },

  startBGM(scale = [261.6, 293.7, 329.6, 392.0, 440.0], tempo = 130) {
    this.stopBGM();
    if (!this.bgmEnabled) return;
    const interval = (60 / tempo / 2) * 1000;
    const pattern = [0, 2, 1, 3, 2, 4, 3, 1];
    this.step = 0;
    this.bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !this.enabled) return;
      const idx = pattern[this.step % pattern.length];
      const freq = scale[idx % scale.length];
      this.tone(freq, 'triangle', 0.18, 0.035);
      if (this.step % 4 === 0) {
        this.tone(scale[0] / 2, 'sine', 0.25, 0.05);
      }
      this.step++;
    }, interval);
  },

  stopBGM() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
};
