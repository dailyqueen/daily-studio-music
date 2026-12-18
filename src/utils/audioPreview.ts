// Lightweight Web Audio API melody preview so demo portfolio items
// actually play pleasant studio snippets without needing external MP3 files.

let activeCtx: AudioContext | null = null;
let stopTimeout: number | null = null;

const PRESETS: Record<
  'kids' | 'lullaby' | 'love' | 'story' | 'brand',
  { notes: number[]; tempoMs: number; wave: OscillatorType; gain: number }
> = {
  kids: {
    // Cheerful C major pentatonic bounce
    notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 523.25],
    tempoMs: 220,
    wave: 'triangle',
    gain: 0.12,
  },
  lullaby: {
    // Gentle music-box lullaby
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25],
    tempoMs: 420,
    wave: 'sine',
    gain: 0.1,
  },
  love: {
    // Warm romantic arpeggio
    notes: [440.0, 554.37, 659.25, 880.0, 739.99, 659.25, 554.37, 440.0],
    tempoMs: 310,
    wave: 'sine',
    gain: 0.11,
  },
  story: {
    // Whimsical storybook progression
    notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88],
    tempoMs: 300,
    wave: 'triangle',
    gain: 0.1,
  },
  brand: {
    // Catchy upbeat jingle hook
    notes: [523.25, 587.33, 659.25, 783.99, 1046.5, 783.99, 1046.5],
    tempoMs: 190,
    wave: 'triangle',
    gain: 0.11,
  },
};

export function stopPreviewAudio() {
  if (stopTimeout !== null) {
    window.clearTimeout(stopTimeout);
    stopTimeout = null;
  }
  if (activeCtx) {
    activeCtx.close().catch(() => {});
    activeCtx = null;
  }
}

export function playPreviewAudio(
  preset: 'kids' | 'lullaby' | 'love' | 'story' | 'brand',
  onEnd: () => void
) {
  stopPreviewAudio();

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    onEnd();
    return;
  }

  const ctx = new AudioCtx();
  activeCtx = ctx;
  const config = PRESETS[preset];
  const now = ctx.currentTime;

  config.notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = config.wave;
    osc.frequency.setValueAtTime(freq, now + (idx * config.tempoMs) / 1000);

    const startTime = now + (idx * config.tempoMs) / 1000;
    const dur = (config.tempoMs / 1000) * 1.15;

    gainNode.gain.setValueAtTime(0.001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(config.gain, startTime + 0.03);
    gainNode.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  });

  const totalMs = config.notes.length * config.tempoMs + 250;
  stopTimeout = window.setTimeout(() => {
    stopPreviewAudio();
    onEnd();
  }, totalMs);
}
