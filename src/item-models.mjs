import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, cable, disc, object, panel, ring } from './instrument-parts.mjs';
import { numberNotes } from './campaign-data.mjs';

const tau = Math.PI * 2;
const ink = '#263c40';
const cream = '#f5e8c7';
const gold = '#d69a49';
const steel = '#93aba6';

function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function cylinder(g, m, x, y, z, top, bottom, height, segments = 40) {
  return object(g, new THREE.CylinderGeometry(top, bottom, height, segments), m, x, y, z);
}

function turned(g, m, profile, segments = 56) {
  const pts = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  return object(g, new THREE.LatheGeometry(pts, segments), m, 0, 0, 0);
}

function ball(g, m, x, y, z, rx, ry = rx, rz = rx) {
  const mesh = object(g, new THREE.SphereGeometry(1, 20, 14), m, x, y, z);
  mesh.scale.set(rx, ry, rz);
  return mesh;
}

function strut(g, m, a, b, radius) {
  const start = new THREE.Vector3(...a),
    end = new THREE.Vector3(...b);
  const delta = end.clone().sub(start);
  const mesh = cylinder(g, m, 0, 0, 0, radius, radius, delta.length(), 12);
  mesh.position.copy(start.addScaledVector(delta, 0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}

function shapePiece(g, m, outline, depth, x = 0, y = 0, z = 0, bevel = 0.008) {
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geometry.translate(0, 0, -depth / 2);
  return object(g, geometry, m, x, y, z);
}

function polygon(points) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

function bolt(g, mat, x, y, z, r = 0.041) {
  disc(g, mat(steel, 0.48), x, y, z, r, 0.023, 12);
  box(g, mat(ink), x, y, z + 0.013, r * 1.29, r * 0.24, 0.004).rotation.z = 0.57;
}

function surface(w, h, paint, fallback) {
  if (typeof document === 'undefined') return new THREE.MeshStandardMaterial({ color: fallback });
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = fallback;
  ctx.fillRect(0, 0, w, h);
  paint(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.84 });
}

function text(c, label, x, y, px, color = ink, weight = 700, align = 'center') {
  c.font = weight + ' ' + px + 'px ui-monospace, Menlo, monospace';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(label, x, y);
}

function stroke(c, points, color, width = 2) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function band(g, radius, y, height, material) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, 64, 1, true, -Math.PI);
  return object(g, geo, material, 0, y, 0);
}

function flatPrint(g, m, x, y, z, w, h) {
  return object(g, new THREE.PlaneGeometry(w, h), m, x, y, z);
}

function paintBand(bg, fg, paint) {
  return surface(
    768,
    192,
    (c, w, h) => {
      c.fillStyle = fg;
      c.fillRect(0, 8, w, 5);
      c.fillRect(0, h - 14, w, 5);
      for (let x = 18; x < 228; x += 11) {
        c.fillRect(x, 37, x % 3 === 0 ? 5 : 2, x % 2 === 0 ? 55 : 37);
        c.fillRect(x + 537, 112, 3, 32);
      }
      paint(c);
    },
    bg,
  );
}

function flask(g, m) {
  const glaze = m('#e2dcbd', 0.08, 0.28),
    green = m('#3d827b', 0.22),
    brass = m(gold, 0.55);
  const body = group(g);
  body.scale.z = 0.76;
  turned(body, glaze, [
    [0, -0.8],
    [0.34, -0.8],
    [0.5, -0.74],
    [0.59, -0.56],
    [0.62, -0.38],
    [0.62, 0.18],
    [0.59, 0.36],
    [0.49, 0.52],
    [0.25, 0.63],
    [0.2, 0.74],
    [0, 0.74],
  ]);
  turned(body, green, [
    [0.34, -0.802],
    [0.43, -0.795],
    [0.5, -0.75],
    [0.535, -0.705],
  ]);
  band(
    body,
    0.623,
    -0.12,
    0.25,
    paintBand('#437f75', cream, (c) => {
      text(c, 'FIELD', 386, 93, 88, cream);
    }),
  );
  cylinder(g, brass, 0, 0.695, 0, 0.22, 0.22, 0.085);
  cylinder(g, green, 0, 0.8, 0, 0.245, 0.25, 0.15);
  cylinder(g, glaze, 0, 0.899, 0, 0.205, 0.235, 0.065);
  for (const s of [-1, 1]) {
    disc(g, brass, s * 0.47, 0.39, 0.16, 0.074, 0.07);
    cable(
      g,
      m('#a36c42'),
      [
        [s * 0.49, 0.38, 0.16],
        [s * 0.66, 0.61, 0.12],
        [s * 0.61, 0.88, -0.04],
        [s * 0.43, 0.98, -0.09],
      ],
      0.034,
    );
  }
  cable(
    g,
    m('#a36c42'),
    [
      [-0.43, 0.98, -0.09],
      [-0.23, 1.03, -0.12],
      [0.18, 1.03, -0.12],
      [0.43, 0.98, -0.09],
    ],
    0.034,
  );
}

function knob(g, m) {
  const mount = group(g);
  mount.rotation.x = -0.34;
  disc(mount, m('#3e514d'), 0, 0, -0.11, 0.78, 0.19, 64);
  disc(mount, m('#d7cfad', 0.33), 0, 0, -0.003, 0.76, 0.035, 64);
  disc(mount, m('#273a39'), 0, 0, 0.025, 0.704, 0.03, 64);
  for (let i = 0; i < 31; i++) {
    const a = ((-125 + (i * 250) / 30) * Math.PI) / 180,
      major = i % 5 === 0;
    const t = box(
      mount,
      m(major ? cream : '#aebca4'),
      Math.sin(a) * 0.626,
      Math.cos(a) * 0.626,
      0.053,
      major ? 0.028 : 0.014,
      major ? 0.122 : 0.062,
      0.012,
    );
    t.rotation.z = -a;
  }
  const grip = group(mount, 0, 0, 0.045);
  grip.rotation.x = Math.PI / 2;
  const body = m('#be8b42', 0.55, 0.33);
  turned(grip, body, [
    [0, -0.01],
    [0.45, -0.01],
    [0.485, 0.015],
    [0.475, 0.11],
    [0.427, 0.16],
    [0.427, 0.42],
    [0.399, 0.456],
    [0.33, 0.48],
    [0, 0.48],
  ]);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    cylinder(grip, m('#d9a953', 0.58), Math.sin(a) * 0.425, 0.29, Math.cos(a) * 0.425, 0.021, 0.021, 0.236, 8);
  }
  cylinder(grip, m('#e6bd72', 0.5), 0, 0.478, 0, 0.338, 0.36, 0.025);
  const top = group(mount, 0, 0, 0.55);
  top.rotation.z = -0.55;
  panel(top, m('#493b2a'), 0, 0.218, 0, 0.082, 0.305, 0.022, 0.026);
  panel(top, m('#faeac4'), 0, 0.224, 0.014, 0.039, 0.255, 0.01, 0.012);
}

