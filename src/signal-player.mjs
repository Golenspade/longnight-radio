import { enableAudio, loadSignalRecording, playSignal, playSignalRecording } from './audio.mjs';
import { drawWaveform, signalBadge, wavePeaks } from './signal-art.mjs';

export function createSignalPlayer(record, node, button) {
  const kind = record.san ? 'mystery' : 'observation';
  const section = node('section', 'signal-player');
  const transport = node('div', 'signal-transport');
  const heading = node('div', 'signal-transport-title');
  const time = node('span', 'signal-audio-time', '—');
  const scope = node('canvas', 'signal-waveform');
  scope.width = 480;
  scope.height = 112;
  scope.setAttribute('aria-hidden', 'true');
  let disposed = false;
  let pending = false;
  let playback;
  let frame;
  let peaks;
  let generation = 0;

  const ready = loadSignalRecording(kind, record.key).then(buffer => {
    if (buffer && !disposed) {
      peaks = wavePeaks(buffer);
      time.textContent = `0.00 / ${buffer.duration.toFixed(2)} s`;
      section.dataset.waveform = 'ready';
      drawWaveform(scope, peaks);
    }
    return buffer;
  });
  drawWaveform(scope);

  function ended() {
    playback = null;
    cancelAnimationFrame(frame);
    if (disposed) return;
    audition.textContent = '试听电波';
    section.dataset.playing = 'false';
  }

  const audition = button('试听电波', async () => {
    if (playback) {
      generation += 1;
      playback.stop();
      ended();
      return;
    }
    if (pending) return;
    pending = true;
    const [enabled, buffer] = await Promise.all([enableAudio(), ready]);
    pending = false;
    if (!enabled || disposed) return;
    if (!buffer) {
      playSignal(kind, record.key);
      return;
    }
    const playGeneration = ++generation;
    playback = playSignalRecording(buffer, () => {
      if (disposed || playGeneration !== generation) return;
      drawWaveform(scope, peaks, 1);
      time.textContent = `${buffer.duration.toFixed(2)} / ${buffer.duration.toFixed(2)} s`;
      ended();
    });
    if (!playback) return;
    audition.textContent = '停止试听';
    section.dataset.playing = 'true';
    function update() {
      if (!playback || disposed) return;
      const progress = playback.progress();
      drawWaveform(scope, peaks, progress);
      time.textContent = `${(progress * buffer.duration).toFixed(2)} / ${buffer.duration.toFixed(2)} s`;
      frame = requestAnimationFrame(update);
    }
    update();
  }, 'primary');
  heading.append(node('strong', '', '接收录音'), time);
  transport.append(signalBadge('recording', record), heading, audition);
  section.append(transport, scope);
  return {
    section,
    dispose() {
      disposed = true;
      playback?.stop();
      playback = null;
      cancelAnimationFrame(frame);
    },
  };
}
