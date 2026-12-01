const preferencesKey = 'longnight-radio:side-radio:v1';
const bound = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

export function formatFrequency(frequency) { return (frequency / 10).toFixed(1); }
export function readFrequency(text, clips) {
  const copy = String(text).trim().replace(/^FM\s*/i, '');
  const code = clips.find(clip => clip.frequency === copy);
  if (code) return Number(code.frequency);
  if (!/^\d{1,3}(?:\.\d)?$/.test(copy)) return null;
  const scaled = Math.round(Number(copy) * 10);
  return scaled >= 0 && scaled <= 1600 ? scaled : null;
}
export function radioBand(frequency, clips) {
  const clip = clips.find(item => Number(item.frequency) === frequency);
  if (clip) return { type: 'clip', clip };
  return { type: frequency >= 880 && frequency <= 990 ? 'music' : 'static' };
}
export function songFallback(src) {
  const prefix = 'https://media.vr287.com/media-store/audio/';
  return src.startsWith(prefix) ? `https://vr287.com/media-store/audio/${src.slice(prefix.length)}` : null;
}
export function radioLevel(volume, { muted, stream, tense, type }) {
  if (muted) return 0;
  return (bound(volume) / 100) * (tense ? .24 : 1) * (stream ? (type === 'music' ? .24 : .55) : 1);
}
export function nextTrack(index, length, direction, shuffle, random = Math.random) {
  if (length < 2) return 0;
  if (shuffle && direction > 0) return (index + 1 + Math.floor(random() * (length - 1))) % length;
  return (index + direction + length) % length;
}

function readPreferences(storage) {
  try {
    const data = JSON.parse(storage.getItem(preferencesKey));
    const frequency = Number.isInteger(data?.frequency) ? data.frequency : 880;
    return {
      volume: Number.isFinite(data?.volume) ? bound(data.volume) : 42,
      muted: data?.muted === true,
      stream: data?.stream === true,
      shuffle: data?.shuffle === true,
      frequency: bound(frequency, 0, 1600),
    };
  } catch {
    return { volume: 42, muted: false, stream: false, shuffle: false, frequency: 880 };
  }
}

