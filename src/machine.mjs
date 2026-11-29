import * as THREE from 'three';
import { bays as baySpecs, createBayCat } from './bay-cats.mjs';

const metal = (color, roughness = 0.6, metalness = 0.08) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const glow = color => new THREE.MeshStandardMaterial({
  color, emissive: color, emissiveIntensity: 0.65, roughness: 0.45, metalness: 0.05,
});
const clamp = value => THREE.MathUtils.clamp(Number(value) || 0, 0, 1);
const signalLime = 0xd4da7b;

function object(parent, geometry, material, x, y, z, solid = false) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = solid;
  mesh.receiveShadow = solid;
  parent.add(mesh);
  return mesh;
}

function box(parent, material, x, y, z, w, h, d) {
  return object(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

function panel(parent, material, x, y, z, w, h, depth, corner, shade = false) {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const r = Math.min(corner, h / 2, w / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.quadraticCurveTo(x1, y0, x1, y0 + r);
  shape.lineTo(x1, y1 - r);
  shape.quadraticCurveTo(x1, y1, x1 - r, y1);
  shape.lineTo(x0 + r, y1);
  shape.quadraticCurveTo(x0, y1, x0, y1 - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);
  const bevel = Math.min(r * 0.35, depth * 0.19);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel,
    bevelThickness: bevel, curveSegments: 5, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return object(parent, geometry, material, x, y, z, shade);
}

function disc(parent, material, x, y, z, radius, depth, segments = 28) {
  const mesh = object(parent, new THREE.CylinderGeometry(radius, radius, depth, segments), material, x, y, z);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function ring(parent, material, x, y, z, radius, thickness) {
  return object(parent, new THREE.TorusGeometry(radius, thickness, 8, 40), material, x, y, z);
}

function cable(parent, material, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return object(parent, new THREE.TubeGeometry(curve, 24, radius, 8, false), material, 0, 0, 0);
}

function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, context, texture };
}

function tag(parent, x, y, z, w, h, draw) {
  const { context, texture } = surface(384, 96);
  draw(context);
  texture.needsUpdate = true;
  const paint = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const decal = object(parent, new THREE.PlaneGeometry(w, h), paint, x, y, z);
  decal.renderOrder = 2;
  return decal;
}

function fastener(parent, materials, x, y, z, size = 0.025) {
  disc(parent, materials.dark, x, y, z, size * 1.13, 0.018, 12);
  disc(parent, materials.steel, x, y, z + 0.012, size, 0.014, 6);
  const mark = box(parent, materials.ink, x, y, z + 0.02, size * 1.12, 0.006, 0.004);
  mark.rotation.z = 0.55;
}

function markTarget(container, name) {
  container.name = name;
  container.traverse(item => { item.userData.action = name; });
  return container;
}

function createRepairBay(parent, m, x, index) {
  const assembly = new THREE.Group();
  assembly.position.set(x, 0.54, 0.595);
  parent.add(assembly);
  const cat = createBayCat(index);
  cat.group.scale.setScalar(.54);
  cat.group.position.set(0, 1.79, -.47);
  assembly.add(cat.group);
  const darkGlow = glow(0x53656a);
  panel(assembly, m.ink, 0, 0, 0, 0.735, 0.445, 0.075, 0.048);
  panel(assembly, m.mid, 0, 0, 0.037, 0.7, 0.413, 0.054, 0.041);
  panel(assembly, darkGlow, 0, 0.188, 0.077, 0.48, 0.011, 0.012, 0.005);

  const interior = new THREE.Group();
  interior.visible = false;
  assembly.add(interior);
  panel(interior, m.ink, 0, 0.007, 0.087, 0.602, 0.322, 0.043, 0.029);
  panel(interior, metal(0x304b48), 0, 0.010, 0.114, 0.534, 0.270, 0.012, 0.014);
  const wireBoard = new THREE.Group();
  const fastenerBoard = new THREE.Group();
  const selectorBoard = new THREE.Group();
  interior.add(wireBoard, fastenerBoard, selectorBoard);
  const selectorKeys = [-.16, 0, .16].map(x => {
    panel(selectorBoard, m.dark, x, 0, .133, .13, .135, .011, .013);
    const key = new THREE.Group();
    key.position.z = .15;
    selectorBoard.add(key);
    panel(key, m.panel, x, -.006, 0, .106, .103, .018, .011);
    const led = glow(0x61766a);
    box(key, led, x, .014, .013, .069, .015, .005);
    return { key, led };
  });
  const wiring = [0xf1b564, 0x8ec6e2, 0xc3d58b].map((tint, slot) => {
    const channel = new THREE.Group();
    wireBoard.add(channel);
    const terminal = glow(0x566961);
    const line = glow(tint);
    const height = .086 - .079 * slot;
    cable(channel, line, [[-.238, height, .124], [-.153, height + .022, .137], [-.024, height - .019, .160],
      [.114, height + .015, .152], [.187, height, .133]], .010);
    disc(channel, m.dark, .207, height, .129, .027, .010, 12);
    disc(channel, terminal, .207, height, .137, .012, .008, 12);
    return { channel, line, terminal, tint };
  });
  const bolts = [[-.175, .075], [.175, .075], [-.175, -.071], [.175, -.071]].map(([x, y]) => {
    const head = disc(fastenerBoard, m.steel, x, y, .139, .041, .02, 10);
    const led = glow(0x58635b);
    disc(fastenerBoard, led, x, y, .152, .028, .004, 10);
    box(fastenerBoard, m.ink, x, y, .157, .030, .005, .003).rotation.z = x > 0 ? -.48 : .62;
    return { head, led };
  });
  box(fastenerBoard, m.steel, 0, 0, .127, .066, .184, .013);
  box(fastenerBoard, m.brass, 0, 0, .139, .026, .134, .013);

  const door = new THREE.Group();
  const hinge = new THREE.Group();
  hinge.position.set(0, -.162, .065);
  door.position.set(0, .162, 0);
  hinge.add(door);
  assembly.add(hinge);
  panel(door, m.panel, 0, 0, 0.02, 0.61, 0.328, 0.051, 0.035);
  box(door, m.light, 0, 0.145, 0.05, 0.48, 0.009, 0.005);
  panel(door, m.dark, 0, 0.022, 0.052, 0.44, 0.107, 0.019, 0.019);
  const idColor = metal(baySpecs[index].tint);
  if (index === 0) {
    for (let i = 0; i < 5; i++) {
      const cell = box(door, i === 0 ? m.brass : idColor, -.153 + i * .069, .023, .073, .045, .062, .009);
      cell.rotation.z = -.20;
    }
  } else if (index === 1) {
    for (const sign of [-1, 1]) {
      disc(door, idColor, sign * .108, .022, .072, .038, .013);
      disc(door, m.ink, sign * .108, .022, .085, .017, .006);
    }
    box(door, m.brass, 0, .035, .082, .135, .012, .011).rotation.z = .19;
  } else {
    for (let i = -2; i <= 2; i++) {
      const height = .075 - Math.abs(i) * .020;
      box(door, idColor, i * .062, .022, .074, .032, height, .009);
    }
  }
  panel(door, m.ink, 0.111, -0.092, 0.053, 0.165, 0.046, 0.03, 0.013);
  panel(door, m.brass, 0.111, -0.092, 0.084, 0.117, 0.025, 0.023, 0.008);
  panel(door, m.ink, -0.133, -0.093, 0.049, 0.17, 0.044, 0.02, 0.012);
  const meter = box(door, darkGlow, -0.133, -0.093, 0.063, 0.137, 0.017, 0.008);
  for (const sx of [-1, 1]) {
    fastener(assembly, m, sx * 0.316, 0.166, 0.077, 0.016);
    fastener(assembly, m, sx * 0.316, -0.165, 0.077, 0.016);
  }

  tag(assembly, 0, 0.262, 0.005, 0.527, 0.112, ctx => {
    ctx.fillStyle = '#232b2b';
    ctx.fillRect(0, 10, 384, 75);
    ctx.fillStyle = baySpecs[index].tint;
    ctx.fillRect(0, 10, 11, 75);
    ctx.fillStyle = '#edf0e8';
    ctx.font = 'bold 43px monospace';
    ctx.fillText(`${String.fromCharCode(65 + index)} / ${baySpecs[index].code}`, 28, 61);
    ctx.fillStyle = '#9aa99d';
    ctx.fillRect(326, 28, 36, 7);
    ctx.fillRect(326, 55, 20, 7);
  });

  return { assembly, hinge, cat, interior, wireBoard, fastenerBoard, selectorBoard, selectorKeys, wiring, bolts, lamp: darkGlow, meter };
}

function createRotary(parent, m) {
  const assembly = new THREE.Group();
  assembly.position.set(0.941, 1.485, 0.622);
  parent.add(assembly);
  const light = glow(0x506a64);
  const rotator = new THREE.Group();
  assembly.add(rotator);
  disc(assembly, m.ink, 0, 0, 0.013, 0.226, 0.04);
  ring(assembly, light, 0, 0, 0.044, 0.21, 0.009);
  for (let i = 0; i <= 22; i += 1) {
    const angle = (-135 + i / 22 * 270) * Math.PI / 180;
    const tick = box(assembly, i % 5 === 1 ? m.brass : m.dark,
      Math.sin(angle) * 0.249, Math.cos(angle) * 0.249, 0.006,
      0.011, i % 5 === 1 ? 0.034 : 0.02, 0.009);
    tick.rotation.z = -angle;
  }
  disc(rotator, m.dark, 0, 0, 0.087, 0.178, 0.108);
  disc(rotator, m.mid, 0, 0, 0.149, 0.166, 0.035);
  disc(rotator, m.light, 0, 0, 0.178, 0.139, 0.029);
  disc(rotator, m.panel, 0, 0, 0.194, 0.109, 0.009);
  for (let i = 0; i < 24; i += 1) {
    const angle = i * Math.PI / 12;
    const ridge = box(rotator, m.steel, Math.sin(angle) * 0.172, Math.cos(angle) * 0.172, 0.104, 0.016, 0.02, 0.079);
    ridge.rotation.z = -angle;
  }
  panel(rotator, m.ink, 0, 0.086, 0.202, 0.039, 0.071, 0.009, 0.012);
  panel(rotator, m.brass, 0, 0.086, 0.215, 0.018, 0.053, 0.008, 0.005);

  return { assembly, rotator, light };
}

function createCaptureButton(parent, m) {
  const assembly = new THREE.Group();
  assembly.position.set(0.94, 1.107, 0.61);
  parent.add(assembly);
  const light = glow(0xe6a263);
  panel(assembly, m.ink, 0, 0, 0, 0.483, 0.193, 0.05, 0.035);
  panel(assembly, m.dark, 0, 0, 0.023, 0.443, 0.156, 0.05, 0.033);

  const button = new THREE.Group();
  button.position.z = 0.052;
  assembly.add(button);
  panel(button, m.brassEdge, 0, 0, 0.008, 0.395, 0.117, 0.049, 0.026);
  panel(button, light, 0, 0, 0.037, 0.367, 0.09, 0.024, 0.02);
  tag(button, 0, 0, 0.056, 0.305, 0.078, ctx => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1c1627';
    ctx.font = 'bold 61px monospace';
    ctx.fillText('CAPTURE', 192, 69);
  });
  return { assembly, button, light };
}

function createDisplay(parent, m) {
  panel(parent, m.dark, -0.315, 1.515, 0.606, 1.835, 0.82, 0.068, 0.095);
  panel(parent, m.ink, -0.315, 1.515, 0.642, 1.754, 0.738, 0.045, 0.062);
  const { context, texture } = surface(640, 272);
  const display = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  object(parent, new THREE.PlaneGeometry(1.632, 0.67), display, -0.315, 1.515, 0.677);
  box(parent, m.steel, -0.315, 1.858, 0.681, 1.612, 0.01, 0.008);
  box(parent, m.steel, -0.315, 1.171, 0.681, 1.612, 0.01, 0.008);

  let previousPaint = -1;
  let previousSignal = '';

  function update(state, time, { station, overload, golden, instability }) {
    const frame = Math.floor(time * 22);
    const tuning = clamp(state.tuning);
    const target = clamp(state.target);
    const progress = clamp(state.progress);
    const current = state.phase ?? 'tutorial';
    const powered = station !== 'dark';
    const active = powered && ['tune', 'capture', 'story', 'done'].includes(current);
    const peaks = state.spectrum ?? [];
    const captured = state.captured ?? [];
    const locked = current === 'capture' || current === 'tune' && state.locked === true;
    const holding = typeof state.hold === 'number';
    const hold = clamp(state.hold);
    const signal = holding ? hold : current === 'tune' ? clamp(state.strength) : progress;
    const nominal = Number(state.frequency ?? '137.500');
    const frequency = state.displayFrequency ?? (active ? (nominal + (tuning - target) * 0.22).toFixed(3) : nominal.toFixed(3));

    // The renderer passes zero time when motion is reduced. The live dials and state still refresh.
    const signature = time === 0
      ? [current, frequency, state.stage, locked, station, overload, golden, Math.round(tuning * 583), Math.round(target * 583),
        Math.ceil(signal * 23), holding, Math.round(instability * 8), state.inspecting, state.status, state.rareHighlight, state.lowBand, captured.join(','),
        ...peaks.map(peak => Math.round(peak.position * 583))].join(':')
      : '';
    if (frame === previousPaint && signature === previousSignal) return;
    previousPaint = frame;
    previousSignal = signature;

    const trace = golden ? '#ffde8c' : overload ? '#ff9692' : locked ? '#d4da7b' : active ? '#d8e7af' : '#94a9a3';
    const gradient = context.createLinearGradient(0, 0, 0, 272);
    gradient.addColorStop(0, powered ? '#171f22' : '#17191e');
    gradient.addColorStop(0.5, golden ? '#403825' : overload ? '#3e262e' : powered ? '#1e2a2b' : '#1c2026');
    gradient.addColorStop(1, '#171e22');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 640, 272);

    context.strokeStyle = '#566252';
    context.lineWidth = 1;
    context.strokeRect(16, 12, 608, 247);
    context.fillStyle = trace;
    context.font = 'bold 13px monospace';
    context.textAlign = 'left';
    context.fillText('RX–07   //   AETHER RECEIVER', 30, 35);
    context.textAlign = 'right';
    context.fillText(`CH ${String((state.stage ?? 0) + 1).padStart(2, '0')}`, 609, 35);

    context.fillStyle = '#f0f0e7';
    context.font = 'bold 37px monospace';
    context.textAlign = 'left';
    context.fillText(powered ? frequency : '— — —', 28, 77);
    const frequencyEnd = 30 + context.measureText(frequency).width;
    context.fillStyle = '#aeb9ad';
    context.font = 'bold 16px monospace';
    if (powered) context.fillText('MHz', frequencyEnd + 6, 76);
    context.textAlign = 'right';
    context.fillStyle = locked ? '#f2e795' : trace;
    const readout = !powered ? 'NO POWER' : state.lowBand ? 'LOW BAND LATCH' : state.inspecting ? 'SERVICE' : holding ? 'STABILISE' : overload ? 'OVERLOAD'
      : current === 'capture' ? 'DECODING' : golden ? 'RESONANCE'
      : state.status === 'recorded' && current === 'tune' ? 'RECORDED'
        : locked ? 'LOCKED' : active ? 'TRACKING' : 'ON STANDBY';
    context.fillText(readout, 609, 73);

    const left = 28;
    const right = 611;
    const top = 93;
    const bottom = 218;
    const plotWidth = right - left;
    const rare = state.rareHighlight && peaks.find(peak => peak.rare);
    if (active && rare) {
      const band = Math.min(7, Math.floor(rare.position * 8));
      const sector = left + band * plotWidth / 8;
      context.fillStyle = '#ffca791d';
      context.fillRect(sector, top + 1, plotWidth / 8, bottom - top - 1);
      context.fillStyle = '#ffcf857c';
      context.fillRect(sector, top, plotWidth / 8, 2);
    }
    for (let i = 0; i <= 16; i++) {
      context.fillStyle = i % 4 === 0 ? '#46574e' : '#2e3f3a';
      context.fillRect(left + i * plotWidth / 16, top, 1, bottom - top);
    }
    for (let i = 0; i <= 5; i++) {
      context.fillStyle = i === 5 ? '#586b60' : '#2e3f3a';
      context.fillRect(left, top + i * (bottom - top) / 5, plotWidth, 1);
    }

    // Drift touches the phosphor halo, leaving the true tuning position readable.
    const halo = instability * (time ? 7.0 * Math.sin(time * 2.63) : 4.0);
    const marker = left + tuning * plotWidth;
    if (active) {
      context.fillStyle = locked ? '#d4da7b2b' : '#b5dfb318';
      context.fillRect(marker - 14 + halo, top, 28, bottom - top);
      context.fillStyle = locked ? '#e8ea9b' : '#99c4a8';
      context.fillRect(marker, top, 2, bottom - top);
    }

    if (active) {
      context.fillStyle = '#d2ee9077';
      for (const peak of peaks) {
        const x = left + peak.position * plotWidth;
        if (peak.kind !== 'noise' && captured.includes(peak.index)) context.fillRect(x - 3, top + 3, 7, 8);
      }
    }

    function waveY(unit) {
      const crest = active ? peaks.reduce((height, peak) => {
        const width = peak.kind === 'noise' ? peak.width * 1.23 : peak.width * .78;
        const amplitude = peak.amplitude * Math.exp(-(((unit - peak.position) / width) ** 2));
        return Math.max(height, amplitude);
      }, 0) : 0;
      const ripple = (Math.sin(unit * 390 + time * 6.5) * 3 + Math.sin(unit * 244 - time * 5.5) * 3.5)
        * (1 + instability * .74 + (overload ? .53 : 0));
      const wobble = (Math.sin(unit * 33 + time * 2) + 1) * 4;
      return bottom - 16 - crest * 91 - ripple - wobble;
    }
    const traceFade = context.createLinearGradient(0, top, 0, bottom);
    traceFade.addColorStop(0, golden ? '#ffdc8b9c' : overload ? '#ff8d8888' : locked ? '#d4da7ba6' : '#a7c79779');
    traceFade.addColorStop(1, '#c2d6a103');

    context.beginPath();
    context.moveTo(left, bottom);
    for (let x = left; x <= right; x += 2) context.lineTo(x, waveY((x - left) / plotWidth));
    context.lineTo(right, bottom);
    context.closePath();
    context.fillStyle = traceFade;
    context.fill();

    context.beginPath();
    for (let x = left; x <= right; x += 2) {
      const y = waveY((x - left) / plotWidth);
      if (x === left) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = powered ? trace : '#46535c';
    context.lineWidth = locked ? 2.7 : 1.9;
    context.shadowColor = trace;
    context.shadowBlur = 10;
    context.stroke();
    context.shadowBlur = 0;

    for (let i = 0; i < 23; i++) {
      context.fillStyle = powered && i / 23 < signal ? (overload || golden || locked ? trace : '#a7b888') : '#34473b';
      context.fillRect(30 + i * 11, 238, 8, 7);
    }
    context.fillStyle = '#aeb9ad';
    context.font = '12px monospace';
    context.fillText(holding ? 'STABILITY WINDOW' : 'SIGNAL INTEGRITY', 609, 245);
    context.fillStyle = '#00000020';
    for (let y = 0; y < 272; y += 4) context.fillRect(0, y, 640, 1);
    texture.needsUpdate = true;
  }

  return { update };
}

export function createMachine() {
  const group = new THREE.Group();
  group.name = 'RX-07 Aether Receiver';
  const m = {
    ink: metal(0x12181b),
    dark: metal(0x263034),
    mid: metal(0x4e5b60),
    panel: metal(0xa7b1a2),
    case: metal(0xcbd0bb),
    light: metal(0xe9e9d6, 0.46),
    steel: metal(0x59696e, 0.4, 0.17),
    brass: metal(0xf5ab63, 0.47),
    brassEdge: metal(0x9a543a, 0.55),
    trace: glow(0xa8b672),
    lamp: glow(0xffb16a),
  };

  for (const x of [-1.065, 1.065]) {
    for (const z of [-0.39, 0.41]) {
      panel(group, m.ink, x, 0.06645, z, 0.35, 0.114, 0.26, 0.027, true);
    }
  }
  panel(group, m.dark, 0, 0.172, -0.015, 2.71, 0.23, 1.14, 0.11, true);
  panel(group, m.steel, 0, 0.259, -0.004, 2.61, 0.08, 1.08, 0.033);
  panel(group, m.dark, 0, 0.656, -0.021, 2.66, 0.79, 1.122, 0.113, true);
  panel(group, m.case, 0, 1.483, -0.021, 2.64, 0.974, 1.15, 0.135, true);
  panel(group, m.mid, 0, 1.516, 0.51, 2.562, 0.913, 0.14, 0.107);
  panel(group, m.panel, 0, 1.517, 0.584, 2.491, 0.85, 0.091, 0.09);
  panel(group, m.light, 0, 2.002, -0.048, 2.606, 0.105, 1.106, 0.048, true);
  panel(group, m.dark, 0, 0.963, 0.571, 2.618, 0.109, 0.12, 0.028);
  panel(group, m.brass, -1.185, 0.962, 0.64, 0.098, 0.022, 0.005, 0.009);
  panel(group, m.brass, 1.185, 0.962, 0.64, 0.098, 0.022, 0.005, 0.009);
  panel(group, m.case, 0, 0.311, 0.562, 2.47, 0.039, 0.08, 0.013);
  box(group, m.trace, 0, 0.307, 0.611, 2.264, 0.009, 0.006);
  box(group, m.steel, 0, 2.064, 0.406, 2.34, 0.01, 0.012);
  for (const x of [-1.245, 1.243]) {
    fastener(group, m, x, 1.921, 0.635);
    fastener(group, m, x, 1.054, 0.638, 0.019);
  }

  // Right-side fans and heat-sink are visible from the normal station camera.
  const side = new THREE.Group();
  side.position.x = 1.34;
  side.rotation.y = Math.PI / 2;
  group.add(side);
  panel(side, m.steel, 0.049, 1.503, 0.029, 0.81, 0.679, 0.058, 0.072);
  panel(side, m.dark, 0.05, 1.503, 0.063, 0.757, 0.627, 0.047, 0.059);
  disc(side, m.ink, 0.195, 1.491, 0.091, 0.204, 0.02);
  ring(side, m.steel, 0.195, 1.491, 0.096, 0.175, 0.016);
  const fan = new THREE.Group();
  fan.position.set(0.195, 1.491, 0.112);
  side.add(fan);
  for (let i = 0; i < 7; i++) {
    const angle = (i + 0.12) * Math.PI * 2 / 7;
    const blade = panel(fan, m.mid, Math.cos(angle) * 0.094, Math.sin(angle) * 0.094, 0, 0.159, 0.055, 0.008, 0.023);
    blade.rotation.z = angle + 0.43;
  }
  disc(side, m.steel, 0.195, 1.491, 0.115, 0.056, 0.026);
  for (let i = 0; i < 7; i++) box(side, m.steel, -0.19, 1.681 - i * 0.057, 0.091, 0.194, 0.019, 0.027);
  for (const [x, y] of [[-0.287, 1.75], [0.389, 1.75], [-0.287, 1.249], [0.389, 1.249]]) {
    fastener(side, m, x, y, 0.089, 0.019);
  }
  tag(side, 0.048, 1.079, 0.002, 0.592, 0.096, ctx => {
    ctx.fillStyle = '#2b273d';
    ctx.fillRect(0, 0, 384, 96);
    ctx.fillStyle = '#f8b97c';
    for (let i = -98; i < 460; i += 58) {
      ctx.beginPath();
      ctx.moveTo(i, 96); ctx.lineTo(i + 24, 96);
      ctx.lineTo(i + 116, 0); ctx.lineTo(i + 92, 0);
      ctx.closePath(); ctx.fill();
    }
  });
  for (const x of [-1.36, 1.36]) {
    const sx = Math.sign(x);
    cable(group, m.dark, [[x, 0.79, -0.28], [x + sx * 0.08, 0.76, -0.25], [x + sx * 0.094, 0.72, -0.006], [x + sx * 0.08, 0.75, 0.26], [x, 0.79, 0.29]], 0.036);
    box(group, m.steel, x + sx * 0.016, 0.79, -0.284, 0.035, 0.106, 0.12);
    box(group, m.steel, x + sx * 0.016, 0.79, 0.284, 0.035, 0.106, 0.12);
  }

  panel(group, m.dark, 0.93, 2.087, -0.252, 0.348, 0.079, 0.324, 0.033);
  panel(group, m.mid, 0.951, 2.18, -0.264, 0.187, 0.13, 0.207, 0.028);
  panel(group, m.lamp, 0.951, 2.272, -0.265, 0.151, 0.071, 0.172, 0.026);
  panel(group, m.brassEdge, 0.951, 2.323, -0.265, 0.17, 0.023, 0.187, 0.011);
  cable(group, m.dark, [[-1.08, 1.999, -0.363], [-1.07, 2.178, -0.363], [-0.943, 2.295, -0.363], [-0.63, 2.299, -0.363], [-0.495, 2.179, -0.363], [-0.49, 2.018, -0.363]], 0.028);
  box(group, m.steel, -0.981, 2.064, -0.361, 0.284, 0.029, 0.161);
  box(group, m.steel, -0.537, 2.066, -0.361, 0.204, 0.031, 0.161);

  const display = createDisplay(group, m);
  const rotary = createRotary(group, m);
  const capture = createCaptureButton(group, m);
  const bays = [-0.8, 0, 0.8].map((x, index) => createRepairBay(group, m, x, index));

  const resonance = new THREE.Group();
  resonance.position.set(0, .28, 0);
  resonance.visible = false;
  group.add(resonance);
  const glowBand = new THREE.MeshBasicMaterial({ color: 0xffdc82, transparent: true, opacity: .88, depthWrite: false, toneMapped: false });
  for (const [radius, width] of [[1.47, .013], [1.59, .008]]) {
    ring(resonance, glowBand, 0, .01, 0, radius, width).rotation.x = Math.PI / 2;
  }
  const ringTicks = new THREE.Group();
  resonance.add(ringTicks);
  for (let i = 0; i < 24; i += 1) {
    const angle = i * Math.PI / 12;
    const tick = box(ringTicks, glowBand, 1.53 * Math.cos(angle), .014, 1.53 * Math.sin(angle), .079, .009, .017);
    tick.rotation.y = -angle;
  }
  const smokePreview = surface(64, 64);
  const smokeFade = smokePreview.context.createRadialGradient(38, 26, 2, 32, 32, 29);
  smokeFade.addColorStop(0, '#f6cfd9b8');
  smokeFade.addColorStop(.54, '#cba3b66f');
  smokeFade.addColorStop(1, '#b185a200');
  smokePreview.context.fillStyle = smokeFade;
  smokePreview.context.fillRect(0, 0, 64, 64);
  smokePreview.texture.needsUpdate = true;
  const smoke = new THREE.Group();
  smoke.visible = false;
  group.add(smoke);
  const plumes = Array.from({ length: 5 }, () => {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokePreview.texture, transparent: true, depthWrite: false }));
    smoke.add(puff);
    return puff;
  });

  const signalLights = Array.from({ length: 8 }, (_, i) => {
    const light = glow(0x4a5958);
    panel(group, m.ink, -1.098 + i * 0.099, 1.081, 0.633, 0.065, 0.041, 0.016, 0.013);
    panel(group, light, -1.098 + i * 0.099, 1.081, 0.649, 0.042, 0.02, 0.013, 0.008);
    return light;
  });

  tag(group, 0.051, 1.075, 0.638, 0.628, 0.123, ctx => {
    ctx.fillStyle = '#273333';
    ctx.fillRect(0, 18, 384, 58);
    ctx.fillStyle = '#e4ece3';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('AETH / RX-07', 16, 62);
    ctx.fillStyle = '#d4da7b';
    ctx.fillRect(332, 28, 16, 39);
    ctx.fillRect(356, 28, 16, 39);
  });

  const targets = {
    repair0: markTarget(bays[0].assembly, 'repair0'),
    repair1: markTarget(bays[1].assembly, 'repair1'),
    repair2: markTarget(bays[2].assembly, 'repair2'),
    tune: markTarget(rotary.assembly, 'tune'),
    capture: markTarget(capture.assembly, 'capture'),
  };

  function paintLamp(mat, color, strength) {
    mat.color.setHex(color);
    mat.emissive.setHex(color);
    mat.emissiveIntensity = strength;
  }

  const accent = new THREE.Color();

  function update(state, time = 0, delta = 1 / 60, { station = 'normal', san = 100, golden = state.golden } = {}) {
    const smoothing = 1 - Math.exp(-Math.min(delta, 0.1) * 15);
    const pulsation = 0.76 + 0.18 * Math.sin(time * 3.8);
    const instability = clamp((46 - san) / 46);
    const overload = Boolean(state.overload);
    const dark = station === 'dark';
    const tuning = clamp(state.tuning);
    const progress = clamp(state.progress);
    const learning = state.phase === 'tutorial';
    const canTune = state.phase === 'tune' || state.phase === 'capture';
    const locked = state.phase === 'capture' || state.phase === 'tune' && state.locked === true;
    const signalNearness = clamp(state.strength);
    rotary.rotator.rotation.z = THREE.MathUtils.lerp(rotary.rotator.rotation.z,
      (0.5 - tuning) * Math.PI * 1.5 + instability * .042 * Math.sin(time * 3.13), smoothing);
    paintLamp(rotary.light, golden ? 0xffcf67 : overload ? 0xff8e85 : canTune ? (locked ? signalLime : 0x99cbb1) : 0x505c56,
      canTune ? 0.45 + signalNearness : 0.2);

    const flash = clamp(state.flash);
    paintLamp(capture.light, golden ? 0xffd484 : locked ? 0xffb363 : 0xc1845d, locked ? 0.75 + pulsation : 0.25 + flash * 0.8);
    capture.button.position.z = THREE.MathUtils.lerp(capture.button.position.z, 0.052 - flash * 0.023, smoothing);
    bays.forEach(({ hinge, cat, interior, wireBoard, fastenerBoard, selectorBoard, selectorKeys, wiring, bolts, lamp, meter }, index) => {
      const repair = clamp(state.repairs?.[index]);
      const active = index === (state.currentRepair ?? (learning ? 0 : -1)) && (state.phase === 'repair' || learning);
      const color = repair >= 1 ? (golden ? 0xffcf76 : signalLime) : active ? 0xffb469 : 0x5a6867;
      paintLamp(lamp, color, active ? pulsation + 0.3 : repair >= 1 ? 0.56 : 0.12);
      const power = Math.max(0.15, repair || (active ? 0.32 + pulsation * 0.13 : 0.15));
      meter.scale.x = power;
      meter.position.x = -0.133 - (1 - power) * 0.068;
      const inspect = active && state.inspecting;
      const reaction = state.bayReaction?.index === index ? state.bayReaction : null;
      cat.update(time, {
        active, open: inspect, completed: repair >= 1,
        action: reaction?.action, pulse: reaction?.pulse,
        fraction: inspect && state.repairTotal ? state.repairStep / state.repairTotal : repair,
      });
      const fasten = state.repairKind === 'screw';
      hinge.rotation.x = time ? THREE.MathUtils.lerp(hinge.rotation.x, inspect ? 1.46 : 0, smoothing) : (inspect ? 1.46 : 0);
      interior.visible = hinge.rotation.x > .19;
      if (!interior.visible) return;
      wireBoard.visible = state.repairKind === 'wire';
      fastenerBoard.visible = fasten;
      selectorBoard.visible = state.repairKind === 'choice';
      if (selectorBoard.visible) selectorKeys.forEach(({ key, led }, slot) => {
        const chosen = reaction?.slot === slot;
        key.position.z = chosen ? .144 : .154;
        paintLamp(led, chosen ? (reaction.action === 'wrong' ? 0xec866e : signalLime) : 0x61766a, chosen ? 1 : .14);
      });
      const completion = Math.floor(Number(state.repairStep) || 0);
      wiring.forEach(({ channel, line, terminal, tint }, slot) => {
        channel.visible = state.repairKind !== 'wire' || slot < (state.repairTotal ?? wiring.length);
        const attached = (state.installedWires ?? []).includes(slot) || (!state.installedWires && slot < completion);
        paintLamp(terminal, attached ? signalLime : 0x384943, attached ? .85 : .13);
        paintLamp(line, tint, attached ? .39 : .075);
      });
      bolts.forEach(({ head, led }, slot) => {
        const tight = (state.tightenedBolts ?? []).includes(slot) || (!state.tightenedBolts && slot < completion);
        paintLamp(led, tight ? signalLime : 0x4d6461, tight ? .91 : .19);
        head.position.z = tight ? .138 : .154;
      });
    });

    signalLights.forEach((light, index) => {
      const value = state.phase === 'tune' ? signalNearness : progress;
      const isLit = !dark && index < 8 * value;
      paintLamp(light, isLit ? (golden ? 0xffd16e : overload ? 0xff8177 : locked && index > 5 ? 0xffbc75 : signalLime) : 0x454e48,
        isLit ? 0.77 : 0.16);
    });
    paintLamp(m.lamp, golden ? 0xffd87b : overload ? 0xff8171 : 0xffb16a, dark ? .18 : learning ? pulsation + .2 : locked ? 1.4 : .52);
    m.case.color.lerp(accent.setHex(golden ? 0xddbb72 : overload ? 0xc69898 : 0xcbd0bb), smoothing);
    m.panel.color.lerp(accent.setHex(golden ? 0xba9750 : 0xa7b1a2), smoothing);
    fan.rotation.z = dark ? 0 : time * (overload ? -6.5 : learning ? -0.9 : -3.1);
    resonance.visible = Boolean(golden);
    ringTicks.rotation.y = time * .42;
    glowBand.opacity = .76 + .10 * Math.sin(time * 1.7);
    smoke.visible = overload && !dark;
    if (smoke.visible) plumes.forEach((puff, index) => {
      const life = (time * .43 + index / plumes.length) % 1;
      const size = .16 + life * .58;
      puff.scale.set(size, size * 1.3, 1);
      puff.position.set(1.33 + life * .34, 1.90 + life * 1.08, -.22 - life * .28);
      puff.material.opacity = (1 - life) * .49;
    });
    display.update(state, time, { station, overload, golden, instability });
  }

  update({ currentRepair: 0, phase: 'tutorial', tuning: 0.44, target: 0.7 }, 0);
  return { group, targets, update };
}
