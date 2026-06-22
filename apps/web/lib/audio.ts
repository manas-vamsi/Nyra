export interface AudioLevels {
  level: number; // overall 0..1
  bass: number; // low band 0..1
  treble: number; // high band 0..1
}

type AudioCtor = typeof AudioContext;

/**
 * Singleton mic analyser shared by the voice orb and the particle field, so the
 * whole scene reacts to the user's voice. fftSize 256 → 128 frequency bins.
 */
class AudioBus {
  levels: AudioLevels = { level: 0, bass: 0, treble: 0 };
  active = false;

  private ctx?: AudioContext;
  private analyser?: AnalyserNode;
  private data?: Uint8Array<ArrayBuffer>;
  private stream?: MediaStream;
  private raf = 0;

  /** The live mic stream (so a MediaRecorder can share it for local STT). */
  getStream(): MediaStream | undefined {
    return this.stream;
  }

  async start(): Promise<boolean> {
    if (this.active) return true;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctor: AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: AudioCtor })
          .webkitAudioContext;
      this.ctx = new Ctor();
      const src = this.ctx.createMediaStreamSource(this.stream);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;
      src.connect(this.analyser);
      this.data = new Uint8Array(this.analyser.frequencyBinCount);
      this.active = true;
      this.loop();
      return true;
    } catch {
      this.active = false;
      return false;
    }
  }

  private loop = () => {
    if (!this.analyser || !this.data) return;
    this.analyser.getByteFrequencyData(this.data);
    const n = this.data.length;
    const bassEnd = Math.max(1, Math.floor(n * 0.14));
    const trebStart = Math.floor(n * 0.6);
    let sum = 0;
    let bass = 0;
    let treble = 0;
    for (let i = 0; i < n; i++) {
      const v = this.data[i] / 255;
      sum += v;
      if (i < bassEnd) bass += v;
      if (i >= trebStart) treble += v;
    }
    this.levels.level = sum / n;
    this.levels.bass = bass / bassEnd;
    this.levels.treble = treble / Math.max(1, n - trebStart);
    this.raf = requestAnimationFrame(this.loop);
  };

  stop() {
    this.active = false;
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
    this.levels = { level: 0, bass: 0, treble: 0 };
    this.analyser = undefined;
    this.ctx = undefined;
    this.stream = undefined;
    this.data = undefined;
  }
}

export const audioBus = new AudioBus();
