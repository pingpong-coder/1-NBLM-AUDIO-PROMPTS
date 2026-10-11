// =============================================================================
// Clock — single source of truth for "now" (seconds), driven either by the
// loaded original audio track (perfect lip/action sync) or by an internal
// requestAnimationFrame clock when no audio has been supplied yet.
// =============================================================================

export class Clock {
  constructor(totalDuration, audioEl) {
    this.totalDuration = totalDuration;
    this.audioEl = audioEl;
    this.time = 0;
    this.playing = false;
    this._usingAudio = false;
    this._internalStart = 0;
    this._internalOffset = 0;
    this._listeners = new Set();
    this._raf = null;
    this._tick = this._tick.bind(this);
  }

  attachAudio(file) {
    // Only accept real audio files selected by the user via the file picker;
    // reject anything else before it ever reaches the <audio> element.
    if (!file || !file.type || !file.type.startsWith('audio/')) return;
    if (this._objectUrl) URL.revokeObjectURL(this._objectUrl);
    const url = URL.createObjectURL(file);
    // createObjectURL always yields an opaque same-origin "blob:" reference
    // (never attacker-controlled markup/script), so this is safe to assign.
    if (!url.startsWith('blob:')) return;
    this._objectUrl = url;
    this.audioEl.src = url;
    this._usingAudio = true;
    // keep internal clock roughly in sync as fallback until metadata loads
    this.audioEl.currentTime = 0;
  }

  get duration() {
    return (this._usingAudio && this.audioEl.duration && !Number.isNaN(this.audioEl.duration))
      ? this.audioEl.duration
      : this.totalDuration;
  }

  onTick(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  play() {
    this.playing = true;
    if (this._usingAudio) {
      this.audioEl.play().catch(() => {});
    } else {
      this._internalStart = performance.now() - this._internalOffset * 1000;
    }
    if (!this._raf) this._raf = requestAnimationFrame(this._tick);
  }

  pause() {
    this.playing = false;
    if (this._usingAudio) this.audioEl.pause();
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
  }

  toggle() {
    if (this.playing) this.pause(); else this.play();
  }

  seek(t) {
    const clamped = Math.max(0, Math.min(this.duration, t));
    if (this._usingAudio) {
      this.audioEl.currentTime = clamped;
    } else {
      this._internalOffset = clamped;
      this._internalStart = performance.now() - clamped * 1000;
    }
    this.time = clamped;
    this._emit();
    if (!this.playing) this._renderOnce();
  }

  _renderOnce() {
    for (const fn of this._listeners) fn(this.time, false);
  }

  _emit() {
    // no-op placeholder for symmetry / future hooks
  }

  _tick() {
    if (!this.playing) { this._raf = null; return; }
    if (this._usingAudio) {
      this.time = this.audioEl.currentTime;
      if (this.audioEl.ended) { this.playing = false; }
    } else {
      this.time = (performance.now() - this._internalStart) / 1000;
      if (this.time >= this.duration) {
        this.time = this.duration;
        this.playing = false;
      }
    }
    for (const fn of this._listeners) fn(this.time, true);
    if (this.playing) this._raf = requestAnimationFrame(this._tick);
    else this._raf = null;
  }
}
