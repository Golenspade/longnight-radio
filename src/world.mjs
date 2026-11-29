import * as THREE from 'three';
import { createCat } from './cat.mjs';
import { createMachine } from './machine.mjs';

const PALETTE = [0xd4da7b, 0xa2d9e5, 0xc6d48e, 0xf3bc9b, 0x91e1cb, 0xc9a5fb, 0x9ddaff, 0xf2b0d1, 0xb7e5a6, 0xffd3a3];
const TAU = Math.PI * 2;
const degrees = angle => angle * Math.PI / 180;
const night = 0x243744;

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
    skyMaterial.color.set(0xffffff);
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
  return { orbit, satellite, stars, mat, charts, chartMaterial };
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
  const machine = createMachine();
  machine.group.position.set(.20, .19, -.15);
  scene.add(machine.group);
  const cat = createCat({ reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
  cat.group.position.set(-5, -.09, 1.42);
  scene.add(cat.group);
  const alternate = new THREE.Color();
  const pointer = new THREE.Vector2();
  const hover = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const objects = Object.values(machine.targets);
  let dragging = null;
  let oldTime = 0;
  let first = true;
  let catEntered = 0;
  let wasTutorial = true;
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
    const view = canvas.getBoundingClientRect();
    pointer.set((event.clientX - view.left) / view.width * 2 - 1, 1 - (event.clientY - view.top) / view.height * 2);
    ray.setFromCamera(pointer, camera);
    for (const hit of ray.intersectObjects(objects, true)) {
      let object = hit.object;
      while (object && object !== machine.group) {
        const action = object.userData.action || Object.keys(machine.targets).find(key => machine.targets[key] === object);
        if (action) return action;
        object = object.parent;
      }
    }
    return null;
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
    canvas.style.cursor = pick(event) ? 'pointer' : 'default';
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
  canvas.addEventListener('pointerleave', () => hover.set(0, 0));
  canvas.addEventListener('wheel', scroll, { passive: false });

  function project(action) {
    const item = machine.targets[action];
    if (!item) return null;
    item.getWorldPosition(vector);
    vector.project(camera);
    if (Math.abs(vector.x) > 1 || Math.abs(vector.y) > 1 || vector.z >= 1) return null;
    return { x: (vector.x + 1) * .5 * size.width, y: (1 - vector.y) * .5 * size.height };
  }

  function loop(now) {
    frameId = requestAnimationFrame(loop);
    const frame = getFrame();
    const motion = !frame.reduced && !document.hidden;
    if (now - lastRender < (motion ? (size.mobile ? 30 : 14) : 66)) return;
    lastRender = now;
    const time = now / 1000;
    const delta = Math.min(.08, time - oldTime || .016);
    oldTime = time;
    const tutorial = frame.tutorial >= 0;
    const mobile = size.mobile;
    const chase = frame.camera === 'detail';
    const opening = frame.tutorial === 0 || frame.tutorial === 3;
    if (opening && wasTutorial && !catEntered) catEntered = now;
    const amount = frame.reduced ? 1 : THREE.MathUtils.smoothstep(Math.max(0, now - catEntered) / 1350, 0, 1);
    const catHome = opening ? (mobile ? -1.08 : -1.80) : mobile ? -1.93 : -2.43;
    const catX = frame.tutorial === 0 ? THREE.MathUtils.lerp(-5.1, catHome, amount)
      : tutorial ? catHome : -5.8;
    if (frame.ending) {
      desired.set(mobile ? 1.45 : 3.5, 2.5, mobile ? 8.6 : 8.55);
      desiredAim.set(.08, mobile ? 1.39 : 1.2, -.35);
      blue.intensity = frame.ending === 'bad' ? 1.2 : 2.7;
    } else if (opening) {
      desired.set(mobile ? 1.3 : 4.86, mobile ? 2.45 : 3.13, mobile ? 8.75 : 7.55);
      desiredAim.set(mobile ? -.34 : -.17, mobile ? 1.00 : 1.42, -.24);
      blue.intensity = 2.1;
    } else {
      desired.set(
        mobile ? (chase ? .35 : 1.39) : chase ? .75 : 4.3,
        mobile ? (chase ? 1.89 : 2.85) : chase ? 2.12 : 3.28,
        mobile ? (chase ? 6.9 : 7.91) : chase ? 6.05 : 7.33,
      );
      desiredAim.set(mobile ? .23 : chase ? .20 : .33, mobile ? (size.height < 645 && tutorial ? 1.65 : 1.04) : chase ? 1.36 : 1.26, -.12);
      blue.intensity = 2.1;
    }
    if (motion) {
      desired.x += hover.x * .31;
      desired.y -= hover.y * .16;
    }
    const blend = first || frame.reduced ? 1 : 1 - Math.exp(-delta * 4.2);
    if (first) cat.group.position.x = catX;
    const mobileWidth = opening ? 5.0 : tutorial && !chase ? 4.48 : 3.62;
    const distance = desired.distanceTo(desiredAim);
    const fov = mobile ? THREE.MathUtils.clamp(360 / Math.PI * Math.atan(mobileWidth / (2 * distance * camera.aspect)), 35, 71) : 36;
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
    cat.group.visible = tutorial || cat.group.position.x > -4.9;
    if (cat.group.visible) cat.update(delta, motion ? time : 0, frame.tutorial === 0 && amount < .91 ? 'enter'
      : !tutorial ? 'exit' : opening ? 'talk' : 'listen');
    wasTutorial = tutorial;

    const hue = frame.ending === 'bad' ? 0xe472a0 : frame.ending === 'true' ? 0x8bf7d9 : PALETTE[frame.machine.stage];
    alternate.setHex(hue || PALETTE[0]);
    fill.color.lerp(alternate, blend);
    room.charts.visible = frame.machine.phase === 'story' && [2, 5, 8].includes(frame.machine.stage);
    if (room.charts.visible) {
      room.chartMaterial.color.copy(alternate);
      room.charts.rotation.set(.35, motion ? time * .36 : .2, frame.machine.stage * .15);
    }
    if (motion) {
      room.orbit.rotation.y = time * .17;
      room.orbit.rotation.z = time * .037;
      room.satellite.position.set(.59 * Math.cos(time * .42), .30 * Math.sin(time * .42), .39 * Math.sin(time * .42));
      room.stars.rotation.y = .035 * Math.sin(time * .12);
      room.mat.material.opacity = .2 + .035 * Math.sin(time * 1.45);
    }
    machine.update(frame.machine, motion ? time : 0, delta);
    renderer.render(scene, camera);
    onProjected(project);
    if (first) onReady?.();
    first = false;
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    cancelAnimationFrame(frameId);
    onError();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    onError(true);
    frameId = requestAnimationFrame(loop);
  });
  frameId = requestAnimationFrame(loop);
  return { renderer, camera, scene, targets: machine.targets, project, dispose: () => { observer.disconnect(); cancelAnimationFrame(frameId); renderer.dispose(); } };
}
