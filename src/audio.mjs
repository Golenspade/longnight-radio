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
const cueVoices = new Set();

export async function enableAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;

  try {
    context ??= new AudioContext();
    if (!master) {
      master = context.createGain();
      master.gain.value = .48;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -17;
      limiter.knee.value = 10;
      limiter.ratio.value = 5;
      limiter.attack.value = .005;
      limiter.release.value = .15;
      master.connect(limiter).connect(context.destination);
    }
    if (context.state !== 'running') await context.resume();
    master.gain.setTargetAtTime(.48, context.currentTime, .008);
    return context.state === 'running';
  } catch {
    return false;
  }
}

export function silenceAudio() {
  stopForegroundAudio();
  if (!master) return;
  master.gain.setTargetAtTime(.0001, context.currentTime, .008);
}

export function stopForegroundAudio() {
  stopSignal();
  if (!master) return;
  const time = context.currentTime;
  for (const cue of cueVoices) {
    cue.gain.cancelScheduledValues(time);
    cue.gain.setValueAtTime(0, time);
  }
}

function stopSignal() {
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
  stopSignal();
  voice = signalVoice(context, master, kind, eventId, gain => {
    if (voice?.gain === gain) voice = null;
  });
  return true;
}

function signalDuration(pattern) {
  return pattern.step * pattern.scale.length + .22;
}

function signalVoice(context, destination, kind, eventId, onEnded) {
  const pattern = notes[kind] ?? notes.observation;
  const seed = eventSeed(eventId);
  const random = seededRandom(seed * 7333);
  const now = context.currentTime;
  const span = signalDuration(pattern);
  const base = (kind === 'fault' ? 290 : 425) + seed % 169;
  const gain = context.createGain();
  const sources = [];

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.24, now + 0.035);
  gain.gain.setValueAtTime(0.24, now + span * 0.62);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + span);
  gain.connect(destination);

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
    onEnded?.(gain);
  };
  noise.start(now);
  sources.push([noise, now + span]);
  return { gain, sources };
}

const clipRecordings = new Map();

export function loadClipRecording(url) {
  if (!clipRecordings.has(url)) {
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineContext) return Promise.resolve(null);
    // Keep the last few clips available for reruns without decoding the whole library.
    if (clipRecordings.size >= 8) clipRecordings.delete(clipRecordings.keys().next().value);
    const task = fetch(url).then(response => {
      if (!response.ok) throw new Error(`Audio HTTP ${response.status}`);
      return response.arrayBuffer();
    }).then(bytes => new OfflineContext(1, 1, 44100).decodeAudioData(bytes)).catch(() => {
      if (clipRecordings.get(url) === task) clipRecordings.delete(url);
      return null;
    });
    clipRecordings.set(url, task);
  }
  return clipRecordings.get(url);
}

export function playSignalRecording(buffer, onEnded, { offset = 0, limit = buffer.duration, volume = 1, fade = 0 } = {}) {
  if (context?.state !== 'running' || !master) return null;
  const duration = Math.min(buffer.duration - offset, limit);
  if (offset < 0 || !Number.isFinite(duration) || duration <= 0) return null;
  stopSignal();
  const source = context.createBufferSource();
  const gain = context.createGain();
  const started = context.currentTime;
  source.buffer = buffer;
  gain.gain.value = volume;
  if (fade > 0) {
    const ramp = Math.min(fade, duration / 2);
    gain.gain.setValueAtTime(0, started);
    gain.gain.linearRampToValueAtTime(volume, started + ramp);
    gain.gain.setValueAtTime(volume, started + duration - ramp);
    gain.gain.linearRampToValueAtTime(0, started + duration);
  }
  source.connect(gain).connect(master);
  voice = { gain, sources: [[source, started + duration]] };
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
    if (voice?.gain === gain) voice = null;
    onEnded?.();
  };
  source.start(started, offset, duration);
  return {
    progress: () => Math.min(1, (context.currentTime - started) / duration),
    stop: () => { if (voice?.gain === gain) stopSignal(); },
  };
}