function headphones(g, m) {
  const metal = m('#98b6ad', 0.52),
    shells = m('#39656b', 0.32),
    pad = m('#2c393c'),
    accent = m('#e49f76', 0.18);
  const path = (rx, ry, off = 0) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return [Math.cos(a) * rx, Math.sin(a) * ry + off, 0];
    });
  cable(g, metal, path(0.7, 0.78, 0.015), 0.047);
  cable(g, pad, path(0.655, 0.68, 0.038).slice(1, -1), 0.089);
  for (const s of [-1, 1]) {
    const ear = group(g, s * 0.44, 0.666, 0.005);
    ear.rotation.z = -s * 0.3;
    shapePiece(
      ear,
      shells,
      polygon([
        [-0.208, -0.11],
        [0.19, -0.11],
        [s * 0.04, 0.293],
      ]),
      0.16,
    );
    shapePiece(
      ear,
      accent,
      polygon([
        [-0.134, -0.073],
        [0.121, -0.073],
        [s * 0.02, 0.172],
      ]),
      0.013,
      0,
      0,
      0.094,
    );
    const cup = group(g, s * 0.65, -0.126, 0);
    cup.rotation.z = s * 0.115;
    cup.rotation.y = s * -0.3;
    const cupDisk = (color, x, r, d) => {
      const part = disc(cup, color, x, 0, 0, r, d, 40);
      part.rotation.set(0, 0, Math.PI / 2);
      part.scale.z = 1.1;
      return part;
    };
    cupDisk(pad, -s * 0.089, 0.303, 0.13);
    cupDisk(shells, s * 0.024, 0.309, 0.165);
    cupDisk(accent, s * 0.124, 0.23, 0.025);
    cupDisk(shells, s * 0.147, 0.205, 0.03);
    for (let i = -1; i <= 1; i++) {
      box(cup, metal, s * 0.167, i * 0.063, 0, 0.018, 0.017, 0.139 - Math.abs(i) * 0.028);
    }
    cable(
      cup,
      metal,
      [
        [s * 0.125, 0.11, -0.256],
        [s * 0.19, 0.235, -0.188],
        [s * 0.182, 0.351, 0],
        [s * 0.19, 0.235, 0.188],
        [s * 0.125, 0.11, 0.256],
      ],
      0.024,
    );
  }
  cable(
    g,
    pad,
    [
      [-0.67, -0.37, -0.02],
      [-0.73, -0.55, 0.03],
      [-0.55, -0.675, 0.13],
      [-0.41, -0.62, 0.2],
    ],
    0.028,
  );
  strut(g, metal, [-0.425, -0.641, 0.2], [-0.32, -0.535, 0.2], 0.023);
}

function turbine(g, m) {
  const body = m('#526261', 0.36),
    border = m('#ac7251', 0.44),
    blade = m('#adc0ae', 0.4, 0.38);
  const shape = polygon([
    [-0.61, -0.71],
    [0.61, -0.71],
    [0.72, -0.6],
    [0.72, 0.59],
    [0.61, 0.71],
    [-0.61, 0.71],
    [-0.72, 0.59],
    [-0.72, -0.59],
  ]);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.588, 0, tau, true);
  shape.holes.push(hole);
  shapePiece(g, body, shape, 0.38, 0, 0, 0, 0.024);
  for (const z of [-0.201, 0.209]) {
    ring(g, border, 0, 0, z, 0.584, 0.038);
    for (const x of [-0.6, 0.6]) for (const y of [-0.59, 0.59]) bolt(g, m, x, y, z, 0.045);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + 0.41;
    strut(g, body, [0, 0, -0.19], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, -0.19], 0.037);
  }
  const fin = new THREE.Shape();
  fin.moveTo(0.1, -0.08);
  fin.bezierCurveTo(0.23, -0.17, 0.39, -0.21, 0.53, -0.19);
  fin.quadraticCurveTo(0.555, -0.09, 0.55, 0.024);
  fin.bezierCurveTo(0.38, -0.019, 0.29, 0.09, 0.146, 0.115);
  fin.closePath();
  for (let i = 0; i < 8; i++) shapePiece(g, blade, fin, 0.038, 0, 0, 0.045).rotation.z = (i * tau) / 8;
  disc(g, body, 0, 0, 0.083, 0.197, 0.13, 48);
  disc(g, m('#e8a04d', 0.45), 0, 0, 0.159, 0.146, 0.037, 32);
  disc(g, m('#534b3c'), 0, 0, 0.183, 0.052, 0.024, 6);
  cable(
    g,
    m('#6d4130'),
    [
      [0.61, -0.54, -0.13],
      [0.83, -0.56, -0.13],
      [0.86, -0.76, -0.14],
      [0.67, -0.84, -0.17],
    ],
    0.033,
  );
  box(g, m('#393b36'), 0.62, -0.84, -0.17, 0.14, 0.089, 0.1);
}

