import * as THREE from 'three';

const shape = new THREE.Shape();
shape.moveTo(-.468, -.069);
shape.bezierCurveTo(-.483, .046, -.441, .176, -.351, .263);
shape.bezierCurveTo(-.331, .311, -.322, .370, -.292, .390);
shape.bezierCurveTo(-.264, .411, -.223, .366, -.174, .342);
shape.bezierCurveTo(-.085, .374, .093, .370, .206, .342);
shape.bezierCurveTo(.254, .365, .288, .422, .319, .397);
shape.bezierCurveTo(.348, .376, .353, .329, .363, .289);
shape.bezierCurveTo(.429, .243, .467, .131, .470, .016);
shape.bezierCurveTo(.467, -.087, .432, -.157, .402, -.199);
shape.bezierCurveTo(.480, -.233, .450, -.311, .373, -.310);
shape.bezierCurveTo(.366, -.358, .302, -.380, .252, -.346);
shape.bezierCurveTo(.229, -.411, .163, -.424, .102, -.386);
shape.bezierCurveTo(.075, -.451, -.014, -.465, -.058, -.405);
shape.bezierCurveTo(-.100, -.449, -.179, -.428, -.204, -.375);
shape.bezierCurveTo(-.255, -.401, -.325, -.375, -.332, -.319);
shape.bezierCurveTo(-.404, -.333, -.457, -.279, -.416, -.233);
shape.bezierCurveTo(-.459, -.191, -.474, -.126, -.468, -.069);
shape.closePath();

const outline = shape.getSpacedPoints(96).slice(0, -1);
const depth = .345;
const tau = Math.PI * 2;
const catGeometry = jellyGeometry();
const bubbleGeometry = new THREE.SphereGeometry(.548, 48, 32);
const beadGeometry = new THREE.SphereGeometry(1, 12, 10);

const blueTheme = {
  low: '#2464a3', mid: '#83b2ec', lit: '#cbdfff', trim: '#c2eefa',
  edge: '#d5f5ff', inset: '#6598cf', mouth: '#275173', star: '#4e8fd2',
};
const greenTheme = {
  low: '#4d912d', mid: '#92d564', lit: '#e0f8bd', trim: '#d9fac5',
  edge: '#f3ffdf', inset: '#7ab35c', mouth: '#45692c', star: '#74b649',
};

function jellyGeometry() {
  const points = [];
  const faces = [];
  const sides = outline.length;
  const rows = 26;
  const clockwise = THREE.ShapeUtils.isClockWise(outline);

  for (let row = 0; row <= rows; row += 1) {
    const angle = Math.PI * row / rows;
    const radius = Math.max(.001, Math.sin(angle));
    for (const [index, vertex] of outline.entries()) {
      points.push(vertex.x * radius, vertex.y * radius, -Math.cos(angle) * depth);
      if (!row) continue;

      const prev = (row - 1) * sides + index;
      const prevNext = (row - 1) * sides + (index + 1) % sides;
      const current = prev + sides;
      const currentNext = prevNext + sides;
      if (clockwise) faces.push(prev, current, prevNext, current, currentNext, prevNext);
      else faces.push(prev, prevNext, current, current, prevNext, currentNext);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

const surfaceVertex = `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vLocal = position;
    vec4 eyePoint = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = -eyePoint.xyz;
    gl_Position = projectionMatrix * eyePoint;
  }
`;

function jellyMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      low: { value: new THREE.Color(theme.low) },
      mid: { value: new THREE.Color(theme.mid) },
      lit: { value: new THREE.Color(theme.lit) },
      edge: { value: new THREE.Color(theme.edge) },
    },
    vertexShader: surfaceVertex,
    fragmentShader: `
      uniform vec3 low;
      uniform vec3 mid;
      uniform vec3 lit;
      uniform vec3 edge;
      varying vec3 vLocal;
      varying vec3 vNormal;
      varying vec3 vView;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vView);
        float rim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 2.6);
        float top = smoothstep(-.02, .41, vLocal.y);
        float bottom = 1.0 - smoothstep(-.40, -.10, vLocal.y);
        float light = dot(n, normalize(vec3(-.5, .7, .9))) * .5 + .5;
        vec3 core = mix(low, mid, .55 + light * .38);
        core = mix(core, lit, .41 * top + .74 * bottom);
        float gleam = 1.0 - smoothstep(.52, 1.0, length((vLocal.xy - vec2(-.115, .263)) / vec2(.255, .085)));
        core = mix(core, edge, gleam * .47 + rim * .46);
        float skirt = 1.0 - smoothstep(-.31, -.21, vLocal.y);
        float pixels = sin((vLocal.x + vLocal.y) * 90.0) * sin((vLocal.x - vLocal.y) * 90.0);
        core = mix(core, edge, .16 * skirt * smoothstep(.1, .75, pixels));
        gl_FragColor = vec4(core, 1.0);
        #include <colorspace_fragment>
      }
    `,
    toneMapped: false,
  });
}

function bubbleMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      tint: { value: new THREE.Color(theme.mid) },
      edge: { value: new THREE.Color(theme.edge) },
    },
    vertexShader: surfaceVertex,
    fragmentShader: `
      uniform vec3 tint;
      uniform vec3 edge;
      varying vec3 vLocal;
      varying vec3 vNormal;
      varying vec3 vView;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vView);
        float brim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 3.0);
        float highlight = pow(max(dot(n, normalize(vec3(-.43, .58, .80))), 0.0), 40.0);
        float glow = pow(max(dot(n, normalize(vec3(.48, -.71, .52))), 0.0), 15.0);
        float presence = .026 + .67 * brim + .25 * highlight + .11 * glow;
        vec3 wash = mix(tint, edge, .35 + .6 * max(brim, highlight));
        gl_FragColor = vec4(wash, presence);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

function flat(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, toneMapped: false });
}

function put(parent, geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}

function addBead(parent, material, x, y, z, rx, ry, rz) {
  const mesh = put(parent, beadGeometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(rx, ry, rz);
  return mesh;
}

// The ray against the same silhouette that makes the body lets the face
// details sit flush on the front instead of hovering above its curved sides.
function frontAt(x, y) {
  const length = Math.hypot(x, y);
  if (length < .0001) return depth;
  const dx = x / length;
  const dy = y / length;
  let border = Infinity;
  for (let i = 0; i < outline.length; i += 1) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < .000001) continue;
    const t = (a.x * ey - a.y * ex) / den;
    const u = (a.x * dy - a.y * dx) / den;
    if (t > 0 && u >= 0 && u <= 1) border = Math.min(t, border);
  }
  const radius = Math.min(1, length / border);
  return depth * Math.sqrt(1 - radius * radius);
}

function ellipse(cx, cy, rx, ry, tilt, count = 42) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * tau / count;
    const x = Math.cos(angle) * rx;
    const y = Math.sin(angle) * ry;
    return new THREE.Vector2(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt));
  });
}

function star(cx, cy, radius) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + i * tau / 10;
    const r = radius * (i % 2 ? .56 : 1);
    return new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });
}

function facePatch(parent, rim, material, offset = .0035) {
  const points = [];
  const indices = [];
  const center = rim.reduce((acc, point) => acc.add(point), new THREE.Vector2()).divideScalar(rim.length);
  const layers = 7;
  const winding = THREE.ShapeUtils.isClockWise(rim);
  for (let row = 0; row <= layers; row += 1) {
    for (let i = 0; i < rim.length; i += 1) {
      const { x, y } = center.clone().lerp(rim[i], Math.max(.001, row / layers));
      points.push(x, y, frontAt(x, y) + offset);
      if (!row) continue;
      const prev = (row - 1) * rim.length + i;
      const prevNext = (row - 1) * rim.length + (i + 1) % rim.length;
      const current = prev + rim.length;
      const currentNext = prevNext + rim.length;
      if (winding) indices.push(prev, prevNext, current, current, prevNext, currentNext);
      else indices.push(prev, current, prevNext, current, currentNext, prevNext);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  if (material.isShaderMaterial) {
    const bounds = new THREE.Box2().setFromPoints(rim);
    const size = bounds.getSize(new THREE.Vector2());
    const uv = [];
    for (let i = 0; i < points.length; i += 3) {
      uv.push((points[i] - bounds.min.x) / size.x, (points[i + 1] - bounds.min.y) / size.y);
    }
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  }
  geometry.setIndex(indices);
  return put(parent, geometry, material);
}

function tube(parent, points, material, thickness = .006, closed = false, curveType = 'centripetal') {
  const curve = new THREE.CatmullRomCurve3(points, closed, curveType, .35);
  return put(parent, new THREE.TubeGeometry(curve, Math.max(22, points.length * 2), thickness, 6, closed), material);
}

function faceLine(parent, points, material, thickness, closed = false, offset = .0065) {
  return tube(parent, points.map(point => {
    const [x, y] = point;
    return new THREE.Vector3(x, y, frontAt(x, y) + offset);
  }), material, thickness, closed);
}

function glassShine(parent, material, endpoints, thickness) {
  const points = endpoints.map(([x, y]) => new THREE.Vector3(x, y, Math.sqrt(.548 ** 2 - x * x - y * y) + .007));
  tube(parent, points, material, thickness);
}

function addAttire(parent, theme) {
  const tie = flat('#204159');
  const collar = flat(theme.edge);
  for (const sign of [-1, 1]) {
    const bow = [[.009, -.291], [.061, -.265], [.057, -.319]].map(([x, y]) => new THREE.Vector2(x * sign, y));
    facePatch(parent, bow, tie, .010);
    faceLine(parent, [[sign * .018, -.289], [sign * .043, -.277]], collar, .003, false, .013);
  }
  const lapelPin = star(.071, -.283, .013);
  facePatch(parent, lapelPin, flat('#e8f2b6'), .013);
  addBead(parent, tie, 0, -.293, frontAt(0, -.293) + .008, .013, .015, .009);
}

function expressiveEyes(actor, blue) {
  const look = { value: new THREE.Vector2() };
  const opening = { value: 1 };
  const surface = new THREE.ShaderMaterial({
    uniforms: {
      look, opening,
      irisTop: { value: new THREE.Color(blue ? '#304a8a' : '#35694d') },
      irisBottom: { value: new THREE.Color(blue ? '#b4f6fd' : '#cdf27f') },
      rim: { value: new THREE.Color(blue ? '#23395e' : '#315b32') },
    },
    vertexShader: `
      varying vec2 faceUv;
      void main() {
        faceUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 look;
      uniform float opening;
      uniform vec3 irisTop;
      uniform vec3 irisBottom;
      uniform vec3 rim;
      varying vec2 faceUv;

      void main() {
        vec2 p = faceUv * 2.0 - 1.0;
        float edge = length(vec2(p.x, p.y / opening));
        if (edge > 1.01) discard;
        vec2 eye = vec2(p.x, p.y / opening);
        vec2 q = eye - look;
        float iris = length(q / vec2(.66, .91));
        float band = smoothstep(-.82, .72, q.y);
        vec3 cream = mix(irisBottom, vec3(.94, 1.0, .93), .35 + .58 * (1.0 - smoothstep(-.73, .85, eye.y)));
        vec3 tint = mix(irisBottom, irisTop, band);
        tint *= .96 + .07 * sin(atan(q.y, q.x) * 21.0) * smoothstep(.42, .83, iris);
        tint = mix(tint, rim, smoothstep(.76, .99, iris) * .63);
        float pupil = length((q - vec2(0.0, .11)) / vec2(.24, .43));
        tint = mix(tint, vec3(.018, .053, .041), 1.0 - smoothstep(.89, 1.01, pupil));
        vec3 color = mix(cream, tint, 1.0 - smoothstep(.96, 1.02, iris));
        float mainSpark = length((q - vec2(-.24, .32)) / vec2(.21, .22));
        float secondSpark = length((q - vec2(.25, -.38)) / vec2(.10, .093));
        color = mix(color, vec3(.97, 1.0, .95), 1.0 - smoothstep(.78, 1.02, min(mainSpark, secondSpark)));
        color = mix(color, rim, smoothstep(.82, 1.0, edge) * (.62 + .33 * max(eye.y, 0.0)));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
    toneMapped: false,
  });
  const liner = flat(blue ? '#23395e' : '#315b32');
  for (const sign of [-1, 1]) {
    const aperture = ellipse(sign * .207, -.004, .143, .124, sign * .16);
    facePatch(actor, aperture, surface, .008);
    faceLine(actor, [[sign * .347, .015], [sign * .309, .080], [sign * .251, .120],
      [sign * .198, .121], [sign * .131, .097], [sign * .082, .046]], liner, .009, false, .013);
    faceLine(actor, [[sign * .317, .061], [sign * .347, .080], [sign * .356, .097]], liner, .005, false, .012);
  }
  return { look, opening };
}

