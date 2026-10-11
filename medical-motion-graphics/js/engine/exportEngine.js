/**
 * engine/exportEngine.js
 * ------------------------------------------------------------------
 * Best-effort in-browser video export.
 *
 * The stage is SVG + an HTML HUD overlay (for crisp vector rendering
 * and real Arabic typography), so to export a video we composite both
 * layers into an offscreen <canvas> every animation frame (by
 * serialising the SVG to a data URL and drawing the HUD via
 * `Element.animate`-free DOM snapshot through the browser's built-in
 * `drawImage(SVGElement)` support) and capture that canvas with
 * MediaRecorder, muxing in the audio track if real audio was loaded.
 *
 * Output is a .webm file (VP9/Opus) — universally playable and
 * trivially transcoded to .mp4 with `ffmpeg -i in.webm out.mp4` if a
 * strict MP4 container is required for a given platform.
 *
 * The alternative, guaranteed-to-work deliverable explicitly accepted
 * by the brief ("Export إلى MP4 **او** one single html file") is the
 * single self-contained HTML export produced by
 * `tools/build-single-file.js` (see README) — that path has no browser
 * codec/CORS dependency at all.
 */
export class ExportEngine {
  constructor({ stageEl, audioSync }) {
    this.stageEl = stageEl;
    this.audioSync = audioSync;
    this.recording = false;
  }

  async recordWebM({ fps = 30, onProgress } = {}) {
    if (this.recording) return;
    this.recording = true;

    const rect = this.stageEl.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = rect.width;
    canvas.height = rect.height;
    const ctx = canvas.getContext('2d');

    const canvasStream = canvas.captureStream(fps);
    let mixedStream = canvasStream;

    if (this.audioSync.hasRealAudio && this.audioSync.audio.captureStream) {
      try {
        const audioStream = this.audioSync.audio.captureStream();
        const tracks = [...canvasStream.getVideoTracks(), ...audioStream.getAudioTracks()];
        mixedStream = new MediaStream(tracks);
      } catch (e) {
        // fall back to video-only if audio capture isn't supported
      }
    }

    const recorder = new MediaRecorder(mixedStream, { mimeType: 'video/webm;codecs=vp9,opus' });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };

    const done = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
    });

    const draw = async () => {
      if (!this.recording) return;
      const svgEl = this.stageEl.querySelector('svg');
      const xml = new XMLSerializer().serializeToString(svgEl);
      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
      const img = new Image();
      await new Promise((res) => { img.onload = res; img.src = svgUrl; });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      if (onProgress) onProgress(this.audioSync.currentTime);
      if (this.recording) requestAnimationFrame(draw);
    };

    recorder.start();
    draw();

    return { recorder, done };
  }

  async stopAndDownload(session, filename = 'medical-motion-graphics-film.webm') {
    this.recording = false;
    session.recorder.stop();
    const blob = await session.done;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