function antenna(g, m) {
  const metal = m('#b3bfb3', 0.42),
    frame = m('#576c68', 0.36),
    warm = m('#ce8758', 0.35);
  const mast = group(g, 0, -0.2, 0);
  cylinder(mast, frame, 0, -0.17, 0, 0.076, 0.092, 0.7);
  cylinder(mast, metal, 0, 0.11, 0, 0.052, 0.053, 0.48);
  cylinder(mast, warm, 0, -0.28, 0, 0.119, 0.119, 0.12);
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3 + 0.28,
      foot = [Math.cos(a) * 0.54, -0.72, Math.sin(a) * 0.54];
    strut(mast, frame, [0, -0.2, 0], foot, 0.043);
    strut(mast, metal, [0, -0.5, 0], [foot[0] * 0.65, -0.54, foot[2] * 0.65], 0.021);
    ball(mast, warm, ...foot, 0.076, 0.033, 0.075);
  }
  const dish = group(g, 0, 0.36, 0);
  dish.rotation.x = -0.78;
  dish.rotation.y = -0.15;
  const parab = group(dish);
  parab.rotation.x = Math.PI / 2;
  turned(
    parab,
    m('#dbddc5', 0.2, 0.4),
    [
      [0.04, -0.12],
      [0.22, -0.11],
      [0.45, -0.055],
      [0.68, 0.077],
      [0.723, 0.123],
      [0.72, 0.162],
      [0.665, 0.129],
      [0.45, 0.007],
      [0.21, -0.055],
      [0.05, -0.065],
    ],
    64,
  );
  ring(dish, frame, 0, 0, 0.151, 0.717, 0.023);
  disc(dish, frame, 0, 0, -0.113, 0.12, 0.104, 24);
  disc(dish, warm, 0, 0, -0.056, 0.065, 0.02, 6);
  cable(
    g,
    frame,
    [
      [0, 0.32, -0.14],
      [0.12, 0.19, -0.32],
      [0.135, -0.08, -0.19],
      [0.055, -0.46, -0.04],
    ],
    0.019,
  );
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    const p = (r) => [r * Math.cos(a), r * Math.sin(a)];
    cable(
      dish,
      metal,
      [
        [...p(0.1), -0.127],
        [...p(0.31), -0.1],
        [...p(0.53), -0.018],
        [...p(0.71), 0.112],
      ],
      0.013,
    );
  }
  for (let i = 0; i < 3; i++) {
    const a = (tau * i) / 3 + 0.25;
    strut(dish, frame, [0.635 * Math.cos(a), 0.635 * Math.sin(a), 0.128], [0, 0, 0.48], 0.021);
  }
  disc(dish, warm, 0, 0, 0.477, 0.084, 0.161, 20);
  disc(dish, metal, 0, 0, 0.578, 0.102, 0.052, 20);
}

function decoder(g, m) {
  const casing = m('#56686a', 0.31),
    edges = m('#324447', 0.34),
    ivory = m('#d1cbae', 0.25);
  panel(g, casing, 0, 0, 0, 1.5, 0.87, 0.7, 0.095);
  for (const x of [-0.7, 0.7]) panel(g, edges, x, 0, 0.004, 0.103, 0.92, 0.73, 0.043);
  panel(g, ivory, 0, 0.01, 0.374, 1.31, 0.72, 0.079, 0.055);
  panel(g, edges, -0.163, 0.065, 0.426, 0.8, 0.41, 0.064, 0.035);
  const crt = surface(
    384,
    144,
    (c, w, h) => {
      for (let x = 10; x < w; x += 24)
        stroke(
          c,
          [
            [x, 0],
            [x, h],
          ],
          '#35676b',
          1,
        );
      for (let y = 8; y < h; y += 24)
        stroke(
          c,
          [
            [0, y],
            [w, y],
          ],
          '#35676b',
          1,
        );
      stroke(
        c,
        [
          [12, 85],
          [43, 85],
          [51, 76],
          [65, 86],
          [101, 86],
          [111, 37],
          [125, 111],
          [137, 66],
          [154, 85],
          [190, 85],
          [201, 62],
          [214, 85],
          [242, 85],
          [253, 41],
          [262, 99],
          [277, 66],
          [288, 85],
          [370, 85],
        ],
        '#afe1c6',
        6,
      );
      text(c, 'KEY // SYNC', 16, 23, 18, '#c8e6c3', 650, 'left');
    },
    '#1e4248',
  );
  flatPrint(g, crt, -0.164, 0.069, 0.477, 0.714, 0.315);
  for (let i = 0; i < 3; i++) {
    const x = 0.39 + i * 0.075;
    disc(g, m(i === 1 ? '#b3d779' : '#e39a6c'), x, 0.22, 0.44, 0.023, 0.023, 20);
  }
  disc(g, edges, 0.464, -0.02, 0.441, 0.13, 0.062, 40);
  disc(g, m(gold, 0.48), 0.464, -0.02, 0.486, 0.104, 0.072, 16);
  box(g, m(cream), 0.484, 0.023, 0.528, 0.016, 0.055, 0.008).rotation.z = -0.42;
  for (let i = 0; i < 6; i++) box(g, edges, -0.464 + i * 0.114, -0.223, 0.423, 0.073, 0.04, 0.025);
  for (const x of [-0.51, 0.51]) {
    disc(g, edges, x, -0.3, 0.427, 0.024, 0.02, 16);
    for (const z of [-0.22, -0.087, 0.046, 0.179]) box(g, edges, x, 0.473, z, 0.212, 0.015, 0.024);
  }
  for (let i = 0; i < 3; i++) {
    const port = disc(g, m(i === 1 ? gold : steel, 0.45), -0.44 + i * 0.23, 0.02, -0.401, 0.077, 0.1, 10);
    port.rotation.x = -Math.PI / 2;
    disc(g, edges, port.position.x, 0.02, -0.461, 0.043, 0.026);
  }
}

