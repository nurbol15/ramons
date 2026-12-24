// Calm Istanbul-style ambient music (Hijaz / Hicaz maqam) synthesized locally via Web Audio API.
// Combines a soft breathy Ney-inspired drone pad with gentle Oud-like melodic plucks.
// Zero network buffering, zero stuttering, infinite seamless loop.

class AmbientMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.timerId = null;
    this.phraseIndex = 0;
    this.targetVolume = 0.24;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);

      // Warm acoustic room-like low-pass filter
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.setValueAtTime(1150, this.ctx.currentTime);
      this.filter.Q.setValueAtTime(0.65, this.ctx.currentTime);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  // Soft Ney-inspired sustained drone note with gentle vibrato
  playNeyDrone(freq, duration, startTime, level = 0.085) {
    if (!this.ctx || !this.filter) return;

    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    // Subtle human-like breath vibrato
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(4.2, startTime);
    lfoGain.gain.setValueAtTime(1.4, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(level, startTime + 1.6);
    gain.gain.setValueAtTime(level * 0.9, startTime + duration - 1.8);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }

  // Warm Oud-inspired gentle plucked note
  playOudPluck(freq, startTime, duration = 2.6, level = 0.11) {
    if (!this.ctx || !this.filter) return;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const harmGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2, startTime);
    harmGain.gain.setValueAtTime(0.22, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.02, startTime + 0.9);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(level, startTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(level * 0.28, startTime + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harmonic.stop(startTime + duration + 0.05);
  }

  schedulePhrase() {
    if (!this.ctx || !this.isPlaying) return;

    // D Hijaz (Hicaz) maqam notes:
    // D4=293.66, Eb4=311.13, F#4=369.99, G4=392.00, A4=440.00, Bb4=466.16, C5=523.25, D5=587.33
    const phrases = [
      {
        drone: [146.83, 220.0], // D3 + A3
        melody: [
          { f: 293.66, t: 0.2 },  // D4
          { f: 369.99, t: 1.1 },  // F#4
          { f: 392.0, t: 2.0 },   // G4
          { f: 440.0, t: 2.8 },   // A4
          { f: 369.99, t: 4.0 },  // F#4
          { f: 311.13, t: 4.8 },  // Eb4
          { f: 293.66, t: 5.7 },  // D4
        ],
      },
      {
        drone: [146.83, 196.0], // D3 + G3
        melody: [
          { f: 440.0, t: 0.3 },   // A4
          { f: 466.16, t: 1.2 },  // Bb4
          { f: 440.0, t: 2.2 },   // A4
          { f: 392.0, t: 3.1 },   // G4
          { f: 369.99, t: 4.1 },  // F#4
          { f: 311.13, t: 5.0 },  // Eb4
          { f: 293.66, t: 5.9 },  // D4
        ],
      },
    ];

    const phrase = phrases[this.phraseIndex % phrases.length];
    const now = this.ctx.currentTime + 0.05;
    // Slight overlap (8.2s duration vs 6.4s interval) prevents any pause between phrases
    const phraseDuration = 8.2;

    phrase.drone.forEach((freq, idx) => {
      this.playNeyDrone(freq, phraseDuration, now, idx === 0 ? 0.095 : 0.055);
    });

    phrase.melody.forEach((note) => {
      this.playOudPluck(note.f, now + note.t, 2.6, 0.095);
    });

    this.phraseIndex += 1;
  }

  async start() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state !== "running") {
      return false;
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.schedulePhrase();
      this.timerId = window.setInterval(() => {
        if (this.isPlaying && this.ctx?.state === "running") {
          this.schedulePhrase();
        }
      }, 6400);
    }

    if (!this.isMuted && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.targetVolume, ctx.currentTime, 0.6);
    }
    return true;
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (!this.ctx || !this.masterGain) return;
    const target = muted ? 0 : this.targetVolume;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  toggleMute() {
    if (!this.isPlaying) {
      this.isMuted = false;
      this.start();
      return false;
    }
    const nextMuted = !this.isMuted;
    this.setMuted(nextMuted);
    return nextMuted;
  }
}

export const ambientMusic = new AmbientMusicEngine();
