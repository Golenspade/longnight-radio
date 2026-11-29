import * as THREE from 'three';

export const bays = [
  { code: 'POWER', tint: '#9ed26c', dark: '#547943', metal: '#ad6d37' },
  { code: 'RELAY', tint: '#8dbcf1', dark: '#4c6392', metal: '#b87e54' },
  { code: 'ARRAY', tint: '#80d1c1', dark: '#416e78', metal: '#8ba4af' },
];

const outline = new THREE.Shape();
outline.moveTo(-.51, -.13);
outline.bezierCurveTo(-.54, .035, -.47, .23, -.36, .32);
outline.bezierCurveTo(-.32, .42, -.31, .54, -.25, .53);
outline.bezierCurveTo(-.21, .53, -.15, .46, -.10, .423);
outline.bezierCurveTo(-.015, .45, .12, .437, .179, .412);
outline.bezierCurveTo(.25, .45, .31, .53, .35, .50);
outline.bezierCurveTo(.39, .475, .394, .401, .397, .337);
outline.bezierCurveTo(.51, .215, .55, .003, .49, -.13);
outline.bezierCurveTo(.55, -.23, .473, -.294, .397, -.294);
outline.bezierCurveTo(.38, -.40, .286, -.426, .219, -.377);
outline.bezierCurveTo(.157, -.469, .055, -.472, -.008, -.405);
outline.bezierCurveTo(-.072, -.472, -.18, -.448, -.214, -.384);
outline.bezierCurveTo(-.306, -.433, -.398, -.392, -.405, -.319);
outline.bezierCurveTo(-.492, -.319, -.555, -.25, -.51, -.13);
outline.closePath();