function compass(g, m) {
  const brass = m('#c99c59', 0.53, 0.38),
    dark = m('#3b5b57', 0.35);
  const casework = group(g);
  casework.rotation.x = -0.42;
  disc(casework, dark, 0, 0, -0.07, 0.63, 0.234, 64);
  disc(casework, brass, 0, 0, 0.044, 0.61, 0.084, 64);
  const face = surface(
    512,
    512,
    (c) => {
      c.translate(256, 256);
      for (let i = 0; i < 72; i++) {
        c.save();
        c.rotate((i * tau) / 72);
        stroke(
          c,
          [
            [0, -221],
            [0, i % 6 === 0 ? -187 : -210],
          ],
          i % 6 === 0 ? '#e6ca88' : '#76928a',
          i % 6 === 0 ? 5 : 2,
        );
        c.restore();
      }
      ['N', 'E', 'S', 'W'].forEach((v, i) => {
        const a = (i * Math.PI) / 2;
        text(c, v, Math.sin(a) * 161, -Math.cos(a) * 161, 35, '#f3d899');
      });
      c.beginPath();
      c.arc(0, 0, 121, 0, tau);
      c.strokeStyle = '#7f9d88';
      c.lineWidth = 3;
      c.stroke();
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4);
        stroke(
          c,
          [
            [0, -108],
            [0, -39],
          ],
          '#89a99a',
          2,
        );
        c.restore();
      }
    },
    '#254846',
  );
  object(casework, new THREE.CircleGeometry(0.558, 64), face, 0, 0, 0.091);
  ring(casework, brass, 0, 0, 0.11, 0.569, 0.031);
  const rose = group(casework, 0, 0, 0.126);
  rose.rotation.z = -0.47;
  for (let i = 0; i < 4; i++) {
    const r = i % 2 === 0 ? 0.453 : 0.305;
    const arm = group(rose);
    arm.rotation.z = (i * Math.PI) / 2;
    shapePiece(
      arm,
      m(i === 0 ? '#df805a' : '#d7bb7f', 0.35),
      polygon([
        [0, r],
        [-0.075, 0.04],
        [0, -0.02],
      ]),
      0.025,
    );
    shapePiece(
      arm,
      m(i === 0 ? '#b35d42' : '#899785', 0.38),
      polygon([
        [0, r],
        [0, -0.02],
        [0.075, 0.04],
      ]),
      0.027,
    );
  }
  ball(casework, brass, 0, 0, 0.168, 0.081, 0.081, 0.043);
  const rim = ring(casework, m('#9f7648', 0.47), 0, 0, 0, 0.733, 0.03);
  rim.rotation.y = -0.43;
  const arch = ring(casework, brass, 0, 0, -0.04, 0.742, 0.022);
  arch.rotation.x = 1.12;
  for (const s of [-1, 1]) ball(casework, brass, s * 0.65, 0, -0.015, 0.082, 0.054, 0.058);
  ring(casework, brass, 0, 0.824, -0.043, 0.103, 0.028);
}

function water(g, m) {
  const glass = m('#74a9a1', 0.1, 0.24),
    metal = m('#a8aaa1', 0.4),
    lid = m('#40675e', 0.24);
  turned(g, glass, [
    [0, -0.76],
    [0.28, -0.76],
    [0.36, -0.718],
    [0.39, -0.6],
    [0.39, 0.24],
    [0.373, 0.34],
    [0.29, 0.43],
    [0.209, 0.514],
    [0.208, 0.655],
    [0.231, 0.678],
    [0.231, 0.723],
    [0, 0.723],
  ]);
  for (const y of [-0.66, -0.61, 0.276]) {
    const rib = ring(g, glass, 0, y, 0, 0.381, 0.01);
    rib.rotation.x = Math.PI / 2;
  }
  band(
    g,
    0.392,
    -0.106,
    0.55,
    paintBand('#e3ddc0', '#39776f', (c) => {
      text(c, 'H₂O', 385, 91, 93, '#326a64');
      text(c, 'POTABLE', 386, 151, 19, '#38655f');
    }),
  );
  cylinder(g, metal, 0, 0.621, 0, 0.228, 0.227, 0.061);
  cylinder(g, lid, 0, 0.736, 0, 0.248, 0.249, 0.141, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    cylinder(g, lid, Math.sin(a) * 0.247, 0.736, Math.cos(a) * 0.247, 0.009, 0.009, 0.103, 6);
  }
  cylinder(g, metal, 0, 0.81, 0, 0.214, 0.229, 0.015);
}

function isotonic(g, m) {
  const blue = m('#4699ad', 0.23, 0.29),
    neck = m('#28526a', 0.28),
    rim = m('#b3e0cf', 0.22);
  turned(
    g,
    blue,
    [
      [0, -0.8],
      [0.31, -0.8],
      [0.391, -0.72],
      [0.415, -0.58],
      [0.39, -0.42],
      [0.372, -0.32],
      [0.39, -0.21],
      [0.39, 0.248],
      [0.38, 0.31],
      [0.32, 0.43],
      [0.24, 0.47],
      [0.22, 0.54],
      [0, 0.54],
    ],
    48,
  );
  cylinder(g, neck, 0, 0.523, 0, 0.239, 0.239, 0.1, 32);
  cylinder(g, rim, 0, 0.608, 0, 0.304, 0.285, 0.105, 32);
  cylinder(g, blue, 0, 0.704, 0, 0.286, 0.304, 0.117, 32);
  for (const s of [-1, 1]) {
    const pts = [
      [s * 0.1, 0.7],
      [s * 0.27, 0.7],
      [s * 0.27, 0.908],
    ];
    shapePiece(g, blue, polygon(pts), 0.23, 0, 0, -0.01, 0.012);
    shapePiece(
      g,
      m('#e2b899'),
      polygon([
        [s * 0.145, 0.731],
        [s * 0.251, 0.731],
        [s * 0.245, 0.85],
      ]),
      0.012,
      0,
      0,
      0.131,
    );
  }
  band(
    g,
    0.394,
    -0.039,
    0.514,
    paintBand('#236383', '#b9ead6', (c) => {
      c.fillStyle = '#dfec95';
      c.beginPath();
      c.moveTo(403, 26);
      c.lineTo(347, 105);
      c.lineTo(379, 105);
      c.lineTo(358, 165);
      c.lineTo(432, 81);
      c.lineTo(398, 81);
      c.closePath();
      c.fill();
      text(c, 'ION', 316, 99, 31, '#f1f1c9', 800);
      text(c, '+', 457, 99, 42, '#eff1c2');
    }),
  );
  for (const y of [-0.61, -0.545]) {
    const rib = ring(g, rim, 0, y, 0, 0.408, 0.013);
    rib.rotation.x = Math.PI / 2;
  }
}

