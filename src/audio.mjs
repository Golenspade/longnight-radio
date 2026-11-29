const notes = {
  observation: { scale: [1, 1.28, 1.53], step: 0.125, tone: 'sine', noise: 0.22 },
  fault: { scale: [1, 0.82, 0.64], step: 0.11, tone: 'triangle', noise: 0.42 },
  mystery: { scale: [1, 1.5, 1.12, 1.85], step: 0.145, tone: 'sine', noise: 0.18 },
  milestone: { scale: [1, 1.25, 1.5, 2], step: 0.16, tone: 'sine', noise: 0.15 },
};

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

let context;
let master;
let voice;

export async function enableAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;

  try {
    context ??= new AudioContext();
    if (!master) {
      master = context.createGain();
      master.gain.value = 0.48;
      master.connect(context.destination);
    }
    if (context.state !== 'running') await context.resume();
    return context.state === 'running';
  } catch {
    return false;
  }
}

export function silenceAudio() {
  if (!voice) return;
  const time = context.currentTime;
  voice.gain.gain.cancelScheduledValues(time);
  voice.gain.gain.setTargetAtTime(0.0001, time, 0.006);
  for (const [node, stopAt] of voice.sources) {
    if (stopAt > time) node.stop(Math.min(time + 0.035, stopAt));
  }
  voice = null;
}

function eventSeed(eventId) {
  return Array.from(String(eventId ?? '')).reduce((seed, letter) => (Math.imul(seed, 31) + letter.codePointAt(0)) >>> 0, 17);
}

export function playSignal(kind, eventId) {
  if (context?.state !== 'running' || !master) return false;

  silenceAudio();
  const pattern = notes[kind] ?? notes.observation;
  const seed = eventSeed(eventId);
  const random = seededRandom(seed * 7333);
  const now = context.currentTime;
  const span = pattern.step * pattern.scale.length + 0.22;
  const base = (kind === 'fault' ? 290 : 425) + seed % 169;
  const gain = context.createGain();
  const sources = [];

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.24, now + 0.035);
  gain.gain.setValueAtTime(0.24, now + span * 0.62);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + span);
  gain.connect(master);
  voice = { gain, sources };

  for (const [index, ratio] of pattern.scale.entries()) {
    const offset = now + 0.025 + pattern.step * index;
    const length = pattern.step * 1.28;
    const oscillator = context.createOscillator();
    const note = context.createGain();
    const frequency = base * ratio * (1 + (random() - 0.5) * 0.023);
    oscillator.type = pattern.tone;
    oscillator.frequency.setValueAtTime(frequency, offset);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * (kind === 'fault' ? 0.85 : 1.015), offset + length);
    note.gain.setValueAtTime(0.0001, offset);
    note.gain.exponentialRampToValueAtTime(0.49 - index * 0.025, offset + 0.020);
    note.gain.exponentialRampToValueAtTime(0.0001, offset + length);
    oscillator.connect(note).connect(gain);
    oscillator.onended = () => {
      oscillator.disconnect();
      note.disconnect();
    };
    oscillator.start(offset);
    oscillator.stop(offset + length);
    sources.push([oscillator, offset + length]);
  }

  const noise = context.createBufferSource();
  const band = context.createBiquadFilter();
  const volume = context.createGain();
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * span), context.sampleRate);
  const carrier = buffer.getChannelData(0);

  for (let i = 0; i < carrier.length; i += 1) {
    const drift = 0.30 + 0.70 * Math.sin(i / context.sampleRate * 16) ** 2;
    carrier[i] = (2 * random() - 1) * drift;
  }

  noise.buffer = buffer;
  band.type = 'bandpass';
  band.frequency.setValueAtTime(2150 + seed % 800, now);
  band.frequency.linearRampToValueAtTime(900 + seed % 300, now + span);
  band.Q.value = 0.8;
  volume.gain.value = pattern.noise;
  noise.connect(band).connect(volume).connect(gain);
  noise.onended = () => {
    noise.disconnect();
    band.disconnect();
    volume.disconnect();
    gain.disconnect();
    if (voice?.gain === gain) voice = null;
  };
  noise.start(now);
  sources.push([noise, now + span]);
  return true;
}

const cues = {
  static: { duration: .57, low: 85, high: 128, color: 1380, hiss: .31 },
  door: { duration: .30, low: 122, high: 55, color: 260, hiss: .31 },
  clink: { duration: .28, low: 1480, high: 710, color: 2300, hiss: .073 },
  impact: { duration: .23, low: 98, high: 47, color: 350, hiss: .28 },
  overheat: { duration: .48, low: 698, high: 396, color: 980, hiss: .18 },
  chime: { duration: .28, low: 702, high: 895, color: 2900, hiss: .04 },
  whisper: { duration: .88, low: 54, high: 47, color: 1120, hiss: .22 },
};

export function playCue(name) {
  if (context?.state !== 'running' || !master || !cues[name]) return false;
  const cue = cues[name];
  const now = context.currentTime;
  const stopAt = now + cue.duration;
  const output = context.createGain();
  output.gain.setValueAtTime(.0001, now);
  output.gain.exponentialRampToValueAtTime(.18, now + (name === 'whisper' ? .18 : .018));
  output.gain.exponentialRampToValueAtTime(.0001, stopAt);
  output.connect(master);

  const oscillator = context.createOscillator();
  oscillator.type = name === 'static' || name === 'overheat' ? 'triangle' : 'sine';
  oscillator.frequency.setValueAtTime(cue.low, now);
  oscillator.frequency.exponentialRampToValueAtTime(cue.high, stopAt);
  oscillator.connect(output);
  oscillator.start(now);
  oscillator.stop(stopAt);

  const source = context.createBufferSource();
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * cue.duration), context.sampleRate);
  const samples = buffer.getChannelData(0);
  const random = seededRandom(eventSeed(name));
  for (let i = 0; i < samples.length; i += 1) {
    const pulse = .4 + .6 * Math.sin(i / context.sampleRate * (name === 'whisper' ? 15 : 63)) ** 2;
    samples[i] = (random() * 2 - 1) * cue.hiss * pulse;
  }
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cue.color;
  filter.Q.value = .65;
  source.connect(filter).connect(output);
  source.start(now);
  source.onended = () => {
    oscillator.disconnect();
    source.disconnect();
    filter.disconnect();
    output.disconnect();
  };
  return true;
}