function observerAntennae(parent, theme) {
  const insulation = flat('#476f50');
  const rod = flat('#90b965');
  const solder = flat('#6c9fae');
  for (const [side, height] of [[-1, .638], [1, .708]]) {
    addBead(parent, insulation, side * .237, .400, .049, .049, .031, .043);
    addBead(parent, solder, side * .238, .420, .049, .033, .025, .032);
    const stem = [[side * .240, .423, .052], [side * .260, .484, .052], [side * .284, .556, .052],
      [side * .334, height - .044, .062], [side * .360, height, .069]];
    tube(parent, stem.map(point => new THREE.Vector3(...point)), rod, .012);
    tube(parent, stem.slice(1, 3).map(point => new THREE.Vector3(...point)), insulation, .018);
  }
  const starTip = new THREE.Shape(star(-.360, .638, .056));
  const metal = new THREE.ExtrudeGeometry(starTip, { steps: 1, depth: .017, bevelEnabled: true,
    bevelThickness: .005, bevelSize: .005, bevelSegments: 2 });
  put(parent, metal, flat('#ffcf6b')).position.z = .063;
  addBead(parent, flat('#fff1a9'), -.37, .649, .086, .018, .018, .004);
  addBead(parent, flat('#96d86d'), .371, .719, .071, .030, .054, .015).rotation.z = -.82;
  tube(parent, [[.341, .692, .084], [.366, .710, .085], [.393, .736, .083]]
    .map(point => new THREE.Vector3(...point)), flat(theme.trim), .0025);
}