function spray(g, m) {
  const paint = m('#80ad78', 0.12, 0.38),
    nozzle = m('#e8dfc0'),
    dark = m('#3a594d');
  turned(g, paint, [
    [0, -0.7],
    [0.23, -0.7],
    [0.309, -0.665],
    [0.344, -0.585],
    [0.344, 0.159],
    [0.308, 0.254],
    [0.197, 0.327],
    [0.153, 0.417],
    [0, 0.417],
  ]);
  band(
    g,
    0.346,
    -0.244,
    0.5,
    paintBand('#dce2bb', '#427258', (c) => {
      c.save();
      c.translate(384, 92);
      c.rotate(-0.54);
      c.beginPath();
      c.moveTo(0, 55);
      c.quadraticCurveTo(-68, -6, -5, -65);
      c.quadraticCurveTo(53, -7, 0, 55);
      c.fillStyle = '#54805f';
      c.fill();
      stroke(
        c,
        [
          [0, 45],
          [-3, -41],
        ],
        '#d6dba9',
        4,
      );
      c.restore();
      text(c, 'MINT', 468, 106, 29, '#426d56', 700);
    }),
  );
  cylinder(g, dark, 0, 0.405, 0, 0.202, 0.201, 0.153, 24);
  cylinder(g, nozzle, 0, 0.552, 0, 0.099, 0.106, 0.184);
  const pump = group(g, 0, 0.65, 0);
  pump.rotation.y = 0.2;
  panel(pump, nozzle, 0, 0, 0.059, 0.224, 0.169, 0.45, 0.041);
  disc(pump, dark, 0, 0, 0.307, 0.063, 0.025, 18);
  disc(pump, m('#9aa58c'), 0, 0, 0.323, 0.039, 0.01, 20);
  disc(pump, dark, 0, 0, 0.331, 0.014, 0.006, 16);
  for (let i = 0; i < 4; i++) box(pump, m('#bfbda6'), 0, 0.104, -0.085 + i * 0.052, 0.11, 0.006, 0.009);
}

function coffee(g, m) {
  const enamel = m('#985239', 0.19, 0.34),
    inside = m('#e6dabe', 0.15, 0.37),
    coffeeMat = m('#452b24', 0.12, 0.26);
  turned(g, enamel, [
    [0, -0.54],
    [0.39, -0.54],
    [0.47, -0.5],
    [0.502, -0.408],
    [0.527, 0.452],
    [0.54, 0.487],
    [0.533, 0.503],
    [0.504, 0.503],
    [0.486, 0.414],
    [0.463, -0.414],
    [0.414, -0.47],
    [0, -0.47],
  ]);
  turned(g, inside, [
    [0.468, -0.389],
    [0.485, 0.351],
    [0.501, 0.47],
    [0.522, 0.489],
    [0.539, 0.476],
    [0.549, 0.497],
    [0.544, 0.524],
    [0.516, 0.535],
    [0.496, 0.509],
    [0.48, 0.44],
  ]);
  cylinder(g, coffeeMat, 0, 0.415, 0, 0.49, 0.485, 0.014, 64);
  const gleam = group(g, 0, 0.424, 0);
  gleam.rotation.x = -Math.PI / 2;
  const swirl = object(gleam, new THREE.TorusGeometry(0.368, 0.007, 6, 40, 1.43), m('#8e6751', 0.11), 0, 0, 0);
  swirl.rotation.z = 1.03;
  cable(
    g,
    enamel,
    [
      [0.469, 0.359, 0],
      [0.727, 0.381, 0],
      [0.886, 0.272, 0],
      [0.915, 0.057, 0],
      [0.84, -0.16, 0],
      [0.697, -0.3, 0],
      [0.476, -0.32, 0],
    ],
    0.08,
  );
  for (const y of [-0.31, 0.35]) ball(g, enamel, 0.484, y, 0, 0.081, 0.09, 0.099);
  // Stencilled coffee bean is painted directly onto the curved enamel.
  const label = surface(
    512,
    128,
    (c) => {
      c.clearRect(0, 0, 512, 128);
      c.fillStyle = '#f2d6a8';
      c.save();
      c.translate(255, 63);
      c.rotate(0.51);
      c.beginPath();
      c.ellipse(0, 0, 18, 40, 0, 0, tau);
      c.fill();
      c.beginPath();
      c.moveTo(3, -33);
      c.bezierCurveTo(-15, -10, 17, 6, -3, 34);
      c.strokeStyle = '#985239';
      c.lineWidth = 4;
      c.stroke();
      c.restore();
      stroke(
        c,
        [
          [214, 84],
          [180, 84],
        ],
        '#edc498',
        3,
      );
      stroke(
        c,
        [
          [295, 84],
          [332, 84],
        ],
        '#edc498',
        3,
      );
    },
    '#985239',
  );
  label.transparent = true;
  label.depthWrite = false;
  const coffeeLabel = new THREE.CylinderGeometry(0.528, 0.516, 0.44, 64, 1, true, -Math.PI);
  object(g, coffeeLabel, label, 0, -0.006, 0);
}

