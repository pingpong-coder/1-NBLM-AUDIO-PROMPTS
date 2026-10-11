// =============================================================================
// Video Exporter — captures the live, fully-composited film (whiteboard +
// motion graphics + HUD + captions, exactly as rendered on screen) using the
// browser's native screen/tab capture + MediaRecorder, then offers it as a
// downloadable video file (MP4 when the browser's encoder supports it,
// otherwise WebM — a true client-side MP4 muxer would require a server or a
// WASM encoder such as ffmpeg.wasm, which is intentionally not bundled here).
// =============================================================================

function pickMimeType() {
  const candidates = [
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const c of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(c)) return c;
  }
  return '';
}

export class VideoExporter {
  constructor({ clock, onProgress, onDone, onError }) {
    this.clock = clock;
    this.onProgress = onProgress || (() => {});
    this.onDone = onDone || (() => {});
    this.onError = onError || (() => {});
    this.recording = false;
  }

  async start() {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      this.onError('هذا المتصفح لا يدعم تسجيل الشاشة اللازم لتصدير الفيديو. جرّب أحدث إصدار من Chrome أو Edge.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
        preferCurrentTab: true,
      });

      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach(tr => tr.stop());
        const ext = (mimeType.includes('mp4')) ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        this.onDone(blob, ext);
        this.recording = false;
      };

      this.recorder = recorder;
      this.recording = true;
      recorder.start();

      this.clock.seek(0);
      this.clock.play();

      const total = this.clock.duration;
      const poll = () => {
        if (!this.recording) return;
        this.onProgress(Math.min(1, this.clock.time / total));
        if (this.clock.time >= total - 0.05 || !this.clock.playing) {
          this.stop();
          return;
        }
        requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);

      // Stop automatically if the user ends screen-share from the browser UI.
      stream.getVideoTracks()[0].addEventListener('ended', () => this.stop());
    } catch (err) {
      this.onError('تم إلغاء التسجيل أو رفض إذن مشاركة الشاشة.');
    }
  }

  stop() {
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop();
    }
    this.clock.pause();
    this.recording = false;
  }
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
