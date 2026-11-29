import * as THREE from 'three';

const ramp = new THREE.DataTexture(
  new Uint8Array([83, 83, 83, 255, 170, 170, 170, 255, 251, 251, 251, 255]), 3, 1,
);
ramp.minFilter = THREE.NearestFilter;
ramp.magFilter = THREE.NearestFilter;
ramp.generateMipmaps = false;
ramp.needsUpdate = true;

function cel(color, glow = 0.16) {
  return new THREE.MeshToonMaterial({ color, gradientMap: ramp, emissive: color, emissiveIntensity: glow });
}

const outline = new THREE.MeshBasicMaterial({ color: '#171814', side: THREE.BackSide });
const palette = {
  face: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  fur: cel('#2b2c2a', 0.25),
  furDark: cel('#1d1e21', 0.31),
  furLight: cel('#3c3d39', 0.20),
  coat: cel('#30312d', 0.22),
  coatLight: cel('#484940', 0.25),
  coatEdge: cel('#676854', 0.23),
  pants: cel('#252723', 0.23),
  leather: cel('#1c1e1b', 0.25),
  leatherShine: cel('#515346', 0.20),
  cloth: cel('#b7b8a4', 0.22),
  collar: cel('#d7d4b9', 0.22),
  tie: cel('#a0ab5d', 0.26),
  tieShadow: cel('#697442', 0.29),
  gold: cel('#d4da7b', 0.25),
  bronze: cel('#857c50', 0.24),
  limeEdge: cel('#909850', 0.26),
  lime: new THREE.MeshBasicMaterial({ color: '#d4da7b', toneMapped: false }),
  eye: new THREE.MeshBasicMaterial({ color: '#fcfdf8', toneMapped: false }),
};

const sphere = new THREE.SphereGeometry(1, 24, 16);
const radial = 36;

function mesh(parent, geometry, material, position = [0, 0, 0], contour = 0) {
  const figure = new THREE.Mesh(geometry, material);
  figure.position.set(...position);
  figure.castShadow = Boolean(contour);
  parent.add(figure);
  if (contour) {
    const stroke = new THREE.Mesh(geometry, outline);
    stroke.scale.setScalar(1 + contour);
    figure.add(stroke);
  }
  return figure;
}

function ellipsoid(parent, material, position, dimensions, contour = 0) {
  const figure = mesh(parent, sphere, material, position, contour);
  figure.scale.set(...dimensions);
  return figure;
}

function outlineShape(draw) {
  const shape = new THREE.Shape();
  draw(shape);
  shape.closePath();
  return shape;
}

function polygon(points) {
  return outlineShape(shape => {
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
  });
}

function plate(parent, shape, material, position, depth = 0.018, bevel = 0.005) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, curveSegments: 16, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel * 0.65, bevelSegments: 2,
  });
  geometry.translate(0, 0, -depth * 0.5);
  return mesh(parent, geometry, material, position);
}

function line(parent, points, material, radius = 0.006) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  return mesh(parent, new THREE.TubeGeometry(curve, Math.max(9, points.length * 3), radius, 6), material);
}