function makeOrb(theme, leading, { attire = leading, goggles = false, orbital = true, observer = false, animatedEyes = observer } = {}) {
  const group = new THREE.Group();
  const actor = new THREE.Group();
  group.add(actor);
  put(actor, catGeometry, jellyMaterial(theme));

  const eyes = animatedEyes ? expressiveEyes(actor, leading) : null;
  const silver = flat(theme.trim, .86);
  const lens = flat(theme.inset, .43);
  for (const sign of [-1, 1]) {
    const aperture = ellipse(sign * .226, -.032, .139, .087, sign * .21);
    if (!eyes) {
      facePatch(actor, aperture, lens);
      faceLine(actor, aperture, silver, .0055, true);
    }
    if (goggles) {
      const goggleY = animatedEyes ? .222 : -.030;
      const housing = ellipse(sign * .203, goggleY, animatedEyes ? .111 : .152, animatedEyes ? .075 : .101, sign * .17);
      facePatch(actor, housing, flat('#446888', .64), .010);
      faceLine(actor, housing, flat('#22394d'), .022, true, .014);
      faceLine(actor, housing, flat('#ffcf7b'), .0095, true, .030);
      faceLine(actor, [[sign * .272, goggleY + .023], [sign * .233, goggleY + .041], [sign * .193, goggleY + .039]],
        flat('#d1faff', .76), .005, false, .032);
    }
  }
  if (goggles) {
    const bridge = animatedEyes ? .222 : -.040;
    faceLine(actor, [[-.090, bridge], [0, bridge + .009], [.090, bridge]], flat('#d49952'), .014, false, .028);
  }

  const mouth = flat(theme.mouth);
  if (leading) {
    faceLine(actor, [[-.039, -.119], [-.021, -.129], [-.004, -.119], [.005, -.108], [.022, -.113], [.038, -.104], [.041, -.090]], mouth, .0075);
    const mainStar = star(.064, .132, .106);
    facePatch(actor, mainStar, flat(theme.star, .65));
    faceLine(actor, mainStar, flat(theme.trim, .58), .0045, true);
    const gleam = star(-.090, .245, .047);
    facePatch(actor, gleam, flat(theme.star, .51));
    faceLine(actor, gleam, flat(theme.edge), .005, true);
    if (attire) addAttire(actor, theme);
  } else {
    faceLine(actor, [[-.019, -.103], [.002, -.088], [.030, -.108]], mouth, .0065);
  }
  if (observer) {
    observerAntennae(actor, theme);
    const blush = flat('#e2ec97', .80);
    for (const side of [-1, 1]) {
      facePatch(actor, ellipse(side * .28, -.146, .067, .028, side * .14), blush, .005);
      for (let detail = 0; detail < 3; detail += 1) {
        const x = side * (.245 + detail * .028);
        faceLine(actor, [[x - .011, -.158], [x + .003, -.138]], flat('#b4d880'), .0035, false, .009);
      }
    }
  }

  const band = Array.from({ length: 52 }, (_, i) => {
    const angle = i * tau / 52;
    return new THREE.Vector3(.414 * Math.cos(angle), -.222 + Math.sin(angle) * .028, .291 * Math.sin(angle));
  });
  tube(actor, band, flat(theme.trim, .67), .007, true);

  const bubble = put(group, bubbleGeometry, bubbleMaterial(theme));
  bubble.renderOrder = 4;
  const shine = flat(theme.edge, .85);
  glassShine(group, shine, [[-.442, .226], [-.411, .275], [-.373, .318], [-.323, .365], [-.263, .398]], .012);
  glassShine(group, shine, [[.323, -.347], [.365, -.322], [.400, -.289]], .008);
  addBead(group, shine, -.481, .17, .21, .012, .012, .012);

  const belt = new THREE.Group();
  belt.visible = orbital;
  belt.rotation.set(-.37, .33, leading ? -.27 : .34);
  group.add(belt);
  const orbit = put(belt, new THREE.TorusGeometry(.597, .014, 8, 92), flat(theme.trim, .81));
  orbit.scale.set(1.07, .26, 1);
  const spark = addBead(belt, flat(theme.edge), -.595, 0, .012, .024, .022, .023);
  return {
    group, actor, spark,
    lookAt(x, y, opening = 1) {
      if (!eyes) return;
      eyes.look.value.set(x * .31, y * .23);
      eyes.opening.value = opening;
    },
  };
}

