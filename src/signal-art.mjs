const bands = ['#e5eeae', '#b9e2e9', '#d0c4e8', '#ecc69f', '#b4dbc0'];

function roundBox(context, x, y, w, h, radius, fill, outline) {
  context.beginPath();
  context.roundRect(x, y, w, h, radius);
  context.fillStyle = fill;
  context.fill();
  if (outline) {
    context.strokeStyle = outline;
    context.stroke();
  }
}

function line(context, points, color, width = 2) {
  context.beginPath();
  for (const [i, [x, y]] of points.entries()) {
    if (i) context.lineTo(x, y);
    else context.moveTo(x, y);
  }
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function hub(context, x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

function reel(context, x, y, color) {
  hub(context, x, y, 9, color);
  for (let tooth = 0; tooth < 6; tooth += 1) {
    const angle = tooth * Math.PI / 3;
    hub(context, x + Math.cos(angle) * 5.6, y + Math.sin(angle) * 5.6, 1.4, '#31413b');
  }
  hub(context, x, y, 2, '#31413b');
}

export function signalBadge(type, record) {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 160;
  canvas.className = 'signal-badge';
  canvas.dataset.signalIcon = type;
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  context.scale(2, 2);
  const color = record?.clue ? '#edca83' : bands[(record?.stage ?? 0) % bands.length];
  if (type === 'receive') {
    roundBox(context, 14, 11, 68, 58, 9, '#2b3935', '#657f72');
    const sweep = context.createLinearGradient(0, 20, 0, 63);
    sweep.addColorStop(0, '#283d30');
    sweep.addColorStop(1, '#101e1a');
    roundBox(context, 22, 18, 52, 43, 5, sweep);
    for (const radius of [10, 19]) {
      context.beginPath();
      context.arc(48, 43, radius, Math.PI, 0);
      context.strokeStyle = '#597760';
      context.stroke();
    }
    line(context, [[32, 55], [42, 46], [49, 49], [59, 34], [65, 26]], '#c6e792', 2);
    hub(context, 65, 26, 3, '#e3f5b7');
  } else if (type === 'recording') {
    roundBox(context, 7, 17, 82, 48, 5, '#314438', '#a4ae83');
    roundBox(context, 12, 22, 72, 30, 3, color);
    roundBox(context, 20, 29, 56, 15, 5, '#263b35');
    reel(context, 33, 37, '#d5dcbb');
    reel(context, 64, 37, '#d5dcbb');
    line(context, [[42, 37], [54, 37]], '#b7c396');
    line(context, [[27, 62], [32, 54], [63, 54], [68, 62]], '#9eb480', 1.5);
    for (const x of [14, 82]) hub(context, x, 59, 1.8, '#c5d1a7');
  } else {
    context.translate(48, 40);
    context.rotate(-.11);
    roundBox(context, -28, -32, 58, 63, 4, '#455848', '#83a087');
    roundBox(context, -30, -34, 54, 61, 3, color, '#466152');
    roundBox(context, -25, -29, 44, 27, 2, '#263e36');
    line(context, [[-22, -9], [-13, -9], [-9, -14], [-4, -16], [0, -11], [4, -22], [9, -9], [16, -9]], '#cdf0b4', 1.5);
    line(context, [[-23, 6], [15, 6]], '#4d6c50', 1);
    line(context, [[-23, 11], [13, 11]], '#4d6c50', 1);
    line(context, [[-23, 16], [4, 16]], '#4d6c50', 1);
    context.fillStyle = '#354b3c';
    context.font = 'bold 8px monospace';
    if (record?.stage != null) context.fillText(String(record.stage + 1).padStart(2, '0'), 7, 22);
  }
  return canvas;
}

function graphGrid(context, width, height) {
  context.fillStyle = '#14261f';
  context.fillRect(0, 0, width, height);
  context.lineWidth = 1;
  for (let x = 1; x < width; x += width / 10) line(context, [[x, 0], [x, height]], '#345141', 1);
  for (let y = 1; y < height; y += height / 4) line(context, [[0, y], [width, y]], '#345141', 1);
}

export function drawReception(canvas, peaks, tune, status, tracking, guide) {
  const { width, height } = canvas;
  const context = canvas.getContext('2d');
  graphGrid(context, width, height);
  const missing = tracking && !guide.aligned;
  const color = missing || status === 'noise' ? '#f4b197' : tracking ? '#ffe39a' : '#bedf90';
  if (guide.target) {
    const { position, width: tolerance } = guide.target;
    context.fillStyle = guide.aligned ? '#ddf7a54a' : '#6de0c92e';
    context.fillRect((position - tolerance) * width, 0, tolerance * width * 2, height);
    line(context, [[(position - tolerance) * width, 2], [(position + tolerance) * width, 2]], '#93d7bf', 3);
  }
  const points = Array.from({ length: 111 }, (_, i) => {
    const x = i / 110;
    const strength = peaks.reduce((max, peak) => Math.max(max,
      peak.amplitude * Math.exp(-.68 * ((x - peak.position) / peak.width) ** 2)
    ), 0);
    return [x * width, height * (.87 - .74 * strength)];
  });
  line(context, points, color);
  line(context, [[tune * width, 2], [tune * width, height]], '#e8ead6', 1.5);
  canvas.dataset.signalStatus = missing ? 'reacquire' : tracking ? 'recording' : status;
}

export function wavePeaks(buffer, count = 80) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const peaks = Array.from({ length: count }, (_, i) => {
    let high = 0;
    const start = Math.floor(i * buffer.length / count);
    const end = Math.floor((i + 1) * buffer.length / count);
    for (const samples of channels) {
      for (let n = start; n < end; n += 1) high = Math.max(high, Math.abs(samples[n]));
    }
    return high;
  });
  const max = Math.max(...peaks, .001);
  return peaks.map(value => value / max);
}

export function drawWaveform(canvas, peaks = [], progress = 0) {
  const { width, height } = canvas;
  const context = canvas.getContext('2d');
  graphGrid(context, width, height);
  const cursor = width * progress;
  context.fillStyle = '#364d35';
  context.fillRect(0, 0, cursor, height);
  line(context, [[0, height / 2], [width, height / 2]], '#61826b', 1);
  const unit = width / peaks.length;
  for (const [i, value] of peaks.entries()) {
    const size = Math.max(1.5, value * height * .82);
    context.fillStyle = i * unit < cursor ? '#f3edb4' : '#9ac485';
    context.fillRect(i * unit + 1, (height - size) / 2, unit * .66, size);
  }
  if (progress) line(context, [[cursor, 0], [cursor, height]], '#fff0b9', 2);
}