const strike = (at, span, from, to = from, type = 'sine') => ({ at, span, from, to, type });
const texture = (level, band, span, flutter = 0) => ({ level, band, span, flutter });
const cues = {
  timer: { tones: [strike(0,.10,930)], level: .12 },
  'archive-sync': { tones: [strike(0,.08,780),strike(.1,.16,1170)], level: .12 },
  'door-light': { tones: [strike(0,.09,137,76,'triangle')], noise: texture(.4,820,.13), level: .15 },
  slippers: { tones: [strike(0,.09,99,70),strike(.19,.1,104,73)], noise: texture(.3,560,.34,6), level: .14 },
  'roller-door': { tones: [strike(0,.8,78,160,'triangle')], noise: texture(.65,760,.9,17), level: .15 },
  'shelf-rattle': { tones: [strike(0,.13,1700,1300),strike(.14,.2,920,630)], noise: texture(.4,1730,.31,24), level: .12 },
  'water-burst': { tones: [], noise: texture(.83,2400,1.25,9), level: .24 },
  alarm: { tones: [strike(0,.24,740,860,'triangle'),strike(.32,.24,740,860,'triangle')], level: .13 },
  crosstalk: { tones: [strike(.06,.36,450,210,'sawtooth')], noise: texture(.46,1650,.7,11), level: .10 },
  'busy-radio': { tones: [strike(0,.1,350),strike(.16,.1,350),strike(.32,.1,350)], level: .13 },
  applause: { tones: [], noise: texture(.85,1820,1.25,14), level: .15 },
  'power-cut': { tones: [strike(0,.48,360,51,'triangle')], noise: texture(.58,930,.09), level: .16 },
  'fan-roar': { tones: [strike(0,.85,86,154,'triangle')], noise: texture(.57,630,1.1,19), level: .16 },
  'fan-slow': { tones: [strike(0,1.2,133,42,'triangle')], noise: texture(.38,470,1.3,9), level: .13 },
  storm: { tones: [strike(0,.85,78,41,'sawtooth')], noise: texture(.65,880,1,13), level: .13 },
  'three-bays-ready': { tones: [strike(0,.12,440),strike(.13,.12,554),strike(.26,.21,659)], level: .14 },
  'knock-twice': { tones: [strike(0,.09,142,61),strike(.22,.10,142,61)], level: .22 },
  'calibration-chord': { tones: [strike(0,.4,330),strike(.03,.4,415),strike(.06,.45,494)], level: .11 },
  'broadcast-lights': { tones: [strike(0,.13,311),strike(.16,.13,466),strike(.32,.4,622)], level: .14 },
  'hatch-lock': { tones: [strike(0,.28,210,66,'triangle'),strike(.24,.12,435,121)], noise: texture(.62,700,.35), level: .18 },
  'engine-recede': { tones: [strike(0,1.45,107,34,'triangle')], noise: texture(.36,520,1.55,8), level: .16 },
  sneaking: { tones: [strike(0,.085,95,71),strike(.28,.07,104,72),strike(.59,.09,92,65)], level: .12 },
  'engine-ignition': { tones: [strike(0,.95,46,158,'triangle')], noise: texture(.68,725,1.1,15), level: .18 },
  cruise: { tones: [strike(0,1.4,77,80),strike(0,1.4,115,118)], level: .11 },
  'foil-fold': { tones: [], noise: texture(.7,3320,.46,27), level: .15 },
  simmer: { tones: [strike(0,.08,170,390),strike(.17,.09,210,420),strike(.39,.12,140,320),strike(.65,.08,190,400)], noise: texture(.28,650,.86,12), level: .13 },
  'instrument-stop': { tones: [strike(0,.17,440,52,'triangle')], noise: texture(.38,930,.11), level: .16 },
  collapse: { tones: [strike(0,.24,87,36)], noise: texture(.55,280,.21), level: .19 },
  static: { tones: [strike(.045, .21, 85, 132, 'triangle')], noise: texture(.39, 1600, .33, 14), level: .19 },
  door: { tones: [strike(0, .09, 116, 63, 'triangle'), strike(.16, .09, 154, 79)], noise: texture(.38, 410, .27), level: .21 },
  clink: { tones: [strike(0, .08, 1320, 1040), strike(.025, .11, 2480, 2450)], noise: texture(.20, 2700, .07), level: .14 },
  impact: { tones: [strike(0, .24, 92, 49, 'triangle'), strike(.02, .10, 150, 62)], noise: texture(.50, 380, .16), level: .23 },
  overheat: { tones: [strike(0, .24, 370, 215, 'sawtooth'), strike(.18, .22, 285, 149, 'triangle')], noise: texture(.60, 1050, .43, 18), level: .14 },
  chime: { tones: [strike(0, .13, 554), strike(.075, .18, 698)], level: .10 },
  whisper: { tones: [strike(.1, .62, 69, 56, 'triangle')], noise: texture(.42, 940, .86, 5), level: .065, attack: .18 },
  start: { tones: [strike(0, .11, 330), strike(.08, .12, 440), strike(.16, .20, 660)], level: .15 },
  advance: { tones: [strike(.03, .10, 220, 290, 'triangle'), strike(.12, .20, 740, 715)], noise: texture(.3, 1850, .16, 22), level: .12 },
  panel: { tones: [strike(0, .063, 174, 95, 'triangle')], noise: texture(.38, 810, .10), level: .15 },
  bolt: { tones: [strike(0, .058, 920, 470, 'triangle'), strike(.037, .082, 1900, 1150)], noise: texture(.36, 2650, .084), level: .16 },
  wire: { tones: [strike(0, .060, 610, 270, 'triangle'), strike(.055, .125, 830, 925)], noise: texture(.28, 2380, .07), level: .15 },
  reject: { tones: [strike(0, .13, 195, 122, 'triangle')], noise: texture(.26, 950, .12, 21), level: .17 },
  service: { tones: [strike(0, .09, 329), strike(.09, .14, 493), strike(.18, .15, 659)], level: .16 },
  power: { tones: [strike(0, .38, 109, 170, 'triangle'), strike(.08, .20, 220, 328), strike(.29, .24, 524, 525)], noise: texture(.46, 1380, .23, 12), level: .18 },
  lock: { tones: [strike(0, .06, 445, 630)], noise: texture(.15, 2040, .083), level: .15 },
  unlock: { tones: [strike(0, .14, 420, 221, 'triangle')], level: .12 },
  drawer: { tones: [strike(0, .07, 200, 117, 'triangle')], noise: texture(.36, 920, .14, 11), level: .10 },
  archive: { tones: [strike(.01, .075, 410, 270)], noise: texture(.70, 2950, .095), level: .095 },
  buy: { tones: [strike(0, .069, 950, 780), strike(.075, .10, 1440, 1410), strike(.095, .15, 1840, 1800)], level: .13 },
  hydrate: { tones: [strike(0, .083, 240, 470), strike(.06, .095, 355, 625), strike(.135, .12, 390, 700)], noise: texture(.28, 1280, .18, 13), level: .13 },
  calm: { tones: [strike(.02, .21, 340, 335), strike(.075, .23, 482, 476)], noise: texture(.53, 2490, .13), level: .10 },
  patch: { tones: [strike(0, .06, 210, 125, 'triangle'), strike(.055, .08, 970, 640, 'triangle')], noise: texture(.62, 1870, .15, 26), level: .12 },
  handoff: { tones: [strike(0, .085, 320, 218, 'triangle'), strike(.10, .19, 553), strike(.20, .18, 830)], noise: texture(.35, 1710, .13), level: .13 },
  check: { tones: [strike(0, .11, 172, 105, 'triangle'), strike(.10, .17, 460), strike(.26, .27, 690)], level: .15 },
  missed: { tones: [strike(0, .14, 205, 165, 'triangle'), strike(.11, .20, 160, 107, 'triangle')], noise: texture(.27, 810, .25), level: .18 },
  resolve: { tones: [strike(0, .24, 330), strike(.12, .26, 412), strike(.24, .35, 494), strike(.40, .31, 660)], level: .12 },
};