export function createSideRadio({ root, songs, clips, assetBase, onClip }) {
  const find = id => root.getElementById(id);
  const panel = find('side-radio');
  const opener = find('radio-open');
  const audio = find('radio-audio');
  const dial = find('radio-dial');
  const input = find('radio-input');
  let storage;
  try { storage = window.localStorage; } catch { storage = undefined; }
  const preferences = readPreferences(storage);
  let powered = false;
  let tense = false;
  let sceneSilence = false;
  let track = 0;
  let mode = radioBand(preferences.frequency, clips);
  let playingItem = null;
  let blocked = false;
  let reportedGeneration = -1;
  let mediaAttempt = 0;
  let startupTimer;
  let fallbackUsed = false;
  let updatedBy = 0;
  let stationTimer;
  let staticTimer;
  let context;
  let mediaGain;
  let hiss;
  let title = '';
  let message = '';
  let source = '';

  function save() {
    try { storage?.setItem(preferencesKey, JSON.stringify(preferences)); } catch {}
  }
  function level() {
    return sceneSilence ? 0 : radioLevel(preferences.volume, { ...preferences, tense, type: mode.type });
  }
  function applyVolume() {
    if (mediaGain && context) {
      mediaGain.gain.setTargetAtTime(level(), context.currentTime, .07);
      audio.volume = 1;
    } else audio.volume = level();
    // Also mute the element so a hardware-volume-only browser can silence it immediately.
    audio.muted = sceneSilence || preferences.muted || preferences.volume === 0;
    if (hiss && context) hiss.gain.setTargetAtTime(level() * .13, context.currentTime, .04);
  }
  function setMix(isTense) {
    if (isTense === tense) return;
    tense = isTense;
    applyVolume();
  }
  function setSceneSilence(silent) {
    if (silent === sceneSilence) return;
    sceneSilence = silent;
    applyVolume();
  }
  function show(open = panel.hidden) {
    panel.hidden = !open;
    opener.setAttribute('aria-expanded', String(open));
    if (open) find('radio-power').focus({ preventScroll: true });
    else opener.focus({ preventScroll: true });
  }
  function showReadout() {
    const f = formatFrequency(preferences.frequency);
    dial.value = preferences.frequency;
    dial.setAttribute('aria-valuetext', `FM ${f}`);
    find('radio-frequency-screen').textContent = `FM ${f}`;
    panel.dataset.power = String(powered);
    find('radio-power').setAttribute('aria-pressed', String(powered));
    find('radio-power').textContent = powered ? '关机' : '开机';
    find('radio-title-line').textContent = powered ? title : '关机';
    const link = find('radio-source');
    link.hidden = !powered || !source;
    if (source) link.href = source;
    find('radio-mute').setAttribute('aria-pressed', String(preferences.muted));
    find('radio-mute').textContent = preferences.muted ? '取消静音' : '静音';
    find('radio-order').setAttribute('aria-pressed', String(preferences.shuffle));
    find('radio-order').textContent = preferences.shuffle ? '随机' : '顺序';
    find('radio-stream').setAttribute('aria-pressed', String(preferences.stream));
    find('radio-volume').value = preferences.volume;
    find('radio-volume-label').textContent = `${preferences.volume}%`;
    find('radio-help').textContent = message || 'FM 88.0–99.0 播官方歌曲。也可以输入纸条上的数字。';
  }
  function stopRadioSound() {
    clearTimeout(stationTimer);
    clearTimeout(staticTimer);
    clearTimeout(startupTimer);
    mediaAttempt += 1;
    fallbackUsed = false;
    updatedBy += 1;
    audio.pause();
    playingItem = null;
    blocked = false;
  }
  function connectNoise() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      if (!context) {
        context = new AudioContext();
        if (!audio.src) {
          const input = context.createMediaElementSource(audio);
          mediaGain = context.createGain();
          mediaGain.gain.value = level();
          input.connect(mediaGain).connect(context.destination);
        }
      }
      if (context.state === 'suspended') void context.resume().catch(() => {});
    } catch {}
  }
  function tuningNoise(clipComing) {
    if (context?.state !== 'running' || level() === 0) return;
    const now = context.currentTime;
    const duration = clipComing ? .5 : .62;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    let drift = .1;
    for (let sample = 0; sample < samples.length; sample += 1) {
      drift = (drift + Math.random() * .022 - .011) * .99;
      samples[sample] = (Math.random() * 2 - 1) * .45 + drift;
    }
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1450;
    const volume = context.createGain();
    hiss = volume;
    volume.gain.setValueAtTime(level() * .13, now);
    volume.gain.exponentialRampToValueAtTime(.0001, now + duration);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(filter).connect(volume).connect(context.destination);
    source.start(now);
    const click = context.createOscillator();
    click.frequency.setValueAtTime(214, now);
    click.frequency.exponentialRampToValueAtTime(63, now + .057);
    click.connect(volume);
    click.start(now);
    click.stop(now + .058);
    source.onended = () => {
      if (hiss === volume) hiss = null;
      source.disconnect();
      click.disconnect();
      filter.disconnect();
      volume.disconnect();
    };
  }
  function mediaSource(item) {
    const value = typeof item.src === 'string' ? item.src : '';
    return /^https:\/\//.test(value) ? value : value ? new URL(value, new URL(assetBase, location.href)).href : '';
  }
  function useFallback() {
    if (!powered || mode.type !== 'music' || fallbackUsed || !playingItem) return false;
    const alternate = songFallback(playingItem.src);
    if (!alternate) return false;
    fallbackUsed = true;
    const playhead = audio.currentTime;
    const attempt = mediaAttempt + 1;
    if (playhead > .2) audio.addEventListener('loadedmetadata', () => {
      if (attempt === mediaAttempt && Number.isFinite(audio.duration)) {
        audio.currentTime = Math.min(playhead, Math.max(0, audio.duration - .2));
      }
    }, { once: true });
    playItem(playingItem, updatedBy, alternate);
    return true;
  }
  function cannotPlay() {
    clearTimeout(startupTimer);
    if (useFallback()) return;
    blocked = true;
    message = '音频暂未接通。可切换曲目，或从出处收听。';
    showReadout();
  }
  function playItem(item, generation = updatedBy, alternate = null) {
    if (!powered || generation !== updatedBy || !item) return;
    const url = alternate ?? mediaSource(item);
    if (!url) {
      blocked = true;
      message = '此频道暂未接入音频。';
      showReadout();
      return;
    }
    const attempt = ++mediaAttempt;
    clearTimeout(startupTimer);
    playingItem = item;
    blocked = false;
    title = item.title;
    source = item.source;
    audio.crossOrigin = 'anonymous';
    audio.src = url;
    applyVolume();
    showReadout();
    if (mode.type === 'music' && songFallback(item.src) && !alternate) {
      startupTimer = setTimeout(() => {
        if (attempt === mediaAttempt && audio.currentTime === 0) useFallback();
      }, 4500);
    }
    audio.play().catch(error => {
      if (error.name === 'AbortError' || generation !== updatedBy || attempt !== mediaAttempt || !powered) return;
      cannotPlay();
    });
  }
  function scheduleStatic() {
    staticTimer = setTimeout(() => {
      if (!powered || mode.type !== 'static') return;
      if (!root.hidden) tuningNoise(false);
      scheduleStatic();
    }, 13000 + Math.random() * 6500);
  }
  function selectBand({ soft = false } = {}) {
    stopRadioSound();
    mode = radioBand(preferences.frequency, clips);
    source = '';
    title = powered ? '正在搜索' : '关机';
    message = '';
    if (powered) {
      if (mode.type === 'music') {
        title = songs.length ? songs[track].title : '暂无曲目';
        playItem(songs[track]);
      } else if (mode.type === 'clip') {
        title = '正在接入切片…';
        source = mode.clip.source;
        const generation = updatedBy;
        tuningNoise(true);
        stationTimer = setTimeout(() => playItem(mode.clip, generation), 500);
      } else {
        title = '空频道 / 沙沙声';
        if (!soft) tuningNoise(false);
        scheduleStatic();
      }
    }
    showReadout();
    save();
  }
  function goFrequency(frequency) {
    if (frequency == null) {
      message = '输入 FM 数字，如 88.0，或纸条上的数字。';
      showReadout();
      return;
    }
    connectNoise();
    preferences.frequency = frequency;
    input.value = formatFrequency(frequency);
    selectBand();
  }
  function moveTrack(direction) {
    if (!songs.length) return;
    track = nextTrack(track, songs.length, direction, preferences.shuffle);
    if (radioBand(preferences.frequency, clips).type !== 'music') preferences.frequency = 880;
    input.value = formatFrequency(preferences.frequency);
    if (!powered) {
      powered = true;
      connectNoise();
    }
    selectBand({ soft: true });
  }
  opener.addEventListener('click', () => show());
  find('radio-close').addEventListener('click', () => show(false));
  find('radio-power').addEventListener('click', () => {
    connectNoise();
    powered = !powered;
    selectBand();
  });
  find('radio-mute').addEventListener('click', () => {
    preferences.muted = !preferences.muted;
    applyVolume();
    showReadout();
    save();
  });
  find('radio-prev').addEventListener('click', () => moveTrack(-1));
  find('radio-next').addEventListener('click', () => moveTrack(1));
  find('radio-order').addEventListener('click', () => {
    preferences.shuffle = !preferences.shuffle;
    showReadout();
    save();
  });
  find('radio-stream').addEventListener('click', () => {
    preferences.stream = !preferences.stream;
    applyVolume();
    showReadout();
    save();
  });
  find('radio-volume').addEventListener('input', event => {
    preferences.volume = Number(event.currentTarget.value);
    applyVolume();
    find('radio-volume-label').textContent = `${preferences.volume}%`;
    save();
  });
  find('radio-entry').addEventListener('submit', event => {
    event.preventDefault();
    goFrequency(readFrequency(input.value, clips));
  });
  find('radio-music').addEventListener('click', () => goFrequency(880));
  dial.addEventListener('input', () => {
    input.value = formatFrequency(Number(dial.value));
    find('radio-frequency-screen').textContent = `FM ${input.value}`;
    dial.setAttribute('aria-valuetext', `FM ${input.value}`);
  });
  dial.addEventListener('change', () => goFrequency(Number(dial.value)));
  audio.addEventListener('playing', () => {
    clearTimeout(startupTimer);
    if (!powered || mode.type !== 'clip' || playingItem?.id !== mode.clip.id || reportedGeneration === updatedBy) return;
    reportedGeneration = updatedBy;
    message = '已收入电台切片档案。';
    showReadout();
    onClip(mode.clip);
  });
  audio.addEventListener('ended', () => {
    if (!powered || blocked) return;
    if (mode.type === 'music') moveTrack(1);
    if (mode.type === 'clip') {
      message = '切片播放完毕。重新调到这一频率可再听。';
      showReadout();
    }
  });
  audio.addEventListener('error', () => {
    if (powered && playingItem) cannotPlay();
  });
  input.value = formatFrequency(preferences.frequency);
  showReadout();
  applyVolume();
  return { show, setMix, setSceneSilence, powered: () => powered, frequency: () => formatFrequency(preferences.frequency) };
}
