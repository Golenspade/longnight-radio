import * as THREE from 'three';
import { createCat } from './cat.mjs';
import { createMachine } from './machine.mjs';
import { createStationCast, makePaperCat, speakerX } from './scene-cast.mjs';
import { createStoryDirection } from './story-direction.mjs';

const PALETTE = [0xd4da7b, 0xa2d9e5, 0xc6d48e, 0xf3bc9b, 0x91e1cb, 0xc9a5fb, 0x9ddaff, 0xf2b0d1, 0xb7e5a6, 0xffd3a3];
const TAU = Math.PI * 2;
const degrees = angle => angle * Math.PI / 180;
const night = 0x243744;
const mood = {
  dark: { sky: 0x646d85, fog: 0x323643, light: 1.10, key: 1.29, blue: 1.17, fill: 5.9, grid: .36, dust: .66 },
  normal: { sky: 0xffffff, fog: 0x435877, light: 2.0, key: 2.4, blue: 2.1, fill: 11, grid: .61, dust: .37 },
  storm: { sky: 0xb54d81, fog: 0x6b355e, light: 1.36, key: 2.18, blue: 1.88, fill: 11, grid: .55, dust: .62 },
};

function material(color, settings = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: .17, ...settings });
}

function glow(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
}

function shape(parent, geometry, surface, x, y, z) {
  const mesh = new THREE.Mesh(geometry, surface);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(parent, mat, x, y, z, width, height, depth) {
  return shape(parent, new THREE.BoxGeometry(width, height, depth), mat, x, y, z);
}

function tube(parent, mat, points, radius) {
  const line = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  return shape(parent, new THREE.TubeGeometry(line, 22, radius, 7, false), mat, 0, 0, 0);
}

function ring(parent, mat, x, y, z, radius, thickness) {
  return shape(parent, new THREE.TorusGeometry(radius, thickness, 6, 52), mat, x, y, z);
}

function textPlane(parent, { text, subtext, x, y, z, width, height, color = '#88c9ee', alpha = .98, background = null }) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 187;
  const ctx = canvas.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = '700 62px ui-monospace, monospace';
  ctx.fillText(text, 12, 72);
  ctx.font = '500 26px ui-monospace, monospace';
  ctx.globalAlpha = .72;
  ctx.fillText(subtext, 14, 139);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return shape(parent, new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, transparent: true, opacity: alpha, depthWrite: false }), x, y, z);
}

function softDisc(parent, color, x, y, z, width, opacity) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(.28, '#ffffffdd');
  gradient.addColorStop(.58, '#ffffff56');
  gradient.addColorStop(1, '#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(canvas);
  const disc = shape(parent, new THREE.PlaneGeometry(width, width), new THREE.MeshBasicMaterial({
    map, color, opacity, transparent: true, depthWrite: false,
  }), x, y, z);
  disc.rotation.x = -Math.PI / 2;
  return disc;
}

function buildSideRadio(scene) {
  const rig = new THREE.Group();
  rig.name = '副电台 · RX-B';
  scene.add(rig);
  const charcoal = material(0x263037);
  const aqua = material(0x73999c, { metalness: .18 });
  const cream = material(0xe4dfb9);
  const steel = material(0xaabbb7, { roughness: .46, metalness: .35 });
  const walnut = material(0x77665b);
  const blackGlass = material(0x263b3d, { roughness: .39 });
  const lamp = glow(0x414b40);

  const stand = box(rig, charcoal, 0, .196, 0, .432, .380, .356);
  const radio = new THREE.Group();
  rig.add(radio);
  box(radio, walnut, 0, .391, 0, .810, .066, .548);
  box(radio, steel, 0, .414, .004, .754, .022, .516);
  box(radio, aqua, 0, .584, 0, .766, .321, .317);
  box(radio, charcoal, 0, .444, .011, .736, .039, .313);
  box(radio, cream, 0, .615, .161, .724, .211, .028);
  box(radio, charcoal, -.193, .611, .181, .28, .175, .018);
  for (let i = 0; i < 9; i += 1) {
    const y = .542 + i * .0176;
    box(radio, blackGlass, -.194, y, .194, .233, .009, .009);
  }
  for (const x of [-.326, .327]) {
    for (const y of [.531, .704]) {
      shape(radio, new THREE.SphereGeometry(.010, 8, 7), steel, x, y, .181).scale.z = .46;
    }
  }
  box(radio, charcoal, .062, .657, .176, .201, .070, .024);
  shape(radio, new THREE.CylinderGeometry(.052, .052, .017, 20), charcoal, .248, .591, .186).rotation.x = Math.PI / 2;
  shape(radio, new THREE.CylinderGeometry(.043, .043, .028, 20), steel, .248, .591, .201).rotation.x = Math.PI / 2;
  box(radio, charcoal, .248, .614, .217, .008, .021, .004);
  shape(radio, new THREE.SphereGeometry(.015, 12, 8), lamp, .094, .555, .197).scale.z = .41;
  for (const x of [.004, .042]) box(radio, aqua, x, .556, .194, .022, .036, .013);
  tube(radio, cream, [[-.175, .716, -.001], [-.150, .815, -.001], [.123, .825, -.006], [.164, .722, -.012]], .011);
  box(radio, charcoal, .282, .744, -.075, .049, .041, .048);
  tube(radio, steel, [[.277, .739, -.074], [.310, .849, -.146], [.383, 1.068, -.264], [.422, 1.166, -.326]], .009);
  shape(radio, new THREE.SphereGeometry(.017, 11, 8), steel, .422, 1.166, -.326);
  const screen = document.createElement('canvas');
  screen.width = 224;
  screen.height = 76;
  const context = screen.getContext('2d');
  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  shape(radio, new THREE.PlaneGeometry(.175, .058), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), .062, .657, .190);
  textPlane(radio, { text: 'RX-B', subtext: 'SIDE RADIO', x: .084, y: .610, z: .192,
    width: .149, height: .043, color: '#38484b' });

  const hit = box(radio, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, .635, .065, .805, .461, .504);
  hit.userData.action = 'side-radio';
  hit.name = 'side-radio';
  let signature;
  function update(mobile, on, frequency) {
    rig.position.set(mobile ? 1.65 : 2.77, mobile ? -.018 : -.093, mobile ? .97 : 1.12);
    rig.scale.setScalar(mobile ? .71 : 1);
    const rise = mobile ? 2.04 : 0;
    radio.position.y = rise;
    stand.position.y = .196 + rise / 2;
    stand.scale.y = 1 + rise / .38;
    rig.rotation.y = mobile ? -.01 : .19;
    const digits = frequency == null || frequency === '' ? '— — —' : String(frequency).slice(0, 10);
    const next = on ? digits : 'STANDBY';
    if (signature === next) return;
    signature = next;
    lamp.color.setHex(on ? 0xade6c1 : 0x414b40);
    context.fillStyle = on ? '#32514a' : '#273236';
    context.fillRect(0, 0, screen.width, screen.height);
    context.textAlign = 'center';
    context.font = 'bold 41px monospace';
    context.fillStyle = on ? '#d3f3c5' : '#899e91';
    context.fillText(next, screen.width / 2, 53, screen.width - 18);
    texture.needsUpdate = true;
  }
  return { rig, hit, update };
}

function buildRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);
  const ink = material(night);
  const floor = material(0x455c6e);
  const board = material(0x596e71);
  const rail = material(0xa5b0aa);
  const dark = material(0x263c49);
  const violet = material(0x8797ad);
  const cyan = glow(0x67cbf2);
  const skyBlue = glow(0x638fbc);
  const liaison = glow(0xd4da7b);
  const peach = glow(0xffbb96);
  const mutedCyan = glow(0x5483b2);

  const skyMaterial = new THREE.MeshBasicMaterial({ color: 0xa2aff4, fog: false });
  const sky = shape(room, new THREE.PlaneGeometry(33, 15), skyMaterial, 0, 4.7, -12.8);
  const artwork = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}assets/observatory-sky.webp`, map => {
    map.colorSpace = THREE.SRGBColorSpace;
    skyMaterial.map = map;
    skyMaterial.needsUpdate = true;
  }, undefined, () => { skyMaterial.color.set(0x252b69); });
  artwork.anisotropy = 4;
  sky.renderOrder = -1;

  box(room, floor, 0, -.33, .4, 31, .45, 21);
  box(room, ink, 0, .36, -4.76, 21, 1.35, .38);
  box(room, board, 0, 1.055, -4.64, 23, .17, .56);
  box(room, ink, 0, 4.72, -4.88, 22, .98, .65);
  box(room, board, 0, 4.16, -4.60, 23, .24, .44);
  box(room, rail, 0, 4.28, -4.36, 22, .08, .08);
  box(room, mutedCyan, 0, 1.02, -4.32, 21, .022, .018);

  for (const at of [-7.4, -3.6, .31, 4.2, 8.05]) {
    const column = box(room, board, at, 2.72, -4.72, .24, 3.25, .43);
    column.rotation.z = degrees(-14);
    box(room, rail, at + .42, 4.07, -4.43, .47, .25, .25);
    box(room, rail, at - .42, 1.35, -4.44, .44, .25, .25);
    const strip = box(room, mutedCyan, at + .13, 2.70, -4.49, .024, 2.91, .024);
    strip.rotation.z = degrees(-14);
  }

  const grid = new THREE.GridHelper(30, 26, 0x7c99aa, 0x546f82);
  grid.material.transparent = true;
  grid.material.opacity = .61;
  grid.position.y = -.101;
  room.add(grid);
  for (const side of [-1, 1]) {
    box(room, dark, side * 4.25, -.085, 1, .65, .047, 11);
    box(room, skyBlue, side * 4.32, -.054, 1, .035, .012, 10.9);
    box(room, mutedCyan, side * 4.00, -.052, 1, .024, .012, 10.9);
    for (let i = 0; i < 16; i += 1) {
      box(room, glow(i % 5 ? 0x6576b1 : 0x93d4ff), side * 3.80, -.055, i * .53 - 3.5, .16, .015, .034);
    }
  }
  for (const x of [-6.6, 6.2]) {
    box(room, ink, x, .51, -3.58, 1.46, 1.09, .78);
    box(room, board, x, .90, -3.52, 1.53, .14, .87);
    box(room, rail, x, .22, -3.51, 1.3, .08, .84);
    for (let j = 0; j < 7; j += 1) box(room, mutedCyan, x - .40 + j * .13, .47, -3.174, .054, .17, .015);
    const display = box(room, dark, x, 1.15, -3.63, 1.30, .44, .08);
    display.rotation.x = -.20;
    textPlane(room, { text: 'RANGE / RX', subtext: 'CONSTELLATION BEACON', x: x + .02, y: 1.15, z: -3.57, width: 1.18, height: .32 });
  }
  for (const side of [-1, 1]) {
    const x = side * 6.9;
    box(room, ink, x, 2.22, -.95, .35, 4.7, 5.5);
    box(room, board, x - side * .13, .62, -.85, .18, 1, 4.8);
    box(room, rail, x - side * .26, 2.85, -.80, .12, .09, 4.85);
    box(room, glow(0x808beb), x - side * .24, 3.68, -.95, .07, .048, 2.95);
  }

  const door = new THREE.Group();
  door.position.set(-6.64, 0, .07);
  door.rotation.y = Math.PI / 2;
  room.add(door);
  box(door, rail, 0, 1.58, .006, 2.15, 3.00, .11);
  box(door, dark, 0, 1.60, .090, 1.95, 2.82, .12);
  for (const side of [-1, 1]) {
    box(door, board, side * .46, 1.58, .16, .90, 2.67, .055);
    box(door, mutedCyan, side * .845, 1.12, .197, .026, 1.26, .012);
    box(door, ink, side * .35, 2.27, .202, .60, .15, .015);
  }
  box(door, liaison, .60, 1.29, .201, .09, .24, .025);
  textPlane(door, { text: 'AIRLOCK', subtext: 'LIAISON / ENTRY', x: .06, y: 2.68, z: .22, width: 1.55, height: .30, color: '#d4da7b' });

  const tape = new THREE.Group();
  tape.position.set(-5.0, .55, -.45);
  tape.rotation.y = .29;
  room.add(tape);
  box(tape, ink, 0, .18, .03, .70, .40, .42);
  box(tape, rail, 0, .186, .25, .65, .35, .038);
  box(tape, ink, 0, .064, .279, .58, .091, .017);
  for (const side of [-1, 1]) {
    ring(tape, material(0xb4bcc5), side * .146, .229, .281, .095, .012);
    shape(tape, new THREE.CircleGeometry(.076, 14), dark, side * .146, .229, .279);
    shape(tape, new THREE.CircleGeometry(.019, 9), liaison, side * .146, .229, .285);
    for (let j = 0; j < 3; j += 1) {
      const spoke = box(tape, rail, side * .146, .229, .287, .023, .151, .008);
      spoke.rotation.z = j * Math.PI / 3;
    }
  }
  box(tape, peach, .213, .065, .292, .037, .023, .006);

  const deck = new THREE.Group();
  room.add(deck);
  deck.position.set(.15, -.05, .05);
  shape(deck, new THREE.CylinderGeometry(2.37, 2.51, .19, 8, 1), dark, 0, .018, 0).rotation.y = Math.PI / 8;
  shape(deck, new THREE.CylinderGeometry(2.27, 2.32, .068, 8, 1), board, 0, .140, 0).rotation.y = Math.PI / 8;
  shape(deck, new THREE.CylinderGeometry(1.94, 2.03, .027, 8, 1), material(0x1c2344), 0, .191, 0).rotation.y = Math.PI / 8;
  ring(deck, mutedCyan, 0, .211, 0, 1.87, .013).rotation.x = Math.PI / 2;
  ring(deck, skyBlue, 0, .208, 0, 2.15, .016).rotation.x = Math.PI / 2;
  ring(deck, glow(0x39376f), 0, .208, 0, 2.08, .008).rotation.x = Math.PI / 2;
  for (let i = 0; i < 24; i += 1) {
    const angle = i * TAU / 24;
    const marker = box(deck, i % 4 ? mutedCyan : liaison, 2 * Math.cos(angle), .212, 2 * Math.sin(angle), .106, .010, .029);
    marker.rotation.y = -angle;
  }
  softDisc(deck, 0x060915, .17, .218, .25, 3.7, .85);
  softDisc(room, 0x0b0b20, -1.88, -.09, 1.78, 1.65, .8);

  const metal = material(0x545b86);
  const globe = new THREE.Group();
  globe.position.set(-3.65, 1.64, -2.65);
  room.add(globe);
  shape(room, new THREE.CylinderGeometry(.43, .59, .96, 10), dark, -3.65, .38, -2.65);
  shape(room, new THREE.CylinderGeometry(.48, .5, .13, 10), rail, -3.65, .90, -2.65);
  shape(room, new THREE.CylinderGeometry(.22, .36, .36, 10), board, -3.65, 1.085, -2.65);
  const orbit = new THREE.Group();
  globe.add(orbit);
  shape(orbit, new THREE.IcosahedronGeometry(.39, 2), material(0x546ebf, { flatShading: true, emissive: 0x172854, emissiveIntensity: .42 }), 0, 0, 0);
  shape(orbit, new THREE.IcosahedronGeometry(.399, 1), new THREE.MeshBasicMaterial({ color: 0x83c5ff, transparent: true, opacity: .34, wireframe: true }), 0, 0, 0);
  ring(globe, mutedCyan, 0, 0, 0, .59, .012).rotation.set(.58, .48, 0);
  const second = ring(globe, glow(0xa994fb), 0, 0, 0, .72, .010);
  second.rotation.set(1.20, -.35, -.44);
  const satellite = shape(globe, new THREE.IcosahedronGeometry(.056, 0), peach, 0, 0, 0);
  const charts = new THREE.Group();
  globe.add(charts);
  const chartMaterial = new THREE.MeshBasicMaterial({ color: 0xd4da7b, wireframe: true, transparent: true, opacity: .65 });
  for (let i = 0; i < 6; i += 1) {
    const curve = [];
    for (let j = 0; j <= 22; j += 1) {
      const angle = TAU * j / 22;
      const wave = .62 + .06 * Math.sin(angle * 5 + i * .6);
      curve.push([wave * Math.cos(angle), .085 * i - .24 + .08 * Math.sin(angle * 3), wave * Math.sin(angle)]);
    }
    tube(charts, chartMaterial, curve, .013);
  }
  charts.visible = false;

  const rack = new THREE.Group();
  room.add(rack);
  rack.position.set(3.91, 0, -2.13);
  rack.rotation.y = -.22;
  box(rack, dark, 0, .92, 0, 1.20, 1.97, .66);
  box(rack, rail, 0, 1.88, .019, 1.30, .16, .75);
  box(rack, board, 0, .20, .01, 1.33, .22, .82);
  for (let i = 0; i < 5; i += 1) {
    const y = .46 + i * .27;
    box(rack, board, 0, y, .368, 1.03, .22, .12);
    box(rack, ink, -.175, y, .438, .51, .13, .035);
    for (let j = 0; j < 5; j += 1) box(rack, j === i ? peach : j % 2 ? mutedCyan : skyBlue, .115 + j * .055, y, .448, .026, .039, .025);
  }
  textPlane(rack, { text: 'C / 07', subtext: 'TELEMETRY / UP', x: .05, y: 1.73, z: .369, width: 1.03, height: .24, color: '#c2aafa' });
  tube(room, metal, [[3.9, .15, -1.9], [3.6, .05, -1.50], [2.65, -.035, -1.25], [1.89, -.035, -.89], [1.27, .09, -.65]], .038);
  tube(room, material(0x3e3f79), [[3.67, .17, -1.9], [3.30, .05, -1.67], [2.66, -.035, -1.50], [1.93, -.035, -1.12], [1.25, .07, -.78]], .023);
  const rails = box(room, violet, -4.9, .23, -.44, .85, .51, .68);
  rails.rotation.y = .15;
  box(room, dark, -4.90, .48, -.42, .84, .09, .69).rotation.y = .15;
  box(room, peach, -4.91, .34, -.08, .30, .029, .02);
  const mat = softDisc(room, 0x6766ec, 0, -.098, 0, 10.6, .23);
  box(room, cyan, -5.65, 1.17, -4.24, 1.58, .028, .022);

  const motes = new THREE.BufferGeometry();
  const positions = new Float32Array(180);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.sin((i + 7) * 38.177) * .5 + .5) * 18 - 9;
    positions[i + 1] = (Math.sin((i + 3) * 7.061) * .5 + .5) * 4.1 + .2;
    positions[i + 2] = (Math.sin((i + 1) * 6.653) * .5 + .5) * 6.5 - 4.1;
  }
  motes.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(motes, new THREE.PointsMaterial({
    color: 0xaadfff, size: .027, transparent: true, opacity: .37, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  room.add(stars);

  const alarm = new THREE.Group();
  room.add(alarm);
  const alarmPaint = glow(0xff6e76, .92);
  alarmPaint.depthWrite = false;
  for (const x of [-6.8, -2.5, 2.5, 6.8]) {
    box(alarm, dark, x, 4.105, -4.185, 1.01, .116, .125);
    box(alarm, alarmPaint, x, 4.107, -4.109, .93, .045, .025);
    box(alarm, glow(0xffa998, .73), x, 4.104, -4.092, .38, .016, .012);
  }
  textPlane(alarm, { text: 'MAGSTORM', subtext: 'OBSERVATORY / ALERT', x: 2.90, y: 3.55, z: -4.60,
    width: 2.2, height: .60, color: '#ffaebd', background: '#2d1b37df' });
  const arc = new THREE.Group();
  alarm.add(arc);
  const arcPaint = glow(0xff7ca9, .30);
  arcPaint.blending = THREE.AdditiveBlending;
  arcPaint.depthWrite = false;
  for (let i = 0; i < 7; i += 1) {
    const wave = [];
    for (let j = 0; j <= 24; j += 1) {
      const x = -16 + j * 1.34;
      const y = 1.9 + i * .41 + .029 * x * x + Math.sin(j / 2.3 + i * .44) * .23;
      wave.push([x, y, -11 - i * .055]);
    }
    tube(arc, arcPaint, wave, i % 3 ? .012 : .021);
  }

  const ghosts = new THREE.Group();
  room.add(ghosts);
  const ghostPaint = glow(0xebbee9, .26);
  ghostPaint.depthWrite = false;
  for (const [x, y, z, angle, scale] of [[-4.65, 2.14, -1.65, .19, 1.12], [-5.52, 1.60, -1.22, -.20, .82], [3.04, 2.30, -3.33, -.15, 1.24]]) {
    const sheet = makePaperCat(ghosts, ghostPaint);
    sheet.position.set(x, y, z);
    sheet.rotation.z = angle;
    sheet.scale.set(scale, scale * .89, scale);
  }

  const impact = new THREE.Group();
  room.add(impact);
  const burstPaint = glow(0xffbc73, .83);
  burstPaint.depthWrite = false;
  const burst = new THREE.Shape();
  for (let i = 0; i < 24; i += 1) {
    const radius = i % 2 ? .40 : i % 3 ? .64 : .78;
    const angle = i / 24 * TAU;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);
    if (i === 0) burst.moveTo(x, y);
    else burst.lineTo(x, y);
  }
  burst.closePath();
  shape(impact, new THREE.ShapeGeometry(burst), burstPaint, 0, 0, 0);
  textPlane(impact, { text: '!', subtext: '', x: .28, y: -.18, z: .036, width: 2.75, height: .8, color: '#6c332b' });

  const cafe = new THREE.Group();
  cafe.position.set(-3.78, -.09, -.20);
  room.add(cafe);
  const wood = material(0xae754e);
  const mug = material(0xeecf92, { roughness: .43 });
  shape(cafe, new THREE.CylinderGeometry(.83, .85, .14, 32), wood, 0, .95, 0);
  shape(cafe, new THREE.CylinderGeometry(.13, .19, .91, 16), dark, 0, .45, 0);
  for (const x of [-.30, .26]) {
    shape(cafe, new THREE.CylinderGeometry(.11, .087, .21, 18), mug, x, 1.10, .23);
    shape(cafe, new THREE.CircleGeometry(.091, 18), wood, x, 1.205, .23).rotation.x = -Math.PI / 2;
    ring(cafe, mug, x + .108, 1.11, .23, .056, .018);
  }
  shape(cafe, new THREE.CylinderGeometry(.143, .11, .24, 12), material(0x9c7687), 0, 1.13, -.31);
  for (let i = 0; i < 6; i += 1) {
    const angle = i * Math.PI / 3;
    const leaf = shape(cafe, new THREE.SphereGeometry(1, 9, 7), material(i % 2 ? 0x84ad68 : 0x587853),
      .079 * Math.sin(angle), 1.40 + .046 * Math.sin(i), -.31 + .078 * Math.cos(angle));
    leaf.scale.set(.056, .178, .038);
    leaf.rotation.set(.32 * Math.cos(angle), angle, .40 * Math.sin(angle));
  }
  return { root: room, orbit, satellite, stars, mat, charts, chartMaterial, skyMaterial, grid, alarm, alarmPaint, arc,
    ghosts, ghostPaint, impact, burstPaint, cafe };
}

export function createWorld({ canvas, getFrame, onAction, onTurn, onProjected, onReady, onError }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(night, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x435877, .031);
  const camera = new THREE.PerspectiveCamera(36, 1, .12, 55);
  const vector = new THREE.Vector3();
  const aim = new THREE.Vector3(0, 1.3, 0);
  const desired = new THREE.Vector3();
  const desiredAim = new THREE.Vector3();
  const light = new THREE.HemisphereLight(0xe3eaff, 0x45416e, 2.0);
  scene.add(light);
  const key = new THREE.DirectionalLight(0xffe1e9, 2.4);
  key.position.set(-4.4, 6, 5.1);
  const blue = new THREE.DirectionalLight(0x90bbff, 2.1);
  blue.position.set(4, 3.5, -4.3);
  const fill = new THREE.PointLight(0xd4da7b, 11, 10, 2);
  fill.position.set(-1, 2.75, 2.1);
  scene.add(key, blue, fill);

  const room = buildRoom(scene);
  const sideRadio = buildSideRadio(scene);
  const machine = createMachine();
  machine.group.position.set(.20, .19, -.15);
  scene.add(machine.group);
  const cat = createCat({ reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
  cat.group.position.set(-5, -.09, 1.42);
  scene.add(cat.group);
  const castStage = new THREE.Group();
  scene.add(castStage);
  const cast = createStationCast(castStage);
  const direction = createStoryDirection(scene);
  const alternate = new THREE.Color();
  const lightColor = new THREE.Color();
  const pointer = new THREE.Vector2();
  const hover = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const targets = { ...machine.targets, ...cast.targets, 'side-radio': sideRadio.hit };
  const equipment = [...Object.values(machine.targets), sideRadio.hit];
  const characterTargets = Object.values(cast.targets);
  const knownActions = new Set(Object.keys(targets));
  let activeBay = null;
  let rackAction = null;
  let dragging = null;
  let oldTime = 0;
  let first = true;
  let catEntered = 0;
  let wasTutorial = true;
  let impactAt = -Infinity;
  let impactActive = false;
  let frameId = 0;
  let lastRender = 0;
  let size = { width: 1, height: 1, mobile: false };

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    const mobile = matchMedia('(max-width: 690px)').matches;
    size = { width, height, mobile };
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.35 : 1.6));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function pick(event) {
    if (!room.root.visible) return null;
    const view = canvas.getBoundingClientRect();
    pointer.set((event.clientX - view.left) / view.width * 2 - 1, 1 - (event.clientY - view.top) / view.height * 2);
    ray.setFromCamera(pointer, camera);
    if (activeBay) {
      if (!activeBay.ready) return null;
      return ray.intersectObjects(activeBay.inputs.map(item => item.hit), false)[0]?.object.userData.action ?? null;
    }
    const characters = castStage.visible ? characterTargets.filter(item => item.parent.visible) : [];
    const hit = ray.intersectObjects(equipment.concat(characters), true)
      .find(entry => knownActions.has(entry.object.userData.action) && (!entry.object.userData.action.startsWith('repair') || entry.object.userData.action === rackAction));
    if (hit || !size.mobile) return hit?.object.userData.action ?? null;

    // The small rotary and capture button benefit from extra touch area outside their geometry.
    const actions = getFrame().machine.phase === 'tune' ? ['tune', 'capture', 'side-radio'] : ['side-radio'];
    let result = null;
    let distance = 20;
    for (const action of actions) {
      const coordinates = project(action);
      if (!coordinates) continue;
      const offset = Math.hypot(event.clientX - view.left - coordinates.x, event.clientY - view.top - coordinates.y);
      if (offset < distance) {
        result = action;
        distance = offset;
      }
    }
    return result;
  }

  function clickDown(event) {
    if (event.button !== 0) return;
    const action = pick(event);
    if (!action) return;
    dragging = { x: event.clientX, y: event.clientY, action, moved: false };
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    hover.set((event.clientX - rect.left) / rect.width - .5, (event.clientY - rect.top) / rect.height - .5);
    const action = pick(event);
    canvas.style.cursor = action ? 'pointer' : 'default';
    activeBay?.setHover(action);
    canvas.title = activeBay?.inputs.find(input => input.id === action)?.value ?? '';
    if (dragging?.action !== 'tune') return;
    const difference = event.clientX - dragging.x - (event.clientY - dragging.y) * .45;
    if (!dragging.moved && Math.abs(difference) < 4) return;
    dragging.moved = true;
    onTurn(difference / 280);
    dragging.x = event.clientX;
    dragging.y = event.clientY;
  }
  function clickUp(event) {
    const pressed = dragging;
    dragging = null;
    if (pressed && !pressed.moved && pick(event) === pressed.action) onAction(pressed.action);
  }
  function scroll(event) {
    if (pick(event) !== 'tune' || getFrame().machine.phase !== 'tune') return;
    event.preventDefault();
    onTurn(event.deltaY > 0 ? -.019 : .019);
  }
  canvas.addEventListener('pointerdown', clickDown);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', clickUp);
  canvas.addEventListener('pointercancel', () => { dragging = null; });
  canvas.addEventListener('pointerleave', () => { hover.set(0, 0); activeBay?.setHover(null); });
  canvas.addEventListener('wheel', scroll, { passive: false });

  function project(action) {
    if (!room.root.visible) return null;
    const item = activeBay?.inputs.find(input => input.id === action)?.hit ?? targets[action];
    if (!item || !item.parent.visible || action in cast.targets && !castStage.visible) return null;
    item.getWorldPosition(vector);
    vector.project(camera);
    if (Math.abs(vector.x) > 1 || Math.abs(vector.y) > 1 || vector.z >= 1) return null;
    return { x: (vector.x + 1) * .5 * size.width, y: (1 - vector.y) * .5 * size.height };
  }

  function loop(now) {
    frameId = requestAnimationFrame(loop);
    const frame = getFrame();
    // A playing full-frame movie owns the screen. In particular the galley
    // must not upload its models or draw a second scene under the decoder.
    if (frame.cinemaPlaying) {
      oldTime = now / 1000;
      return;
    }
    let motion = !frame.reduced && !document.hidden;
    if (now - lastRender < (motion ? (size.mobile ? 30 : 14) : 66)) return;
    lastRender = now;
    const time = now / 1000;
    const delta = Math.min(.08, time - oldTime || .016);
    oldTime = time;
    const tutorial = frame.tutorial >= 0;
    const campaign = frame.station != null;
    let station = Object.hasOwn(mood, frame.station) ? frame.station : 'normal';
    const san = Number.isFinite(frame.san) ? frame.san : 100;
    const lowSan = THREE.MathUtils.clamp((46 - san) / 46, 0, 1);
    const mobile = size.mobile;
    const chase = frame.camera === 'detail';
    const work = frame.machine.phase === 'repair' && !frame.actor;
    rackAction = work ? 'repair' + frame.machine.currentRepair : null;
    activeBay = work && frame.machine.inspecting ? machine.bays[frame.machine.currentRepair] : null;
    const controlled = !activeBay && (!work && frame.machine.phase !== 'tune' || Boolean(frame.actor) || Boolean(frame.direction?.ending));
    const passive = Boolean(frame.direction?.passive);
    const staging = direction.update(frame, delta, mobile, controlled || passive);
    const directed = passive ? null : staging;
    if (directed && !directed.context.motion) motion = false;
    room.root.visible = machine.group.visible = sideRadio.rig.visible = !directed?.replaceRoom;
    const set = staging?.shot.set;
    if (set === 'hall-dim' || set === 'empty-station' || set === 'desiccated') station = 'dark';
    else if (set === 'magnetic-storm' || set === 'overload') station = 'storm';
    else if (set) station = 'normal';
    const appearance = mood[station];
    const opening = !campaign && (frame.tutorial === 0 || frame.tutorial === 3);
    if (opening && wasTutorial && !catEntered) catEntered = now;
    const amount = frame.reduced ? 1 : THREE.MathUtils.smoothstep(Math.max(0, now - catEntered) / 1350, 0, 1);
    const catHome = opening ? (mobile ? -1.08 : -1.80) : mobile ? -1.93 : -2.43;
    const catX = frame.tutorial === 0 ? THREE.MathUtils.lerp(-5.1, catHome, amount)
      : tutorial ? catHome : -5.8;
    if (frame.ending) {
      desired.set(mobile ? 1.45 : 3.5, 2.5, mobile ? 8.6 : 8.55);
      desiredAim.set(.08, mobile ? 1.39 : 1.2, -.35);
    } else if (frame.actor) {
      const x = speakerX(frame.actor, mobile);
      const tall = frame.actor === 'chief' || frame.actor === 'mentor';
      const eyeLine = tall ? (mobile ? 1.70 : 1.98) : frame.actor === 'tech' ? 1.49 : .98;
      // Look in from the aisle so the receiver never crosses a speaker's face.
      const depth = mobile && x > 0 ? 1.54 : .60;
      desired.set(x + (x < 0 ? -.30 : .65), eyeLine + .38, depth + (tall ? 4.45 : 3.22));
      desiredAim.set(x * (mobile ? .98 : .88), eyeLine, depth);
    } else if (activeBay) {
      const bayX = machine.group.position.x + (frame.machine.currentRepair - 1) * .8;
      desiredAim.set(bayX, 1.01, 1.45);
      desired.set(bayX + .22, 1.87, 2.61);
    } else if (work) {
      desiredAim.set(.20, .89, .37);
      desired.set(mobile ? .28 : .80, 1.62, 3.72);
    } else if (opening) {
      desired.set(mobile ? 1.3 : 4.86, mobile ? 2.45 : 3.13, mobile ? 8.75 : 7.55);
      desiredAim.set(mobile ? -.34 : -.17, mobile ? 1.00 : 1.42, -.24);
    } else {
      desired.set(
        mobile ? (chase ? .35 : 1.39) : chase ? .75 : 4.3,
        mobile ? (chase ? 1.89 : 2.85) : chase ? 2.12 : 3.28,
        mobile ? (chase ? 6.9 : 7.91) : chase ? 6.05 : 7.33,
      );
      desiredAim.set(mobile ? .23 : chase ? .20 : .33, mobile ? (size.height < 645 && tutorial ? 1.65 : 1.04) : chase ? 1.36 : 1.26, -.12);
    }
    const shotFov = directed ? direction.compose(directed.shot, directed.sets, directed.context, camera.aspect, desired, desiredAim) : null;
    if (motion && !activeBay && !directed) {
      desired.x += hover.x * .31;
      desired.y -= hover.y * .16;
      const sway = lowSan * .073;
      desiredAim.x += sway * Math.sin(time * 1.51);
      desired.y += sway * .55 * Math.sin(time * .86);
    }
    const blend = first || frame.reduced || directed?.snap ? 1 : 1 - Math.exp(-delta * 4.2);
    if (first) cat.group.position.x = catX;
    const mobileWidth = frame.actor ? 1.95 : work ? 3.10 : opening ? 5.0 : tutorial && !chase ? 4.48 : 3.62;
    const distance = desired.distanceTo(desiredAim);
    const fov = shotFov ?? (activeBay ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(.91, .87 / camera.aspect) / (2 * distance)))
      : mobile ? THREE.MathUtils.clamp(360 / Math.PI * Math.atan(mobileWidth / (2 * distance * camera.aspect)), 35, 71) : 36);
    camera.fov += (fov - camera.fov) * blend;
    camera.updateProjectionMatrix();
    camera.position.lerp(desired, blend);
    aim.lerp(desiredAim, blend);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    cat.group.position.x += (catX - cat.group.position.x) * (first || frame.reduced ? 1 : 1 - Math.exp(-delta * 7.1));
    cat.group.position.z = opening ? 1.34 : tutorial ? .57 : .54;
    const platformDistance = Math.hypot(cat.group.position.x - .15, cat.group.position.z - .05);
    const catHeight = platformDistance < 2.12 ? .171 : -.103;
    cat.group.position.y += (catHeight - cat.group.position.y) * (first || frame.reduced ? 1 : 1 - Math.exp(-delta * 11));
    cat.group.rotation.y += ((opening ? .47 : tutorial ? .62 : -1.35) - cat.group.rotation.y) * blend;
    cat.group.visible = !campaign && (tutorial || cat.group.position.x > -4.9);
    if (cat.group.visible) cat.update(delta, motion ? time : 0, frame.tutorial === 0 && amount < .91 ? 'enter'
      : !tutorial ? 'exit' : opening ? 'talk' : 'listen');
    wasTutorial = tutorial;

    castStage.visible = campaign || Boolean(staging);
    if (castStage.visible) {
      cast.update({ actor: frame.actor, pose: frame.pose, time: motion && directed?.context.motion !== false ? time : 0,
        step: first || frame.reduced || directed?.snap ? 1 : 1 - Math.exp(-delta * 7.4),
        mobile, close: chase, station, san, ending: frame.ending, stage: frame.machine.stage, directed: staging });
    }
    sideRadio.update(mobile, Boolean(frame.radioOn), frame.radioFrequency);

    const golden = frame.golden || frame.machine.golden;
    const endingHue = { bad: 0xe9958f, true: 0xffd885, hidden: 0xffb781, normal: 0x98befe };
    const hue = endingHue[frame.ending] ?? (golden ? 0xffcc68 : station === 'storm' ? 0xfa707e : PALETTE[frame.machine.stage]);
    alternate.setHex(hue || PALETTE[0]);
    fill.color.lerp(alternate, blend);
    const warm = set === 'ship-galley' || (!directed && frame.ending === 'hidden');
    light.intensity = THREE.MathUtils.lerp(light.intensity, warm ? 2.24 : appearance.light, blend);
    key.intensity = THREE.MathUtils.lerp(key.intensity, warm ? 3.07 : appearance.key, blend);
    key.color.lerp(lightColor.setHex(warm ? 0xffd2a1 : station === 'storm' ? 0xffb5b8 : 0xffe1e9), blend);
    blue.intensity = THREE.MathUtils.lerp(blue.intensity, frame.ending === 'bad' ? .99 : warm ? .75 : appearance.blue, blend);
    fill.intensity = THREE.MathUtils.lerp(fill.intensity, golden ? 18 : warm ? 16 : appearance.fill, blend);
    room.skyMaterial.color.lerp(lightColor.setHex(warm ? 0xffd2a8 : appearance.sky), blend);
    scene.fog.color.lerp(lightColor.setHex(warm ? 0x70667c : appearance.fog), blend);
    room.grid.material.opacity = THREE.MathUtils.lerp(room.grid.material.opacity, appearance.grid, blend);
    room.stars.material.opacity = THREE.MathUtils.lerp(room.stars.material.opacity, appearance.dust, blend);
    room.stars.material.size = station === 'dark' ? .050 : .027;
    room.alarm.visible = station === 'storm' && !frame.ending;
    room.ghosts.visible = room.alarm.visible && lowSan > .23;
    room.ghostPaint.opacity = .19 + lowSan * .36;
    room.cafe.visible = warm && !directed;
    room.charts.visible = !directed && frame.machine.phase === 'story' && [2, 5, 8].includes(frame.machine.stage);
    if (room.charts.visible) {
      room.chartMaterial.color.copy(alternate);
      room.charts.rotation.set(.35, motion ? time * .36 : .2, frame.machine.stage * .15);
    }
    if (frame.impact && !impactActive) impactAt = now;
    impactActive = Boolean(frame.impact);
    const impactAge = (now - impactAt) / 650;
    room.impact.visible = impactAge < 1 && frame.ending !== 'bad';
    if (room.impact.visible) {
      room.impact.position.set(mobile ? .64 : 1.01, 2.19, 1.64);
      room.impact.quaternion.copy(camera.quaternion);
      room.impact.scale.setScalar(motion ? .74 + Math.min(impactAge * 2.4, .39) : .96);
      room.burstPaint.opacity = motion ? .83 * (1 - impactAge * .57) : .85;
    }
    if (motion) {
      room.orbit.rotation.y = time * .17;
      room.orbit.rotation.z = time * .037;
      room.satellite.position.set(.59 * Math.cos(time * .42), .30 * Math.sin(time * .42), .39 * Math.sin(time * .42));
      room.stars.rotation.y = .035 * Math.sin(time * .12);
      room.mat.material.opacity = .2 + .035 * Math.sin(time * 1.45);
      room.arc.rotation.z = .035 * Math.sin(time * .42);
      room.alarmPaint.opacity = .83 + .10 * Math.sin(time * 1.17);
    } else {
      room.arc.rotation.z = 0;
      room.alarmPaint.opacity = .93;
      if (directed) {
        room.orbit.rotation.set(0, 0, 0);
        room.satellite.position.set(.59, 0, 0);
        room.stars.rotation.y = 0;
        room.mat.material.opacity = .2;
      }
    }
    machine.update(frame.machine, motion ? time : 0, delta, { station, san, golden });
    renderer.render(scene, camera);
    onProjected?.(project);
    if (first) onReady?.();
    first = false;
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    cancelAnimationFrame(frameId);
    onError?.();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    onError?.(true);
    frameId = requestAnimationFrame(loop);
  });
  frameId = requestAnimationFrame(loop);
  return { renderer, camera, scene, targets, project, dispose: () => { observer.disconnect(); cancelAnimationFrame(frameId); direction.dispose(); renderer.dispose(); } };
}
