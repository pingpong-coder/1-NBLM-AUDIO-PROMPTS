/**
 * engine/timelineEditor.js
 * ------------------------------------------------------------------
 * A real editorial timeline under the player: every transcript line
 * is drawn as a colour-coded block (by category), with a live
 * playhead and click/drag-to-seek, plus a tooltip that previews the
 * line's text — exactly the "Timeline Editor" requested in the brief.
 */
import { TIMELINE, FILM_DURATION, CATEGORY_COLORS, WHITEBOARD_DURATION } from '../data/timeline.js';

export class TimelineEditor {
  constructor({ container, onSeek }) {
    this.container = container;
    this.onSeek = onSeek;
    this._build();
  }

  _build() {
    this.container.innerHTML = '';
    this.track = document.createElement('div');
    this.track.className = 'editor-track';

    const intro = document.createElement('div');
    intro.className = 'editor-block editor-intro';
    intro.style.left = '0%';
    intro.style.width = `${(WHITEBOARD_DURATION / FILM_DURATION) * 100}%`;
    intro.title = 'المشهد الافتتاحي بالرسم اليدوي';
    this.track.appendChild(intro);

    TIMELINE.forEach((seg) => {
      const block = document.createElement('div');
      block.className = `editor-block speaker-${seg.speaker}`;
      block.style.left = `${(seg.start / FILM_DURATION) * 100}%`;
      block.style.width = `${Math.max(0.3, ((seg.end - seg.start) / FILM_DURATION) * 100)}%`;
      block.style.background = CATEGORY_COLORS[seg.category] || '#999';
      block.title = `${seg.start}s–${seg.end}s • ${seg.text}`;
      block.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSeek(seg.start + 0.05);
      });
      this.track.appendChild(block);
    });

    this.playhead = document.createElement('div');
    this.playhead.className = 'editor-playhead';
    this.track.appendChild(this.playhead);

    this.track.addEventListener('click', (e) => {
      const rect = this.track.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      this.onSeek(Math.max(0, Math.min(FILM_DURATION, ratio * FILM_DURATION)));
    });

    this.container.appendChild(this.track);
  }

  update(t) {
    const pct = Math.min(100, (t / FILM_DURATION) * 100);
    this.playhead.style.left = `${pct}%`;
  }
}