function tape(g, m) {
  const winding = group(g);
  winding.rotation.set(-0.49, 0.09, -0.1);
  const metal = m('#acb4b2', 0.47, 0.39),
    edge = m('#9b9d8f', 0.29),
    core = m('#bf9b67', 0.1, 0.77);
  const spool = group(winding);
  spool.rotation.x = Math.PI / 2;
  turned(
    spool,
    metal,
    [
      [0.344, -0.275],
      [0.642, -0.275],
      [0.663, -0.247],
      [0.661, 0.234],
      [0.64, 0.267],
      [0.344, 0.267],
    ],
    64,
  );
  turned(
    spool,
    core,
    [
      [0.361, 0.268],
      [0.329, 0.267],
      [0.322, 0.251],
      [0.322, -0.257],
      [0.335, -0.278],
      [0.367, -0.277],
    ],
    64,
  );
  for (const z of [-0.276, 0.272]) {
    for (const r of [0.37, 0.409, 0.461, 0.516, 0.566, 0.611, 0.638]) {
      ring(winding, edge, 0, 0, z, r, 0.004);
    }
  }
  // A peeled tab keeps the construction readable in a side view.
  const sections = [
    [-0.52, -0.36],
    [-0.65, -0.29],
    [-0.76, -0.17],
    [-0.85, -0.035],
    [-0.96, 0.01],
    [-1.065, -0.011],
  ];
  const verts = [],
    idx = [];
  sections.forEach(([x, y], i) => {
    verts.push(x, y, -0.235, x, y, 0.226);
    if (i) idx.push(2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 2, 2 * i + 1, 2 * i - 1);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const silver = m('#b9c4bc', 0.4);
  silver.side = THREE.DoubleSide;
  object(winding, geo, silver, 0, 0, 0);
}

function ice(g, m) {
  const frost = m('#8bc9d2', 0.13, 0.26),
    blue = m('#508cad', 0.21),
    violet = m('#726b92', 0.22);
  const ribs = [
    [0, -0.89],
    [0.23, -0.89],
    [0.318, -0.85],
    [0.345, -0.793],
  ];
  for (let i = 0; i < 3; i++) {
    const y = -0.741 + i * 0.087;
    ribs.push([0.348, y], [0.331, y + 0.021], [0.345, y + 0.053]);
  }
  ribs.push(
    [0.333, -0.45],
    [0.327, -0.34],
    [0.337, -0.27],
    [0.337, 0.158],
    [0.351, 0.208],
    [0.345, 0.251],
    [0.328, 0.301],
    [0.282, 0.394],
    [0.197, 0.495],
    [0.144, 0.547],
    [0.138, 0.684],
    [0, 0.684],
  );
  turned(g, frost, ribs, 32);
  const bodyLabel = paintBand('#e1eded', '#446e97', (c) => {
    c.save();
    c.translate(384, 85);
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      stroke(
        c,
        [
          [0, 0],
          [0, -56],
        ],
        '#457eab',
        7,
      );
      stroke(
        c,
        [
          [-13, -37],
          [0, -24],
          [13, -37],
        ],
        '#457eab',
        5,
      );
    }
    c.restore();
    text(c, 'GLACIER', 385, 155, 24, '#466384');
  });
  band(g, 0.34, -0.052, 0.39, bodyLabel);
  cylinder(g, blue, 0, 0.611, 0, 0.163, 0.157, 0.035, 24);
  cylinder(g, violet, 0, 0.711, 0, 0.176, 0.177, 0.135, 32);
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    cylinder(g, violet, Math.sin(a) * 0.173, 0.71, Math.cos(a) * 0.173, 0.009, 0.009, 0.1, 6);
  }
  // A handwritten cap tag ties this bottle to the station chief's reward.
  cable(
    g,
    m('#797358'),
    [
      [0.121, 0.638, 0],
      [0.235, 0.627, 0.03],
      [0.295, 0.535, 0.11],
      [0.303, 0.462, 0.13],
    ],
    0.012,
  );
  const gift = group(g, 0.317, 0.38, 0.125);
  gift.rotation.z = -0.22;
  shapePiece(
    gift,
    m(cream),
    polygon([
      [-0.115, -0.12],
      [0.115, -0.12],
      [0.115, 0.074],
      [0.055, 0.13],
      [-0.082, 0.13],
      [-0.115, 0.077],
    ]),
    0.011,
  );
  disc(gift, m('#7b8269'), 0, 0.072, 0.009, 0.014, 0.009, 16);
  for (const y of [-0.036, -0.069]) box(gift, m('#8f7360'), 0, y, 0.009, 0.115, 0.009, 0.008);
  for (let i = 0; i < 9; i++) {
    const a = -0.95 + i * 0.23,
      y = 0.3 + Math.sin(i * 9) * 0.066,
      r = 0.329 - (y - 0.3) * 0.48;
    ball(g, m('#cce6de', 0.25, 0.18), Math.sin(a) * r, y, Math.cos(a) * r, 0.011, 0.022, 0.011);
  }
}

function notebook(g, m) {
  const linen = m('#466c62', 0.04, 0.9),
    paper = m('#dbcba5', 0.03, 0.86),
    leather = m('#795940', 0.08);
  panel(g, linen, 0, 0, -0.095, 1.05, 1.34, 0.065, 0.044);
  panel(g, paper, 0.011, -0.003, 0, 1.005, 1.285, 0.162, 0.037);
  for (let i = 0; i < 5; i++) {
    box(g, m('#b8a989'), 0.51, -0.01, -0.066 + i * 0.029, 0.009, 1.2, 0.004);
  }
  panel(g, linen, 0, 0, 0.106, 1.05, 1.34, 0.065, 0.043);
  panel(g, leather, -0.445, 0, 0.122, 0.144, 1.34, 0.081, 0.022);
  const label = surface(
    384,
    256,
    (c) => {
      c.strokeStyle = '#796c51';
      c.lineWidth = 2;
      c.strokeRect(12, 12, 360, 232);
      text(c, 'FIELD NOTES', 192, 60, 37, '#4b554c', 800);
      stroke(
        c,
        [
          [36, 98],
          [348, 98],
        ],
        '#776c56',
        2,
      );
      stroke(
        c,
        [
          [37, 173],
          [75, 172],
          [89, 130],
          [107, 197],
          [128, 152],
          [142, 176],
          [175, 173],
          [195, 113],
          [218, 192],
          [235, 170],
          [266, 176],
          [297, 160],
          [315, 174],
          [347, 171],
        ],
        '#637e72',
        4,
      );
      text(c, 'RX  /  ARCHIVE', 192, 217, 17, '#82735a');
    },
    '#dfcd9f',
  );
  flatPrint(g, label, 0.035, 0.129, 0.153, 0.74, 0.467);
  box(g, m('#a76d47'), 0.332, -0.036, 0.16, 0.049, 1.27, 0.023);
  box(g, m('#a76d47'), 0.332, -0.036, -0.136, 0.049, 1.27, 0.021);
  for (const y of [-0.505, 0.507]) {
    box(g, m('#c9af77'), -0.447, y, 0.172, 0.115, 0.009, 0.007);
  }
  shapePiece(
    g,
    m('#b86d50'),
    polygon([
      [-0.06, 0.12],
      [0.06, 0.12],
      [0.06, -0.153],
      [0, -0.106],
      [-0.06, -0.153],
    ]),
    0.012,
    0.13,
    -0.65,
    0.038,
  );
}