// Cross-sections use separate front and rear depths, keeping outlines shaped
// from the side as well as the front.
function loft(rings) {
  const vertices = [];
  const indices = [];
  const smoothRings = new THREE.CatmullRomCurve3(rings.map(([y, width, front]) => new THREE.Vector3(y, width, front)));
  const backs = new THREE.CatmullRomCurve3(rings.map(([y, , , rear]) => new THREE.Vector3(y, rear, 0)));
  const rows = (rings.length - 1) * 4;

  for (let row = 0; row <= rows; row += 1) {
    const point = smoothRings.getPoint(row / rows);
    const back = backs.getPoint(row / rows).y;
    for (let side = 0; side < radial; side += 1) {
      const angle = side * 2 * Math.PI / radial;
      const depth = Math.cos(angle) >= 0 ? point.z : back;
      vertices.push(Math.sin(angle) * Math.max(0.001, point.y), point.x, Math.cos(angle) * Math.max(0.001, depth));
      if (row > 0) {
        const current = row * radial + side;
        const next = row * radial + (side + 1) % radial;
        indices.push(current - radial, next - radial, current, next - radial, next, current);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// The ring follows a continuous cat-head silhouette. The back and the dark
// face roll away from the band as actual geometry, so it reads at an angle.
function sculptHead() {
  const contour = outlineShape(shape => {
    shape.moveTo(-0.436, 0.016);
    shape.bezierCurveTo(-0.419, 0.092, -0.419, 0.213, -0.392, 0.279);
    shape.quadraticCurveTo(-0.372, 0.324, -0.327, 0.313);
    shape.bezierCurveTo(-0.287, 0.306, -0.265, 0.264, -0.225, 0.250);
    shape.bezierCurveTo(-0.128, 0.237, 0.115, 0.253, 0.229, 0.252);
    shape.bezierCurveTo(0.273, 0.268, 0.294, 0.314, 0.332, 0.333);
    shape.quadraticCurveTo(0.377, 0.345, 0.397, 0.290);
    shape.bezierCurveTo(0.425, 0.228, 0.453, 0.155, 0.469, 0.073);
    shape.bezierCurveTo(0.523, -0.086, 0.459, -0.227, 0.335, -0.302);
    shape.bezierCurveTo(0.230, -0.368, 0.022, -0.390, -0.152, -0.361);
    shape.bezierCurveTo(-0.352, -0.325, -0.449, -0.215, -0.461, -0.095);
    shape.quadraticCurveTo(-0.469, -0.037, -0.436, 0.016);
  });
  const sides = 88;
  const points = contour.getSpacedPoints(sides).slice(0, -1);
  const clockwise = THREE.ShapeUtils.isClockWise(points);
  const rings = [
    [-0.272, 0.001, 0], [-0.265, 0.32, 0], [-0.239, 0.61, 0],
    [-0.196, 0.79, 0], [-0.141, 0.92, 0], [-0.080, 0.992, 0],
    [-0.013, 1.000, 0], [0.058, 0.998, 1], [0.107, 0.993, 1],
    [0.135, 0.978, 2], [0.166, 0.941, 2], [0.188, 0.886, 2],
    [0.206, 0.865, 1], [0.225, 0.839, 3], [0.252, 0.727, 3],
    [0.272, 0.551, 3], [0.283, 0.314, 3], [0.288, 0.001, 3],
  ];
  const positions = [];
  const colors = [];
  const indices = [];
  const geometry = new THREE.BufferGeometry();
  const shaded = new THREE.Color('#272823');
  const lit = new THREE.Color('#3b3a36');
  const color = new THREE.Color();

  for (const [ring, [z, scale, surface]] of rings.entries()) {
    for (const p of points) {
      const x = p.x * scale;
      const y = p.y * scale;
      positions.push(x, y, z);
      const light = THREE.MathUtils.smoothstep(y - x * 0.14, -0.34, 0.28);
      color.copy(shaded).lerp(lit, light);
      colors.push(color.r, color.g, color.b);
    }
    if (ring === 0) continue;
    const start = indices.length;
    for (let side = 0; side < sides; side += 1) {
      const outer = ring * sides + side;
      const next = ring * sides + (side + 1) % sides;
      const previous = outer - sides;
      const previousNext = next - sides;
      if (clockwise) indices.push(previous, outer, previousNext, outer, next, previousNext);
      else indices.push(previous, previousNext, outer, outer, previousNext, next);
    }
    const last = geometry.groups.at(-1);
    if (last?.materialIndex === surface) last.count += indices.length - start;
    else geometry.addGroup(start, indices.length - start, surface);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildHead(parent) {
  const head = new THREE.Group();
  head.position.set(0, 1.893, 0.027);
  parent.add(head);
  mesh(head, sculptHead(), [palette.furDark, palette.limeEdge, palette.lime, palette.face], [0, 0, 0], 0.023);
  const eyes = [-1, 1].map(side => {
    const socket = new THREE.Group();
    socket.position.set(side * 0.158, -0.074, 0.276);
    socket.rotation.set(-0.09, side * 0.16, -side * 0.62);
    head.add(socket);
    return ellipsoid(socket, palette.eye, [0, 0, 0], [0.078, 0.099, 0.036]);
  });
  return { head, eyes };
}

function buildJacket(parent) {
  const torso = new THREE.Group();
  torso.position.y = 1.145;
  parent.add(torso);

  mesh(torso, loft([
    [-0.354, 0.242, 0.128, 0.136], [-0.303, 0.247, 0.171, 0.168],
    [-0.151, 0.218, 0.180, 0.158], [0.045, 0.256, 0.202, 0.170],
    [0.190, 0.301, 0.209, 0.180], [0.286, 0.293, 0.183, 0.163],
    [0.327, 0.203, 0.137, 0.121], [0.355, 0.087, 0.087, 0.076],
  ]), palette.coat, [0, 0, 0], 0.031);

  ellipsoid(torso, palette.furDark, [0, 0.351, 0.009], [0.114, 0.118, 0.099], 0.05);
  ellipsoid(torso, palette.cloth, [0, 0.337, 0.006], [0.132, 0.049, 0.119]);
  const shirt = polygon([[-0.139, 0.319], [0.139, 0.319], [0.111, 0.177], [0.006, -0.154], [-0.108, 0.173]]);
  plate(torso, shirt, palette.cloth, [0, 0, 0.195], 0.024, 0.016);
  for (const side of [-1, 1]) {
    const lapel = new THREE.Group();
    lapel.scale.x = side;
    torso.add(lapel);
    const flap = polygon([[0.139, 0.313], [0.250, 0.221], [0.170, 0.165], [0.217, 0.100], [0.043, -0.162], [0.003, -0.191], [0.092, 0.084]]);
    const turned = plate(lapel, flap, palette.coatLight, [0, 0, 0.207], 0.037, 0.012);
    turned.rotation.y = 0.16;
    line(lapel, [[0.142, 0.308, 0.218], [0.090, 0.107, 0.223], [0.047, -0.072, 0.231], [0.004, -0.190, 0.229]], palette.coatEdge, 0.0065);
    plate(lapel, polygon([[0.023, 0.279], [0.119, 0.332], [0.118, 0.243], [0.056, 0.181]]), palette.collar, [0, 0, 0.225], 0.018, 0.006);
    line(lapel, [[0.229, -0.094, 0.149], [0.141, -0.103, 0.187], [0.092, -0.104, 0.192]], palette.leather, 0.008);
    line(lapel, [[0.227, -0.101, 0.145], [0.141, -0.111, 0.185], [0.092, -0.113, 0.191]], palette.coatLight, 0.004);
  }

  const tie = polygon([[-0.028, 0.206], [0.030, 0.206], [0.039, -0.078], [0.002, -0.127], [-0.039, -0.084]]);
  plate(torso, tie, palette.tie, [0, 0, 0.239], 0.019, 0.006);
  plate(torso, polygon([[-0.045, 0.245], [-0.024, 0.277], [0.024, 0.277], [0.044, 0.245], [0.028, 0.205], [-0.025, 0.205]]), palette.tieShadow, [0, 0, 0.243], 0.026, 0.004);
  line(torso, [[-0.031, 0.049, 0.258], [0, 0.052, 0.260], [0.035, 0.056, 0.258]], palette.gold, 0.006);
  line(torso, [[0.002, -0.185, 0.214], [0.010, -0.262, 0.195], [0.015, -0.341, 0.150]], palette.leather, 0.006);
  for (const [y, z] of [[-0.200, 0.214], [-0.279, 0.181]]) {
    ellipsoid(torso, palette.bronze, [0.022, y, z], [0.018, 0.018, 0.009]);
    ellipsoid(torso, palette.gold, [0.022, y, z + 0.006], [0.010, 0.010, 0.005]);
  }

  const pin = new THREE.Group();
  pin.position.set(-0.172, 0.151, 0.225);
  pin.rotation.y = -0.21;
  torso.add(pin);
  plate(pin, polygon([[0, 0.041], [0.012, 0.013], [0.036, 0], [0.012, -0.012], [0, -0.030], [-0.012, -0.012], [-0.036, 0], [-0.012, 0.013]]), palette.gold, [0, 0, 0], 0.010, 0.002);
  line(pin, [[-0.038, -0.022, 0.002], [-0.022, -0.029, 0.004], [0.013, -0.018, 0.005], [0.038, 0.015, 0.002]], palette.bronze, 0.005);
  return torso;
}

function buildArm(torso, side) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.298, 0.248, -0.012);
  torso.add(shoulder);
  mesh(shoulder, loft([
    [-0.278, 0.077, 0.077, 0.069], [-0.232, 0.087, 0.077, 0.078],
    [-0.087, 0.103, 0.096, 0.086], [0.004, 0.104, 0.102, 0.086],
    [0.058, 0.073, 0.064, 0.052], [0.072, 0.004, 0.004, 0.004],
  ]), palette.coat, [0, 0, 0], 0.040);
  line(shoulder, [[side * 0.063, -0.219, 0.056], [side * 0.090, -0.102, 0.057], [side * 0.088, 0.005, 0.060]], palette.coatLight, 0.0055);

  const elbow = new THREE.Group();
  elbow.position.y = -0.247;
  shoulder.add(elbow);
  mesh(elbow, loft([
    [-0.214, 0.065, 0.057, 0.057], [-0.175, 0.071, 0.065, 0.067],
    [-0.047, 0.078, 0.072, 0.076], [0.011, 0.075, 0.068, 0.072], [0.039, 0.047, 0.047, 0.048],
  ]), palette.coatLight, [0, 0, 0], 0.032);
  ellipsoid(elbow, palette.cloth, [0, -0.209, 0], [0.061, 0.034, 0.054], 0.04);
  for (const y of [-0.151, -0.176]) {
    ellipsoid(elbow, palette.gold, [side * 0.043, y, 0.054], [0.010, 0.011, 0.008]);
  }

  const palm = new THREE.Group();
  palm.position.set(0, -0.266, 0.016);
  elbow.add(palm);
  ellipsoid(palm, palette.furDark, [0, 0, 0], [0.060, 0.083, 0.050], 0.055);
  ellipsoid(palm, palette.fur, [-side * 0.045, 0.014, 0.010], [0.028, 0.047, 0.033], 0.05).rotation.z = -side * 0.23;
  line(palm, [[0.024, -0.064, 0.024], [0.022, -0.046, 0.043], [0.021, -0.034, 0.046]], palette.furLight, 0.004);
  line(palm, [[-0.001, -0.069, 0.026], [-0.003, -0.048, 0.045], [-0.006, -0.037, 0.047]], palette.furLight, 0.004);
  return { shoulder, elbow, palm };
}

function buildLeg(parent, side) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.113, 0.858, -0.004);
  parent.add(hip);
  mesh(hip, loft([
    [-0.357, 0.077, 0.073, 0.069], [-0.305, 0.078, 0.082, 0.076],
    [-0.165, 0.090, 0.091, 0.083], [-0.052, 0.104, 0.114, 0.103],
    [0.053, 0.110, 0.119, 0.110], [0.070, 0.082, 0.080, 0.081],
  ]), palette.pants, [0, 0, 0], 0.028);
  line(hip, [[side * 0.01, -0.052, 0.113], [side * 0.008, -0.171, 0.092], [0, -0.285, 0.083]], palette.coatLight, 0.0045);

  const knee = new THREE.Group();
  knee.position.y = -0.324;
  hip.add(knee);
  mesh(knee, loft([
    [-0.399, 0.057, 0.062, 0.066], [-0.329, 0.064, 0.067, 0.073],
    [-0.191, 0.070, 0.071, 0.077], [-0.061, 0.076, 0.077, 0.079],
    [0.018, 0.078, 0.078, 0.073], [0.041, 0.059, 0.061, 0.058],
  ]), palette.pants, [0, 0, 0], 0.030);
  line(knee, [[0, -0.075, 0.075], [0, -0.220, 0.071], [0, -0.315, 0.069]], palette.coatLight, 0.0035);

  const shoe = new THREE.Group();
  shoe.position.set(0, -0.462, 0.033);
  shoe.rotation.y = side * 0.092;
  knee.add(shoe);
  mesh(shoe, loft([
    [-0.050, 0.083, 0.161, 0.103], [-0.031, 0.090, 0.171, 0.109],
    [-0.010, 0.090, 0.170, 0.110], [0.003, 0.082, 0.158, 0.104],
  ]), palette.leatherShine, [0, 0, 0]);
  mesh(shoe, loft([
    [-0.026, 0.083, 0.160, 0.103], [0.006, 0.084, 0.159, 0.101],
    [0.035, 0.076, 0.141, 0.094], [0.064, 0.068, 0.098, 0.092],
    [0.124, 0.064, 0.043, 0.085], [0.146, 0.046, 0.037, 0.066],
  ]), palette.leather, [0, 0, 0], 0.030);
  line(shoe, [[-0.069, 0.023, 0.084], [-0.036, 0.035, 0.124], [0.015, 0.036, 0.134], [0.062, 0.026, 0.098]], palette.leatherShine, 0.006);
  line(shoe, [[-0.047, 0.075, 0.073], [0.007, 0.073, 0.082], [0.048, 0.063, 0.063]], palette.bronze, 0.008);
  return { hip, knee, shoe };
}

function buildTail(parent) {
  const tail = new THREE.Group();
  tail.position.set(0.04, 0.874, -0.153);
  parent.add(tail);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.151, -0.115, -0.108),
    new THREE.Vector3(0.396, -0.157, -0.099), new THREE.Vector3(0.588, -0.049, -0.058),
    new THREE.Vector3(0.671, 0.144, -0.003), new THREE.Vector3(0.601, 0.303, 0.015),
    new THREE.Vector3(0.481, 0.338, 0.031),
  ]);
  const length = 44;
  const sides = 12;
  const frames = curve.computeFrenetFrames(length, false);
  const vertices = [];
  const indices = [];
  for (let step = 0; step <= length; step += 1) {
    const t = step / length;
    const origin = curve.getPointAt(t);
    const taper = Math.min(1, (1 - t) * 5 + 0.015);
    const width = (0.064 + 0.030 * Math.sin(t * Math.PI)) * taper;
    for (let side = 0; side < sides; side += 1) {
      const angle = side / sides * 2 * Math.PI;
      const point = origin.clone()
        .addScaledVector(frames.normals[step], Math.cos(angle) * width)
        .addScaledVector(frames.binormals[step], Math.sin(angle) * width);
      vertices.push(point.x, point.y, point.z);
      if (step > 0) {
        const next = step * sides + (side + 1) % sides;
        const current = step * sides + side;
        indices.push(current, current - sides, next - sides, current, next - sides, next);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(tail, geometry, palette.furDark, [0, 0, 0], 0.019);
  return tail;
}

const blend = (value, target, amount) => THREE.MathUtils.lerp(value, target, amount);

export function createCat({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  group.name = '值班猫';
  const body = new THREE.Group();
  group.add(body);
  const torso = buildJacket(body);
  const arms = [-1, 1].map(side => buildArm(torso, side));
  const legs = [-1, 1].map(side => buildLeg(body, side));
  const tail = buildTail(body);
  const face = buildHead(body);
  let activity = 0;
  let speech = 0;
  let attention = 0;

  function update(delta, time, mood = 'idle') {
    const move = mood === 'enter' || mood === 'exit';
    const relax = 1 - Math.exp(-7 * Math.min(Math.max(delta, 0), 0.2));
    const t = Number.isFinite(time) ? time : 0;
    const slow = reducedMotion ? 0 : t;
    activity = blend(activity, move && !reducedMotion ? 1 : 0, relax);
    speech = blend(speech, mood === 'talk' ? 1 : 0, relax);
    attention = blend(attention, mood === 'listen' ? 1 : 0, relax);
    const walk = Math.sin(slow * 9.8) * activity;
    const breath = Math.sin(slow * 2.4);
    body.position.y = 0.006 * breath + activity * (0.009 + 0.027 * Math.abs(walk));
    torso.rotation.y = 0.11 * walk + 0.015 * Math.sin(slow * 1.4);
    torso.rotation.z = 0.027 * walk;
    face.head.rotation.z = -0.045 + 0.023 * breath + speech * 0.036 * Math.sin(slow * 3.2) - 0.085 * attention;
    face.head.rotation.x = -0.01 + 0.024 * Math.sin(slow * 2.1) + 0.035 * speech;
    face.head.rotation.y = 0.035 * Math.sin(slow * 1.7) - 0.08 * walk;
    tail.rotation.z = 0.06 * Math.sin(slow * 2.4) + 0.18 * walk + 0.15 * attention;
    tail.rotation.y = 0.17 * Math.sin(slow * 2) + 0.06 * walk;

    for (let index = 0; index < 2; index += 1) {
      const side = index ? 1 : -1;
      const gesture = index === 1 ? speech : speech * 0.13;
      const { shoulder, elbow, palm } = arms[index];
      shoulder.rotation.z = side * (0.12 + gesture * (0.49 + 0.11 * Math.sin(slow * 4)));
      shoulder.rotation.x = -0.14 + side * walk * 0.40 - gesture * 0.54;
      elbow.rotation.x = -0.11 - gesture * (0.77 + 0.16 * Math.sin(slow * 5.8));
      elbow.rotation.y = side * gesture * 0.35;
      palm.rotation.z = -side * gesture * (0.14 + Math.sin(slow * 4) * 0.12);

      const { hip, knee } = legs[index];
      hip.rotation.x = side * -walk * 0.43;
      hip.rotation.z = side * 0.035;
      knee.rotation.x = Math.max(0, walk * side) * 0.54;
    }

    const blink = reducedMotion ? 1 : Math.min(1, Math.abs((slow + 0.72) % 4.61 - 4.36) / 0.12);
    for (const eye of face.eyes) eye.scale.y = 0.099 * (0.08 + blink * 0.92);

  }

  update(0, 0);
  return { group, update };
}