export function createCosmicOrb(color, treatment = {}) {
  const blue = color === 'blue';
  return makeOrb(blue ? blueTheme : greenTheme, blue, { attire: false, ...treatment });
}

export function createObserverOrb() {
  const orb = makeOrb(greenTheme, false, { observer: true, orbital: true });
  orb.group.name = '一般路过宇宙猫';
  return orb;
}

export function createCat({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  group.name = '蓝绿宇宙猫';
  const blue = makeOrb(blueTheme, true);
  const green = makeOrb(greenTheme, false);
  blue.group.scale.setScalar(1.03);
  green.group.scale.setScalar(.78);
  group.add(blue.group, green.group);
  const blend = THREE.MathUtils.lerp;

  let speaking = 0;
  let listening = 0;

  function update(delta, time, mood = 'idle') {
    const t = reducedMotion || !Number.isFinite(time) ? 0 : time;
    const step = 1 - Math.exp(-6 * Math.min(Math.max(delta, 0), .20));
    speaking = blend(speaking, mood === 'talk' ? 1 : 0, step);
    listening = blend(listening, mood === 'listen' ? 1 : 0, step);
    blue.group.position.set(-.36 + .022 * Math.sin(t * 1.4), 1.39 + .06 * Math.sin(t * 2.1), .16);
    green.group.position.set(.365 + .035 * Math.sin(t * 1.45 + .5), 1.84 + .072 * Math.sin(t * 2.2 + 1), -.112);
    blue.group.rotation.set(.02 * Math.sin(t * 1.6), -.13 + .09 * Math.sin(t * 1.7), -.15 + .035 * Math.sin(t * 2));
    green.group.rotation.set(.04 * Math.sin(t * 2 + 1), -.24 + .13 * Math.cos(t * 1.6), .2 + .047 * Math.sin(t * 2.1 + .9));
    blue.actor.scale.y = 1 + .035 * speaking * Math.sin(t * 5.3) - .035 * listening;
    blue.actor.rotation.y = -.07 * listening;
    for (const [i, cat] of [blue, green].entries()) {
      const revolutions = t * (.73 + i * .13) + i;
      cat.spark.position.x = Math.cos(revolutions) * .634;
      cat.spark.position.y = Math.sin(revolutions) * .155;
    }
  }

  update(0, 0);
  return { group, update };
}