const slips = {
  dispatch: { w: 1.04, h: 1.52, bg: '#ecdaad', color: '#a8543e' },
  page: { w: 1.18, h: 1.48, bg: '#e3dcc4', color: '#546c6c' },
  rerun: { w: 1.62, h: 0.89, bg: '#c46f53', color: '#f5dfb1' },
  storm: { w: 1.56, h: 1.05, bg: '#b8d1bd', color: '#386666' },
};

function slipOutline(id, w, h) {
  const x = w / 2,
    y = h / 2;
  if (id === 'dispatch') {
    const pts = [
      [-x, y - 0.035],
      [-x + 0.04, y],
      [x - 0.055, y],
      [x, y - 0.055],
      [x, -y + 0.04],
    ];
    for (let i = 12; i >= 0; i--) pts.push([-x + (i / 12) * w, -y + (i % 2) * 0.043]);
    return polygon(pts);
  }
  if (id === 'page') {
    const s = polygon([
      [-x, y],
      [x - 0.16, y],
      [x, y - 0.17],
      [x, -y + 0.05],
      [x - 0.04, -y],
      [-x, -y],
    ]);
    for (let i = 0; i < 6; i++) {
      const hole = new THREE.Path();
      hole.absarc(-x + 0.095, -y + 0.18 + i * 0.219, 0.032, 0, tau, true);
      s.holes.push(hole);
    }
    return s;
  }
  if (id === 'rerun')
    return polygon([
      [-x + 0.105, y],
      [x - 0.105, y],
      [x, y - 0.105],
      [x, -y + 0.105],
      [x - 0.105, -y],
      [-x + 0.105, -y],
      [-x, -y + 0.105],
      [-x, y - 0.105],
    ]);
  const s = new THREE.Shape();
  s.moveTo(-x, y - 0.047);
  for (let i = 0; i <= 14; i++) s.lineTo(-x + (i * w) / 14, y - (i % 2) * 0.026);
  s.lineTo(x, -y + 0.062);
  for (let i = 14; i >= 0; i--) s.lineTo(-x + (i * w) / 14, -y + (i % 3) * 0.017);
  s.closePath();
  return s;
}

function slipArtwork(id, code, bg, fg, w, h) {
  return surface(
    w,
    h,
    (c, W, H) => {
      if (id === 'dispatch') {
        text(c, 'DISPATCH', W / 2, H * 0.13, W * 0.118, fg);
        stroke(
          c,
          [
            [W * 0.08, H * 0.23],
            [W * 0.92, H * 0.23],
          ],
          fg,
          5,
        );
        text(c, 'ROUTE  /  CH.', W * 0.095, H * 0.31, W * 0.058, fg, 700, 'left');
        text(c, code, W * 0.5, H * 0.5, W * 0.263, fg);
        c.setLineDash([7, 7]);
        stroke(
          c,
          [
            [W * 0.08, H * 0.65],
            [W * 0.92, H * 0.65],
          ],
          fg,
          2,
        );
        c.setLineDash([]);
        for (let i = 0; i < 36; i++) {
          const x = W * 0.1 + i * W * 0.022;
          c.fillStyle = fg;
          c.fillRect(x, H * 0.73, i % 3 === 0 ? 5 : 2, H * 0.075);
        }
        text(c, 'OBSERVATORY  //  COPY', W * 0.5, H * 0.867, W * 0.041, fg);
      } else if (id === 'page') {
        const line = '#a4b1a2';
        for (let y = H * 0.28; y < H * 0.93; y += H * 0.082)
          stroke(
            c,
            [
              [W * 0.12, y],
              [W * 0.94, y],
            ],
            line,
            1.8,
          );
        stroke(
          c,
          [
            [W * 0.17, 0],
            [W * 0.17, H],
          ],
          '#b58671',
          3,
        );
        text(c, 'ARCHIVE', W * 0.22, H * 0.16, W * 0.094, fg, 700, 'left');
        text(c, 'FOLIO', W * 0.24, H * 0.345, W * 0.051, fg, 700, 'left');
        c.save();
        c.translate(W * 0.55, H * 0.525);
        c.rotate(-0.063);
        text(c, code, 0, 0, W * 0.228, '#3b514b');
        c.restore();
        stroke(
          c,
          [
            [W * 0.25, H * 0.72],
            [W * 0.34, H * 0.72],
            [W * 0.4, H * 0.66],
            [W * 0.44, H * 0.74],
            [W * 0.49, H * 0.72],
            [W * 0.71, H * 0.72],
            [W * 0.79, H * 0.695],
            [W * 0.88, H * 0.724],
          ],
          fg,
          3,
        );
        text(c, 'RX  /  LOG', W * 0.25, H * 0.842, W * 0.047, fg, 600, 'left');
      } else if (id === 'rerun') {
        c.lineWidth = 5;
        c.strokeStyle = fg;
        c.strokeRect(W * 0.07, H * 0.115, W * 0.86, H * 0.77);
        c.fillStyle = fg;
        c.fillRect(W * 0.07, H * 0.115, W * 0.169, H * 0.77);
        c.save();
        c.translate(W * 0.153, H * 0.49);
        c.rotate(-Math.PI / 2);
        text(c, 'ON AIR', 0, 0, H * 0.117, bg);
        c.restore();
        text(c, 'R E R U N', W * 0.57, H * 0.29, H * 0.107, fg);
        text(c, code, W * 0.573, H * 0.61, H * 0.463, fg);
      } else {
        for (let x = 0; x < W; x += W / 30)
          stroke(
            c,
            [
              [x, 0],
              [x, H],
            ],
            '#83aea3',
            1.1,
          );
        for (let y = 0; y < H; y += W / 30)
          stroke(
            c,
            [
              [0, y],
              [W, y],
            ],
            '#83aea3',
            1.1,
          );
        text(c, 'MAGNETOGRAM', W * 0.075, H * 0.15, H * 0.112, fg, 700, 'left');
        const pts = [];
        for (let i = 0; i <= 112; i++) {
          const t = i / 112;
          const spike = (center, height, width) => height * Math.max(0, 1 - Math.abs(t - center) / width);
          const v =
            0.063 * Math.sin(37 * t) +
            0.022 * Math.cos(276 * t) +
            spike(0.35, 0.3, 0.035) -
            spike(0.41, 0.28, 0.025) +
            spike(0.56, 0.38, 0.025) -
            spike(0.7, 0.21, 0.04);
          pts.push([W * (0.067 + t * 0.865), H * (0.49 - v * 0.58)]);
        }
        stroke(c, pts, '#65766b', 3);
        c.fillStyle = '#d3d4a8';
        c.fillRect(W * 0.47, H * 0.64, W * 0.46, H * 0.257);
        text(c, code, W * 0.7, H * 0.77, H * 0.24, fg, 800);
      }
    },
    bg,
  );
}

