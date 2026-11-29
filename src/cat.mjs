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

function createObserverLens(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      look: { value: new THREE.Vector2() },
      opening: { value: 1 },
      lens: { value: new THREE.Color(theme.inset) },
      glow: { value: new THREE.Color(theme.trim) },
      irisDark: { value: new THREE.Color('#3b7044') },
      irisLight: { value: new THREE.Color('#a1d76e') },
    },
    vertexShader: `
      varying vec2 lensUv;
      void main() {
        lensUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 look;
      uniform float opening;
      uniform vec3 lens;
      uniform vec3 glow;
      uniform vec3 irisDark;
      uniform vec3 irisLight;
      varying vec2 lensUv;

      void main() {
        vec2 eye = lensUv * 2.0 - 1.0;
        vec2 pupil = (eye - look) / vec2(.45, .73 * opening);
        float contour = length(pupil);
        float upper = smoothstep(-.85, .8, pupil.y);
        vec3 color = mix(lens, glow, .13 + .22 * (1.0 - smoothstep(-.72, .81, eye.y)));
        vec3 iris = mix(irisLight, irisDark, upper);
        float core = 1.0 - smoothstep(.45, .81, length((pupil - vec2(0.0, .04)) / vec2(.65, .81)));
        iris = mix(iris, irisDark, .58 * core);
        color = mix(color, iris, .89 * (1.0 - smoothstep(.85, 1.03, contour)));
        float glint = 1.0 - smoothstep(.105, .22, length(pupil - vec2(-.23, .33)));
        color = mix(color, glow, .75 * glint);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
    toneMapped: false,
  });
}

function makeOrb(theme, leading, { attire = leading, goggles = false, orbital = true, trackEyes = false } = {}) {
  const group = new THREE.Group();
  const actor = new THREE.Group();
  group.add(actor);
  put(actor, catGeometry, jellyMaterial(theme));

  const silver = flat(theme.trim, .86);
  const lens = trackEyes ? createObserverLens(theme) : flat(theme.inset, .43);
  for (const sign of [-1, 1]) {
    const aperture = ellipse(sign * .226, -.032, .139, .087, sign * .21);
    facePatch(actor, aperture, lens);
    faceLine(actor, aperture, silver, .0055, true);
    if (goggles) {
      const housing = ellipse(sign * .225, -.030, .152, .101, sign * .17);
      facePatch(actor, housing, flat('#446888', .64), .010);
      faceLine(actor, housing, flat('#22394d'), .022, true, .014);
      faceLine(actor, housing, flat('#ffcf7b'), .0095, true, .030);
      faceLine(actor, [[sign * .303, .007], [sign * .251, .034], [sign * .202, .030]], flat('#d1faff', .76), .005, false, .032);
    }
  }
  if (goggles) faceLine(actor, [[-.072, -.040], [0, -.031], [.072, -.040]], flat('#d49952'), .014, false, .028);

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
  return { group, actor, spark, lens };
}

export function createCosmicOrb(color, treatment = {}) {
  const blue = color === 'blue';
  return makeOrb(blue ? blueTheme : greenTheme, blue, { attire: false, ...treatment });
}

export function createObserverOrb() {
  const { group, actor, lens } = makeOrb(greenTheme, false, { trackEyes: true });
  group.name = '一般路过宇宙猫';
  return {
    group, actor,
    lookAt(x, y, opening) {
      lens.uniforms.look.value.set(x * .31, y * .23);
      lens.uniforms.opening.value = opening;
    },
  };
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
