/**
 * audioSync.js
 * ------------------------------------------------------------------
 * Drives the master clock for the whole film.
 *
 * Two modes:
 *  1. Real audio  — once the production team drops in the real
 *     recorded session (mp3/wav) via the "Load Audio" button, the
 *     <audio> element becomes the single source of truth for
 *     `currentTime`, guaranteeing perfect lip/line sync.
 *  2. Virtual clock — until real audio is attached, an internal
 *     requestAnimationFrame clock reproduces the exact schedule timing
 *     from the transcript so the whole storyboard can be previewed,
 *     scrubbed and QA'd without the final mix.
 *
 * Either way, every consumer (SceneManager, TimelineEditor, Player UI)
 * only ever talks to this one clock.
 */
export class AudioSync {
  constructor({ duration }) {
    this.duration = duration;
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.hasRealAudio = false;
    this.playing = false;
    this._virtualTime = 0;
    this._lastTick = 0;
    this._rate = 1;
    this._listeners = new Set();
    this._raf = null;

    this.audio.addEventListener('ended', () => this._stopRaf());
    this.audio.addEventListener('loadedmetadata', () => {
      if (isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.duration = this.audio.duration;
      }
    });
  }

  onTick(fn) { this._listeners.add(fn); return () => this._listeners.delete(fn); }

  loadFile(file) {
    const url = URL.createObjectURL(file);
    this.audio.src = url;
    this.hasRealAudio = true;
    this.audio.currentTime = this._virtualTime;
    return new Promise((resolve) => {
      this.audio.addEventListener('canplaythrough', resolve, { once: true });
    });
  }

  get currentTime() {
    return this.hasRealAudio ? this.audio.currentTime : this._virtualTime;
  }

  set currentTime(t) {
    const clamped = Math.max(0, Math.min(this.duration, t));
    if (this.hasRealAudio) this.audio.currentTime = clamped;
    this._virtualTime = clamped;
    this._emit();
  }

  get rate() { return this._rate; }
  set rate(r) {
    this._rate = r;
    if (this.hasRealAudio) this.audio.playbackRate = r;
  }

  play() {
    this.playing = true;
    if (this.hasRealAudio) {
      this.audio.play().catch(() => {});
    }
    this._lastTick = performance.now();
    this._loop();
  }

  pause() {
    this.playing = false;
    if (this.hasRealAudio) this.audio.pause();
    this._stopRaf();
  }

  restart() {
    this.currentTime = 0;
  }

  mute(muted) { this.audio.muted = muted; }

  _loop() {
    if (!this.playing) return;
    const now = performance.now();
    const dt = (now - this._lastTick) / 1000;
    this._lastTick = now;
    if (!this.hasRealAudio) {
      this._virtualTime = Math.min(this.duration, this._virtualTime + dt * this._rate);
      if (this._virtualTime >= this.duration) this.playing = false;
    }
    this._emit();
    if (this.playing) this._raf = requestAnimationFrame(() => this._loop());
  }

  _stopRaf() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _emit() {
    const t = this.currentTime;
    this._listeners.forEach((fn) => fn(t));
  }
}
