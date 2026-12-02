// Bloomstead — every sound is synthesized with WebAudio.
// No audio files, no network: soft plucks for the music, little blips and
// chimes for planting, watering, harvesting and the end of a day.

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let noiseBuffer = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      const len = ctx.sampleRate * 1;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return true;
    } catch (err) {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ctx || !master) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when = 0) {
    if (!ctx || !master || !noiseBuffer) return;
    const t0 = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  // A gentle pentatonic wander: C major pentatonic over a slow bass.
  const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 659, 784, 880, 1047, 880, 784, 659, 523];
  const BASS = [131, 131, 175, 196, 131, 175, 196, 262];

  function musicStep() {
    if (!ctx || !musicGain) return;
    const note = MELODY[step % MELODY.length];
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = note;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.5, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + 1);
    if (step % 4 === 0) {
      const bass = BASS[(step / 4) % BASS.length];
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.value = bass;
      bGain.gain.setValueAtTime(0, t0);
      bGain.gain.linearRampToValueAtTime(0.4, t0 + 0.05);
      bGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
      bOsc.connect(bGain);
      bGain.connect(musicGain);
      bOsc.start(t0);
      bOsc.stop(t0 + 2);
    }
    step += 1;
  }

  return {
    ensure,
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.9;
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      musicTimer = setInterval(musicStep, 520);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    play(name) {
      if (!ensure()) return;
      switch (name) {
        case 'plant':
          tone(320, 0.12, 'sine', 0.25, 0, 520);
          noise(0.08, 0.08, 900);
          break;
        case 'water':
          noise(0.45, 0.22, 1400);
          tone(220, 0.2, 'sine', 0.06, 0, 160);
          break;
        case 'harvest':
          tone(880, 0.18, 'sine', 0.22);
          tone(1318, 0.25, 'sine', 0.18, 0.07);
          break;
        case 'coin':
          tone(1318, 0.12, 'triangle', 0.2);
          tone(1760, 0.2, 'triangle', 0.15, 0.06);
          break;
        case 'pest':
          tone(300, 0.15, 'square', 0.12, 0, 90);
          break;
        case 'error':
          tone(140, 0.18, 'sawtooth', 0.12);
          break;
        case 'buy':
          tone(660, 0.1, 'triangle', 0.2);
          tone(990, 0.16, 'triangle', 0.18, 0.06);
          break;
        case 'dayend':
          tone(523, 0.2, 'sine', 0.2);
          tone(659, 0.2, 'sine', 0.2, 0.1);
          tone(784, 0.35, 'sine', 0.2, 0.2);
          break;
        case 'win':
          [523, 659, 784, 1047, 1318].forEach((f, i) => tone(f, 0.35, 'sine', 0.2, i * 0.12));
          break;
        case 'click':
          tone(600, 0.06, 'sine', 0.12);
          break;
        default:
          break;
      }
    },
  };
}