// Front and back use separate halves of the print so the face only appears on the front.
function makeShell() {
  const perimeter = outline.getSpacedPoints(88).slice(0, -1);
  const positions = [], normals = [], uvs = [], indices = [];
  const normal = new THREE.Vector3();
  const count = perimeter.length;
  for (const front of [true, false]) {
    const offset = positions.length / 3;
    for (let row = 0; row <= 14; row++) {
      const angle = row / 14 * Math.PI / 2;
      const radial = Math.max(.0001, Math.sin(angle));
      for (let col = 0; col < count; col++) {
        const x = perimeter[col].x * radial, y = perimeter[col].y * radial;
        const z = (front ? 1 : -1) * .394 * Math.cos(angle);
        positions.push(x, y, z);
        // The glaze is smooth across ear tips and the skirt despite their scalloped silhouette.
        normal.set(x / .53 ** 2, y / .49 ** 2, z / .394 ** 2).normalize();
        normals.push(normal.x, normal.y, normal.z);
        uvs.push((front ? 0 : .5) + (x / 1.18 + .5) * .5, y / 1.18 + .5);
        if (!row) continue;
        const a = offset + (row - 1) * count + col;
        const b = offset + (row - 1) * count + (col + 1) % count;
        if (front) indices.push(a, b, a + count, b, b + count, a + count);
        else indices.push(a, a + count, b, b, a + count, b + count);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

const shell = makeShell();
const bead = new THREE.SphereGeometry(1, 18, 12);
const ceramic = (color, metallic = 0) => new THREE.MeshStandardMaterial({ color, roughness: .43, metalness: metallic });
const ink = ceramic('#343f4d', .17);
const porcelain = ceramic('#f2efd6', .14);
const copper = ceramic('#e9a65c', .29);
const rubber = ceramic('#526171');
const softLight = new THREE.MeshBasicMaterial({ color: '#ffe8a6' });

function faceTexture(index) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext('2d');
  const spec = bays[index];
  const wash = c.createLinearGradient(0, 20, 0, 512);
  wash.addColorStop(0, '#e1f1cc');
  wash.addColorStop(.36, spec.tint);
  wash.addColorStop(.69, spec.tint);
  wash.addColorStop(1, '#e6efd0');
  c.fillStyle = wash;
  c.fillRect(0, 0, 1024, 512);
  // The printed collar continues around the seam with a fine stippled ceramic glaze.
  for (const offset of [0, 512]) {
    c.save(); c.translate(offset, 0);
    c.strokeStyle = spec.dark; c.lineWidth = 3;
    c.beginPath(); c.moveTo(9, 321); c.bezierCurveTo(163, 399, 346, 400, 500, 322); c.stroke();
    c.strokeStyle = '#f7ffe4'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(15, 332); c.bezierCurveTo(170, 408, 338, 409, 495, 333); c.stroke();
    for (let y = 381; y < 480; y += 12) {
      for (let x = (y % 24 ? 0 : 6); x < 512; x += 13) {
        c.fillStyle = '#ffffff6e';
        c.fillRect(x, y, 4, 4);
      }
    }
    c.restore();
  }
  for (const sign of [-1, 1]) {
    c.save(); c.translate(256 + sign * 108, 260); c.rotate(-sign * .22);
    const lens = c.createLinearGradient(0, -38, 0, 38);
    lens.addColorStop(0, spec.dark); lens.addColorStop(1, spec.tint);
    c.fillStyle = lens; c.strokeStyle = '#edf8dc'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(0, 0, 58, 38, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#fdffefb3'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.ellipse(-4, -2, 47, 28, 0, 3.7, 4.55); c.stroke();
    c.restore();
  }
  c.strokeStyle = '#37495a'; c.lineWidth = 6.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(237, 298);
  if (index === 0) { c.quadraticCurveTo(249, 312, 254, 298); c.quadraticCurveTo(268, 312, 277, 296); }
  else if (index === 1) { c.quadraticCurveTo(248, 312, 256, 299); c.quadraticCurveTo(265, 305, 274, 291); }
  else { c.quadraticCurveTo(251, 290, 255, 288); c.lineTo(269, 301); }
  c.stroke();
  c.fillStyle = '#f8ffe9a8';
  c.beginPath(); c.ellipse(176, 131, 42, 10, -.42, 0, Math.PI * 2); c.fill();
  if (index === 0) {
    c.fillStyle = '#f5edba'; c.strokeStyle = spec.dark; c.lineWidth = 3;
    c.beginPath(); c.moveTo(261, 131); c.lineTo(233, 183); c.lineTo(256, 180);
    c.lineTo(248, 212); c.lineTo(289, 161); c.lineTo(266, 164); c.lineTo(278, 129);
    c.closePath(); c.fill(); c.stroke();
  } else {
    for (const [x, y, r] of (index === 1 ? [[269, 162, 28], [225, 129, 10]] : [[259, 155, 20]])) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? r * .48 : r;
        const px = x + l * Math.cos(a), py = y + l * Math.sin(a);
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath(); c.fillStyle = '#e9f6e1'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = spec.dark; c.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

let shellGlaze;
function glaze() {
  if (shellGlaze) return shellGlaze;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const light = ctx.createRadialGradient(44, 30, 4, 60, 49, 84);
  light.addColorStop(0, '#ffffff');
  light.addColorStop(.50, '#f8faf8');
  light.addColorStop(.81, '#c4d2d6');
  light.addColorStop(1, '#a2bbbe');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 128, 128);
  shellGlaze = new THREE.CanvasTexture(canvas);
  shellGlaze.colorSpace = THREE.SRGBColorSpace;
  return shellGlaze;
}

function mesh(group, geometry, material, x = 0, y = 0, z = 0) {
  const obj = new THREE.Mesh(geometry, material);
  obj.position.set(x, y, z); group.add(obj);
  return obj;
}
function oval(group, mat, x, y, z, w, h, d) {
  const obj = mesh(group, bead, mat, x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}
function rod(group, mat, start, end, radius) {
  const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
  const dir = b.clone().sub(a);
  const obj = mesh(group, new THREE.CylinderGeometry(radius, radius, dir.length(), 12), mat);
  obj.position.copy(a).lerp(b, .5);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return obj;
}
function arc(group, mat, path, radius) {
  const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
  return mesh(group, new THREE.TubeGeometry(curve, 22, radius, 7, false), mat);
}

function powerUnit(actor) {
  // Clamp terminals are stacked insulating discs and copper contact pins.
  const carriage = new THREE.Group(); actor.add(carriage);
  for (const s of [-1, 1]) {
    const x = s * .435;
    rod(carriage, copper, [x, .12, -.04], [x, .58, -.04], .052);
    for (let i = 0; i < 3; i++) {
      mesh(carriage, new THREE.CylinderGeometry(.115, .101, .069, 20), i === 1 ? rubber : porcelain, x, .24 + .091 * i, -.04);
    }
    mesh(carriage, new THREE.CylinderGeometry(.079, .079, .07, 12), copper, x, .554, -.04);
  }
  arc(actor, copper, [[-.51, -.24, .02], [-.54, -.12, .15], [-.49, -.105, .24]], .039);
  return carriage;
}
function relayUnit(actor) {
  const relay = new THREE.Group(); actor.add(relay);
  arc(actor, ink, [[-.55, .06, -.05], [-.48, .39, -.10], [-.27, .60, -.11], [0, .65, -.1], [.33, .54, -.09], [.54, .16, -.04]], .051);
  arc(actor, copper, [[-.43, .40, -.10], [-.23, .59, -.1], [0, .62, -.1], [.27, .55, -.1]], .031);
  for (const s of [-1, 1]) {
    oval(actor, ink, s * .472, .013, .015, .122, .187, .159);
    oval(actor, copper, s * .514, .032, .061, .115, .137, .116);
    oval(actor, porcelain, s * .53, .037, .097, .091, .096, .094);
  }
  arc(relay, ink, [[.50, -.051, .086], [.50, -.19, .24], [.398, -.278, .315], [.224, -.280, .347]], .025);
  oval(relay, rubber, .206, -.278, .349, .09, .04, .045);
  return relay;
}
function arrayUnit(actor) {
  const dish = new THREE.Group();
  dish.position.set(.37, .46, .01);
  actor.add(dish);
  rod(actor, ink, [.23, .21, -.10], [.37, .46, .01], .062);
  const bowl = new THREE.LatheGeometry([new THREE.Vector2(.001, -.075), new THREE.Vector2(.13, -.054),
    new THREE.Vector2(.28, .049), new THREE.Vector2(.349, .133), new THREE.Vector2(.336, .162),
    new THREE.Vector2(.263, .099), new THREE.Vector2(.135, .008), new THREE.Vector2(.001, -.011)], 30);
  mesh(dish, bowl, ceramic('#8db8c6', .26));
  const rim = mesh(dish, new THREE.TorusGeometry(.342, .023, 8, 40), porcelain, 0, .151, 0);
  rim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    rod(dish, ink, [.32 * Math.cos(a), .141, .32 * Math.sin(a)], [0, .351, 0], .012);
  }
  rod(dish, copper, [0, -.01, 0], [0, .359, 0], .018);
  oval(dish, softLight, 0, .35, 0, .057, .046, .054);
  return dish;
}

const modules = [powerUnit, relayUnit, arrayUnit];
const proportions = [[1, .94, 1], [.99, 1.02, .94], [.93, 1.05, 1]];
export function createBayCat(index) {
  const group = new THREE.Group();
  group.name = bays[index].code;
  const actor = new THREE.Group(); group.add(actor);
  const color = ceramic(bays[index].metal, .27);
  const base = mesh(group, new THREE.CylinderGeometry(.39, .45, .105, 32), ink, 0, -.47, -.01);
  base.scale.z = .73;
  const trim = mesh(group, new THREE.CylinderGeometry(.383, .397, .041, 32), color, 0, -.409, -.01);
  trim.scale.z = .72;
  const body = mesh(actor, shell, new THREE.MeshMatcapMaterial({
    map: faceTexture(index), matcap: glaze(), toneMapped: false,
  }));
  body.scale.set(...proportions[index]);
  const attachment = modules[index](actor);
  const lamp = new THREE.MeshBasicMaterial({ color: bays[index].tint });
  oval(group, lamp, 0, -.465, .308, .111, .019, .014);

  function update(time, { active = false, open = false, completed = false, action = '', pulse = 0, fraction = 0 } = {}) {
    const wrong = action === 'wrong';
    const t = time || 0;
    const beat = time ? Math.sin(t * 2.6 + index) : 0;
    const bounce = time ? Math.sin((1 - pulse) * Math.PI * 2) * pulse : 0;
    const moving = active && open;
    actor.position.y = (open ? .061 : 0) + (moving ? beat * .015 : 0) + (wrong ? 0 : bounce * .095);
    actor.rotation.z = (index - 1) * -.042 + (wrong ? bounce * .22 : 0);
    actor.rotation.x = open ? -.052 : 0;
    if (index === 0) attachment.position.y = (moving ? .024 : -.018) + fraction * .044 + bounce * .046;
    if (index === 1) attachment.rotation.z = (open ? -.12 : .09) + fraction * -.1 + bounce * .23;
    if (index === 2) attachment.rotation.set(.76 + (open ? .15 : 0), moving ? .27 * beat : .13, -.37 + fraction * .17 + bounce * .24);
    lamp.color.set(wrong && pulse > 0 ? '#f78777' : completed ? '#eff18a' : active ? bays[index].tint : '#6e827f');
  }
  update(0);
  return { group, update };
}