function numberSlip(g, m, item, locked) {
  const id = item.id,
    { w, h, bg, color } = slips[id];
  const s = slipOutline(id, w, h),
    deep = id === 'rerun' ? 0.055 : 0.021;
  const backColor = id === 'rerun' ? '#8e6849' : id === 'storm' ? '#c7bd92' : '#c3ae87';
  const sheet = group(g);
  sheet.rotation.z = { dispatch: -0.075, page: 0.06, rerun: 0.035, storm: -0.055 }[id];
  sheet.rotation.x = -0.12;
  shapePiece(sheet, m(backColor), s, deep, 0, 0, 0, 0.003);
  const face = new THREE.ShapeGeometry(s, 12);
  const uv = face.getAttribute('uv'),
    p = face.getAttribute('position');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const material = slipArtwork(id, locked ? '— —' : item.code, bg, color, 512, Math.round((512 * h) / w));
  object(sheet, face, material, 0, 0, deep / 2 + 0.004);
  if (id === 'dispatch') {
    // Rolled brass ticket clip continues over the top and onto the back.
    const clip = group(sheet, -0.265, 0.665, 0);
    clip.rotation.z = -0.16;
    cable(
      clip,
      m('#887449', 0.43),
      [
        [-0.045, -0.138, 0.034],
        [-0.051, 0.043, 0.034],
        [-0.028, 0.095, 0.015],
        [0.028, 0.101, -0.006],
        [0.057, 0.059, -0.026],
        [0.053, -0.173, -0.027],
      ],
      0.016,
    );
  } else if (id === 'page') {
    const corner = polygon([
      [w / 2 - 0.162, h / 2],
      [w / 2, h / 2 - 0.171],
      [w / 2 - 0.155, h / 2 - 0.158],
    ]);
    shapePiece(sheet, m('#bfb69e'), corner, 0.013, 0, 0, 0.021);
    for (let i = 0; i < 6; i++) {
      const binding = ring(sheet, m('#776952', 0.33), -w / 2 + 0.029, -h / 2 + 0.18 + i * 0.219, 0.005, 0.071, 0.011);
      binding.rotation.x = -0.64;
    }
  } else if (id === 'rerun') {
    for (const x of [-0.727, 0.727]) for (const y of [-0.28, 0.28]) bolt(sheet, m, x, y, 0.035, 0.03);
    panel(sheet, m('#775843'), 0, -0.01, -0.04, 1.13, 0.28, 0.028, 0.04);
  } else {
    for (const x of [-0.56, 0.49]) {
      box(sheet, m('#d4d0a5'), x, 0, 0.022, 0.009, h * 0.965, 0.006);
      box(sheet, m('#a1b38e'), x - 0.009, 0, 0.021, 0.006, h * 0.965, 0.006);
    }
    const roll = group(sheet, -w / 2 + 0.012, 0, -0.027);
    cylinder(roll, m('#96b4a0'), 0, 0, 0, 0.04, 0.04, h * 0.97, 16);
  }
}

const builders = {
  flask,
  knob,
  headphones,
  turbine,
  antenna,
  decoder,
  compass,
  water,
  isotonic,
  mint: spray,
  coffee,
  tape,
  ice,
  notes: notebook,
};
const clues = new Map(numberNotes.map((note) => [note.id, note]));

function materialPalette() {
  const cache = new Map();
  return (color, metalness = 0, roughness = 0.55) => {
    const key = [color, metalness, roughness].join('/');
    if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, metalness, roughness }));
    return cache.get(key);
  };
}

// Batch static components of the same material. A shelf full of equipment should
// not incur a draw call for every knurl, conductor and mounting screw.
function batch(model) {
  const byMaterial = new Map();
  model.updateMatrixWorld(true);
  model.traverse((part) => {
    if (!part.isMesh) return;
    const geo = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    if (geo !== part.geometry) part.geometry.dispose();
    geo.applyMatrix4(part.matrixWorld);
    if (!byMaterial.has(part.material)) byMaterial.set(part.material, []);
    byMaterial.get(part.material).push(geo);
  });
  model.clear();
  for (const [mat, geos] of byMaterial) {
    const geo = geos.length === 1 ? geos[0] : mergeGeometries(geos);
    if (geos.length > 1) geos.forEach((part) => part.dispose());
    object(model, geo, mat, 0, 0, 0);
  }
}

/** An independently disposable Y-up exhibit with its front towards +Z. */
export function createItemModel(key, { locked = false } = {}) {
  const clue = clues.get(key),
    build = Object.hasOwn(builders, key) && builders[key];
  if (!clue && !build) throw new RangeError('Unknown item model: ' + key);
  const model = new THREE.Group(),
    mats = materialPalette();
  if (clue) numberSlip(model, mats, clue, locked);
  else build(model, mats);
  batch(model);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(size.x, size.y, size.z);
  for (const part of model.children) {
    part.geometry.translate(-center.x, -center.y, -center.z);
    part.geometry.scale(scale, scale, scale);
    part.geometry.computeBoundingSphere();
  }
  model.name = 'item-' + key;
  return model;
}