export function playCue(name) {
  return Boolean(startCue(name));
}

export function startCue(name, { loop = false } = {}) {
  if (context?.state !== 'running' || !master || !cues[name]) return null;
  const cue = cues[name];
  if (loop && !cue.noise) return null;
  const now = context.currentTime;
  const output = context.createGain();
  output.gain.value = cue.level;
  output.connect(master);
  cueVoices.add(output);
  const tones = loop ? [] : cue.tones;
  const sources = [];
  let pending = tones.length + Number(Boolean(cue.noise));
  const ended = (source, ...nodes) => {
    source.disconnect();
    for (const node of nodes) node.disconnect();
    pending -= 1;
    if (!pending) {
      output.disconnect();
      cueVoices.delete(output);
    }
  };
  for (const tone of tones) {
    const start = now + tone.at;
    const stop = start + tone.span;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.from, start);
    oscillator.frequency.exponentialRampToValueAtTime(tone.to, stop);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(.73, start + (cue.attack ?? .01));
    envelope.gain.exponentialRampToValueAtTime(.0001, stop);
    oscillator.connect(envelope).connect(output);
    oscillator.onended = () => ended(oscillator, envelope);
    oscillator.start(start);
    oscillator.stop(stop);
    sources.push(oscillator);
  }
  if (cue.noise) {
    const { span, band, level, flutter } = cue.noise;
    const source = context.createBufferSource();
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * span), context.sampleRate);
    const samples = buffer.getChannelData(0);
    const random = seededRandom(eventSeed(name));
    for (let i = 0; i < samples.length; i += 1) {
      const time = i / context.sampleRate;
      const attack = loop ? 1 : Math.min(1, time / (cue.attack ?? .008));
      const decay = loop ? 1 : (1 - time / span) ** 1.7;
      const pulse = !loop && flutter ? .46 + .54 * Math.sin(time * flutter * Math.PI) ** 2 : 1;
      samples[i] = (random() * 2 - 1) * level * attack * decay * pulse;
    }
    source.buffer = buffer;
    source.loop = loop;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = band;
    filter.Q.value = .8;
    source.connect(filter).connect(output);
    source.onended = () => ended(source, filter);
    source.start(now);
    sources.push(source);
  }
  return () => {
    if (!cueVoices.has(output)) return;
    const time = context.currentTime;
    output.gain.setTargetAtTime(.0001, time, .008);
    for (const source of sources) source.stop(time + .035);
  };
}
