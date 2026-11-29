import * as THREE from 'three';
import { createCosmicOrb, createObserverOrb } from './cat.mjs';

const orbGeometry = new THREE.SphereGeometry(1, 24, 18);
const frameUnit = new THREE.BoxGeometry(1, 1, 1);
const targetMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const range = THREE.MathUtils.clamp;

function material(color, roughness = .62, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function flat(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, toneMapped: false });
}

function irisGeometry() {
  const geometry = orbGeometry.clone();
  const position = geometry.getAttribute('position');
  const upper = new THREE.Color(0x453259);
  const middle = new THREE.Color(0x9c81d5);
  const lower = new THREE.Color(0x90e7e5);
  const color = new THREE.Color();
  const colors = [];
  for (let index = 0; index < position.count; index += 1) {
    const y = position.getY(index);
    if (y < 0) color.copy(lower).lerp(middle, y + 1);
    else color.copy(middle).lerp(upper, y);
    const edge = Math.max(0, (Math.abs(position.getX(index)) - .70) / .30);
    color.lerp(upper, edge * .36);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function mesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
  const item = new THREE.Mesh(geometry, surface);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function group(parent, x = 0, y = 0, z = 0) {
  const item = new THREE.Group();
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function ellipsoid(parent, surface, x, y, z, width, height, depth) {
  const item = mesh(parent, orbGeometry, surface, x, y, z);
  item.scale.set(width, height, depth);
  return item;
}

function box(parent, surface, x, y, z, width, height, depth) {
  const item = mesh(parent, frameUnit, surface, x, y, z);
  item.scale.set(width, height, depth);
  return item;
}

function band(parent, surface, x, y, z, top, bottom, height, depth = 1) {
  const item = mesh(parent, new THREE.CylinderGeometry(top, bottom, height, 24), surface, x, y, z);
  item.scale.z = depth;
  return item;
}

function pleatedSkirt(parent, surface) {
  const vertices = [];
  const indices = [];
  const slices = 60;
  for (let i = 0; i <= slices; i += 1) {
    const direction = i % slices * Math.PI * 2 / slices;
    const fold = i % 5 < 2 ? .020 : -.017;
    for (const [radius, height] of [[.269 + fold * .35, .151], [.405 + fold, -.453]]) {
      vertices.push(radius * Math.cos(direction), height, radius * Math.sin(direction) * .77);
    }
    if (!i) continue;
    const corner = i * 2;
    indices.push(corner - 2, corner, corner - 1, corner - 1, corner, corner + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mesh(parent, geometry, surface);
}

function plate(parent, surface, points, depth = .014, z = 0) {
  const contour = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const radius = Math.min(.013, depth / 2);
  const geometry = new THREE.ExtrudeGeometry(contour, {
    depth, bevelEnabled: true, bevelThickness: radius, bevelSize: radius, bevelSegments: 2, steps: 1,
  });
  return mesh(parent, geometry, surface, 0, 0, z);
}

function lockOfHair(parent, surface, points, widths, zScale = .55) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  const sections = 16;
  const sides = 9;
  const vertices = [];
  const cells = [];
  for (let step = 0; step <= sections; step += 1) {
    const time = step / sections;
    const center = curve.getPoint(time);
    const direction = curve.getTangent(time);
    const lateral = new THREE.Vector3(direction.y, -direction.x, 0).normalize();
    const width = time < .45
      ? THREE.MathUtils.lerp(widths[0], widths[1], time / .45)
      : THREE.MathUtils.lerp(widths[1], widths[2], (time - .45) / .55);
    for (let side = 0; side < sides; side += 1) {
      const angle = side * Math.PI * 2 / sides;
      const vertex = center.clone().addScaledVector(lateral, width * Math.cos(angle));
      vertex.z += Math.sin(angle) * width * zScale;
      vertices.push(...vertex.toArray());
      if (step === 0) continue;
      const a = (step - 1) * sides + side;
      const b = a - side + (side + 1) % sides;
      cells.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(cells);
  geometry.computeVertexNormals();
  return mesh(parent, geometry, surface);
}

function pipe(parent, surface, radius, points) {
  const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
  return mesh(parent, new THREE.TubeGeometry(curve, 21, radius, 6), surface);
}

function proxy(parent, action, y, width, height, depth) {
  const item = box(parent, targetMaterial, 0, y, .08, width, height, depth);
  item.name = action;
  item.userData.action = action;
  return item;
}

function pendant(parent, surface, x, y, z, radius) {
  return mesh(parent, new THREE.IcosahedronGeometry(radius, 0), surface, x, y, z);
}

function shadow(parent, size) {
  const surface = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: .55 } },
    vertexShader: `
      varying vec2 shadowUv;
      void main() {
        shadowUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 shadowUv;
      uniform float strength;
      void main() {
        float falloff = 1.0 - smoothstep(0.1, 0.5, distance(shadowUv, vec2(0.5)));
        gl_FragColor = vec4(0.013, 0.017, 0.038, falloff * strength);
      }
    `,
  });
  const item = mesh(parent, new THREE.PlaneGeometry(size, size * .64), surface, 0, .013, .034);
  item.rotation.x = -Math.PI / 2;
  return item;
}

function makeMentor(parent) {
  const root = group(parent);
  root.name = '折影 · 西装球头前辈';
  const figure = group(root);
  shadow(root, 1.55);
  const navy = material(0x253750);
  const dark = material(0x151e30);
  const lapel = material(0x435c7c, .42);
  const stitch = material(0x536a83);
  const shirt = material(0xe8eeed);
  const tie = material(0x293644, .4);
  const accent = material(0xe2c37c, .48, .48);
  const gloves = material(0x26303a, .78);

  for (const side of [-1, 1]) {
    const pant = band(figure, dark, side * .192, .475, 0, .148, .116, .91, .79);
    pant.rotation.z = side * -.053;
    pipe(figure, stitch, .009, [[side * .163, .842, .09], [side * .192, .54, .102], [side * .227, .169, .090]]);
    ellipsoid(figure, dark, side * .215, .091, .091, .150, .086, .214);
    box(figure, lapel, side * .215, .039, .12, .277, .022, .29);
  }
  const body = group(figure, 0, .85, 0);
  plate(body, navy, [[-.34, -.047], [.34, -.047], [.381, .482], [.495, .812], [.368, .955],
    [.179, .997], [-.179, .997], [-.368, .955], [-.495, .812], [-.381, .482]], .43, -.22);
  plate(body, shirt, [[-.197, .965], [.204, .965], [.087, .41], [-.03, .36]], .019, .220);
  plate(body, tie, [[-.004, .865], [.054, .845], [.032, .775], [.059, .487], [.002, .41],
    [-.052, .482], [-.025, .775], [-.039, .844]], .016, .251);
  for (const side of [-1, 1]) {
    plate(body, lapel, [[side * .184, .967], [side * .356, .853], [side * .355, .756], [side * .235, .769],
      [side * .300, .696], [side * .057, .415], [side * .102, .780]], .022, .239);
    plate(body, shirt, [[side * .142, .978], [side * .029, .92], [side * .077, .817], [side * .191, .934]], .024, .254);
    pipe(body, stitch, .008, [[side * .335, .318, .247], [side * .224, .295, .248], [side * .169, .284, .247]]);
  }
  ellipsoid(body, accent, .053, .309, .252, .020, .020, .010);
  ellipsoid(body, accent, .052, .185, .252, .019, .019, .010);
  box(body, accent, .254, .678, .267, .022, .022, .020).rotation.z = Math.PI / 4;
  plate(body, shirt, [[-.321, .614], [-.271, .654], [-.236, .622], [-.196, .634], [-.183, .598], [-.323, .596]],
    .012, .247);
  box(body, lapel, -.255, .587, .264, .149, .014, .02);
  band(figure, accent, 0, 1.84, 0, .226, .243, .045, .88);
  band(figure, dark, 0, 1.889, 0, .237, .241, .072, .89);

  const arms = [-1, 1].map(side => {
    const arm = group(body, side * .410, .816, -.005);
    ellipsoid(arm, navy, 0, -.168, 0, .146, .311, .138);
    band(arm, navy, 0, -.404, .005, .119, .089, .29, .95);
    band(arm, shirt, 0, -.542, .005, .086, .081, .05);
    ellipsoid(arm, gloves, .006, -.606, .032, .077, .090, .066);
    ellipsoid(arm, accent, side * -.046, -.471, .091, .014, .014, .011);
    return arm;
  });
  const slate = group(arms[1], -.062, -.618, .142);
  const board = box(slate, dark, 0, 0, 0, .245, .325, .024);
  board.rotation.z = .052;
  box(slate, shirt, 0, -.01, .017, .198, .262, .013);
  for (let i = 0; i < 4; i += 1) box(slate, stitch, -.028, .069 - i * .045, .028, .124 - i * .011, .008, .005);
  box(slate, accent, 0, .132, .031, .078, .031, .016);

  const head = group(figure, 0, 2.384, 0);
  const orb = createCosmicOrb('green', { orbital: false, animatedEyes: true });
  orb.group.scale.setScalar(.936);
  head.add(orb.group);
  const neckGlint = pendant(head, accent, 0, -.477, .158, .049);
  neckGlint.scale.set(1.17, .57, .81);
  const droplet = createDroplet(head);
  const hit = proxy(root, 'mentor', 1.71, 1.19, 2.03, .87);

  function animate({ pose, time, active, hallucination, step }) {
    orb.group.visible = !hallucination;
    droplet.visible = hallucination;
    figure.rotation.z = THREE.MathUtils.lerp(figure.rotation.z, pose === 'sigh' ? -.075 : 0, step);
    head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, pose === 'note' ? -.115 : pose === 'shock' ? .12 : .025, step);
    head.rotation.x = pose === 'sigh' ? .091 : 0;
    head.position.y = 2.384 + .014 * Math.sin(time * 1.86);
    orb.actor.scale.y = 1 + (active ? .029 * Math.sin(time * 4.3) : .01 * Math.sin(time * 1.8));
    orb.lookAt(pose === 'note' ? .32 : 0, pose === 'note' ? -.38 : 0, pose === 'sigh' ? .62 : 1);
    const offer = pose === 'note' || pose === 'pleased';
    arms[0].rotation.set(pose === 'tie' ? -.91 : -.051, 0, pose === 'tie' ? .39 : -.15);
    arms[1].rotation.set(offer ? -1.15 : pose === 'shock' ? -.35 : -.069, 0, offer ? -.24 : .18);
    slate.visible = pose === 'note';
  }
  return { root, hit, animate };
}

function createDroplet(parent) {
  const root = group(parent, 0, .12, .006);
  const profile = [[0, -.39], [.228, -.378], [.40, -.236], [.445, -.03], [.34, .209],
    [.19, .460], [.084, .714], [.003, .871]];
  const liquid = new THREE.MeshPhysicalMaterial({
    color: 0x72cedc, roughness: .21, metalness: .28, clearcoat: .9,
    transparent: true, opacity: .84, emissive: 0x124f66, emissiveIntensity: .75,
  });
  const shape = new THREE.SplineCurve(profile.map(point => new THREE.Vector2(...point)));
  mesh(root, new THREE.LatheGeometry(shape.getPoints(36), 36), liquid);
  pipe(root, flat(0xb4fff4, .61), .014, [[-.242, -.159, .308], [-.321, .066, .272], [-.278, .224, .225], [-.178, .424, .139]]);
  ellipsoid(root, flat(0xecffff, .75), -.13, .447, .138, .031, .056, .014);
  return root;
}

function makeTech(parent) {
  const root = group(parent);
  root.name = '蓝色技术猫 · 工程师兼店主';
  shadow(root, 1.6);
  const body = group(root, 0, 1.57, .036);
  const tech = createCosmicOrb('blue', { goggles: true, orbital: true, animatedEyes: true });
  tech.group.scale.setScalar(1.05);
  body.add(tech.group);
  const brass = material(0xdbb06c, .43, .40);
  const steel = material(0xa8c7d7, .31, .57);
  const dark = material(0x172838);
  const workbench = group(root, 0, 0, -.30);
  band(workbench, dark, 0, .539, 0, .444, .535, .906, .86);
  band(workbench, steel, 0, 1.010, 0, .539, .536, .086, .85);
  band(workbench, brass, 0, .197, .003, .483, .504, .062, .87);
  const toolbox = group(workbench, -.337, 1.096, .244);
  box(toolbox, brass, 0, 0, 0, .34, .086, .217);
  box(toolbox, dark, 0, .045, .011, .31, .025, .191);
  pipe(toolbox, steel, .012, [[-.071, .049, 0], [-.06, .098, 0], [.065, .097, 0], [.076, .051, 0]]);
  for (const [index, tint] of [0x6be5d6, 0x99d9ff, 0xccb2f3].entries()) {
    const x = .15 + index * .119;
    band(workbench, material(tint, .33, .12), x, 1.146, .205, .044, .053, .185);
    band(workbench, dark, x, 1.252, .205, .043, .043, .038);
  }
  const tool = group(body, .456, -.051, .254);
  plate(tool, steel, [[-.034, -.23], [.042, -.231], [.046, .054], [.113, .133], [.106, .239], [.062, .205],
    [.052, .150], [-.024, .147], [-.043, .208], [-.089, .235], [-.103, .137], [-.036, .053]], .051);
  box(tool, dark, .006, -.152, .067, .022, .106, .010);
  const hit = proxy(root, 'tech', 1.555, 1.39, 1.26, 1);

  function animate({ pose, time, active }) {
    const eager = pose === 'cheer' || pose === 'smug';
    const repairing = pose === 'repair';
    body.position.y = 1.57 + (eager ? .1 : 0) + .063 * Math.sin(time * 1.96);
    body.rotation.z = .05 * Math.sin(time * 1.4) + (eager ? -.172 : repairing ? .104 : -.049);
    tech.actor.scale.y = 1 + .034 * Math.sin(time * (active ? 4.2 : 1.91));
    tech.lookAt(repairing ? .66 : .10, repairing ? -.44 : 0, eager ? .78 : 1);
    tool.rotation.z = repairing ? -.94 + .31 * Math.sin(time * 2.3) : -.24;
    tool.position.set(.46, repairing ? -.140 : -.047, .235);
    tech.spark.position.x = .634 * Math.cos(time * .82);
    tech.spark.position.y = .155 * Math.sin(time * .82);
  }
  return { root, hit, animate };
}

function makeChief(parent) {
  const root = group(parent);
  root.name = '羽啾 · 观测所站长';
  const figure = group(root);
  shadow(root, 1.35);
  const skin = material(0xffdfd0, .77);
  const skinLight = material(0xffeae1, .77);
  skin.emissive.setHex(0xffd8c9);
  skin.emissiveIntensity = .15;
  skinLight.emissive.setHex(0xffdfd6);
  skinLight.emissiveIntensity = .35;
  const ink = material(0x242838, .66);
  const silver = material(0xe8eaf3, .48, .04);
  const glint = material(0xf8f7fd, .32, .02);
  const silverShadow = material(0xa5a8ca, .55);
  const white = material(0xf4f4ea, .5);
  white.emissive.setHex(0xc0c8db);
  white.emissiveIntensity = .16;
  const whiteGray = material(0xd0d8e5, .49);
  const blue = material(0x88a7e9, .43, .21);
  const lime = material(0xb9df7a, .54);
  const beltGreen = material(0x679b68, .47);
  const gold = material(0xffd26f, .4, .4);
  const stockings = material(0xf3ae7a, .74);
  const pink = material(0xffabbf, .48);

  for (const side of [-1, 1]) {
    band(figure, skin, side * .156, .811, 0, .095, .101, .304, .89);
    band(figure, stockings, side * .153, .390, .007, .107, .085, .68, .93);
    for (const y of [.625, .679]) band(figure, white, side * .153, y, .007, .108, .108, .022, .93);
    ellipsoid(figure, stockings, side * .163, .104, .077, .105, .102, .158);
    box(figure, stockings, side * .16, .039, .103, .203, .025, .264);
  }
  const body = group(figure, 0, 1.110, .007);
  pleatedSkirt(body, white);
  band(body, whiteGray, 0, -.446, 0, .398, .401, .023, .75);
  band(body, white, 0, .395, 0, .352, .241, .63, .72);
  ellipsoid(body, skinLight, 0, .717, -.01, .341, .137, .232);
  band(body, ink, 0, .644, 0, .355, .347, .116, .708);
  band(body, lime, 0, .668, 0, .358, .357, .018, .71);
  band(body, ink, 0, .144, .001, .276, .274, .079, .744);
  box(body, lime, 0, .148, .216, .103, .063, .030);
  box(body, ink, 0, .147, .238, .052, .029, .017);
  for (const side of [-1, 1]) {
    pipe(body, ink, .020, [[side * .164, .603, .207], [side * .123, .361, .247], [side * .101, .132, .216]]);
    box(body, whiteGray, side * .132, .415, .253, .057, .035, .015);
    plate(body, white, [[side * .046, .159], [side * .268, .169], [side * .328, -.129], [side * .350, -.355],
      [side * .151, -.401], [side * .091, -.218]], .037, .248);
    pipe(body, ink, .014, [[side * .073, .162, .292], [side * .091, -.080, .293], [side * .151, -.396, .287]]);
    plate(body, ink, [[side * .131, -.263], [side * .331, -.234], [side * .350, -.355], [side * .151, -.401]], .014, .290);
    pipe(body, beltGreen, .014, [[side * .156, -.392, .306], [side * .249, -.374, .307], [side * .348, -.351, .305]]);
  }
  band(body, skin, 0, .828, -.016, .103, .101, .196, .88);
  band(body, blue, 0, .882, -.016, .110, .110, .055, .916);
  box(body, pink, 0, .885, .092, .134, .044, .019);
  ellipsoid(body, white, 0, .885, .110, .043, .026, .017);
  box(body, blue, 0, .885, .105, .061, .024, .014);

  const arms = [-1, 1].map(side => {
    const arm = group(body, side * .378, .587, 0);
    ellipsoid(arm, white, 0, -.205, 0, .155, .325, .158);
    band(arm, beltGreen, 0, -.374, .006, .148, .142, .055, .98);
    box(arm, ink, .049, -.373, .149, .065, .068, .017);
    box(arm, beltGreen, .049, -.373, .161, .045, .037, .013);
    ellipsoid(arm, white, 0, -.488, 0, .166, .164, .160);
    band(arm, beltGreen, 0, -.568, .008, .156, .146, .050, .98);
    band(arm, whiteGray, 0, -.629, .010, .129, .121, .034, .98);
    ellipsoid(arm, skin, -.015, -.657, .041, .065, .070, .065);
    for (let i = 0; i < 3; i += 1) box(arm, whiteGray, side * .104, -.177 - .073 * i, .083, .020, .035, .018);
    return arm;
  });

  const head = group(figure, 0, 2.486, -.009);
  ellipsoid(head, silverShadow, 0, .020, -.105, .459, .557, .337);
  ellipsoid(head, silver, .018, .080, -.116, .450, .545, .320);
  const faceProfile = [[.001, -.363], [.136, -.333], [.239, -.261], [.304, -.155], [.347, -.032],
    [.366, .095], [.350, .239], [.281, .379], [.133, .444], [.001, .463]];
  const profile = new THREE.SplineCurve(faceProfile.map(point => new THREE.Vector2(...point)));
  const face = mesh(head, new THREE.LatheGeometry(profile.getPoints(36), 48), skinLight, 0, -.031, .058);
  face.scale.z = .80;

  const iris = irisGeometry();
  const irisSurface = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  for (const side of [-1, 1]) {
    const eye = group(head, side * .168, -.039, .329);
    eye.rotation.y = side * .18;
    ellipsoid(eye, flat(0x534761), 0, .002, 0, .118, .076, .025);
    ellipsoid(eye, flat(0xf8f5ff), 0, -.009, .014, .106, .057, .024);
    mesh(eye, iris, irisSurface, side * -.007, -.006, .054).scale.set(.059, .067, .015);
    ellipsoid(eye, flat(0x534268), side * -.007, .003, .067, .015, .031, .010);
    ellipsoid(eye, flat(0xffffff), -.020, .029, .066, .019, .016, .007);
    ellipsoid(eye, flat(0xe2ebff), .020, -.028, .069, .009, .008, .006);
    pipe(eye, flat(0x3c364a), .014, [[-.116, .006, .023], [-.080, .042, .034], [0, .059, .037],
      [.075, .038, .036], [.112, .012, .025]]);
    pipe(eye, flat(0x3c364a), .009, [[side * .087, .026, .035], [side * .116, .048, .031], [side * .127, .068, .028]]);
    pipe(head, flat(0x80667e), .009, [[side * .084, .096, .338], [side * .163, .120, .328], [side * .264, .102, .297]]);
    ellipsoid(head, flat(0xeaa39e, .36), side * .249, -.155, .276, .062, .030, .016);
    ellipsoid(head, skin, side * .339, -.078, .034, .073, .108, .063);
  }
  ellipsoid(head, skin, 0, -.119, .341, .025, .029, .040);
  const mouth = group(head, 0, -.231, .307);
  ellipsoid(mouth, flat(0xa65c69), 0, 0, 0, .043, .017, .021);
  ellipsoid(mouth, flat(0xf6c7c7), 0, -.008, .011, .027, .006, .013);

  const hair = group(head);
  // The screen reference uses a split fringe, side curtains, and an antenna-shaped forelock.
  const strands = [
    { points: [[-.056, .492, .08], [-.233, .421, .238], [-.253, .243, .344], [-.226, .078, .363]], widths: [.051, .112, .005] },
    { points: [[.022, .516, .111], [-.067, .401, .300], [-.11, .220, .356], [-.058, .035, .356]], widths: [.07, .107, .004] },
    { points: [[.053, .527, .096], [.107, .421, .263], [.095, .234, .354], [.143, .087, .333]], widths: [.049, .106, .004] },
    { points: [[.121, .491, .087], [.243, .367, .213], [.244, .235, .327], [.277, .152, .278]], widths: [.058, .108, .005] },
    { points: [[-.212, .419, -.002], [-.365, .207, .129], [-.378, -.103, .162], [-.282, -.370, .180]], widths: [.083, .117, .007] },
    { points: [[.239, .400, -.055], [.402, .162, .149], [.371, -.180, .185], [.225, -.420, .238]], widths: [.101, .130, .004] },
    { points: [[-.326, .246, -.096], [-.435, .021, -.086], [-.421, -.267, -.093], [-.302, -.382, -.095]], widths: [.073, .099, .009] },
    { points: [[.326, .240, -.086], [.442, .011, -.137], [.411, -.283, -.114], [.312, -.405, -.108]], widths: [.076, .083, .009] },
  ];
  for (const [index, strand] of strands.entries()) {
    lockOfHair(hair, index === 2 || index === 5 ? glint : silver, strand.points, strand.widths);
  }
  pipe(hair, glint, .025, [[-.027, .463, .185], [-.03, .66, .145], [.037, .752, .126],
    [.083, .601, .188], [.014, .467, .243]]);
  ellipsoid(hair, blue, .232, .469, .022, .034, .056, .033).rotation.z = .67;
  ellipsoid(hair, blue, -.211, .483, .016, .035, .050, .030).rotation.z = -.59;
  box(hair, ink, .285, .219, .316, .125, .018, .021).rotation.z = -.33;
  const pin = group(hair, .275, .282, .330);
  pin.rotation.z = -.18;
  ellipsoid(pin, lime, 0, 0, 0, .048, .031, .022);
  ellipsoid(pin, lime, -.032, .020, 0, .015, .022, .013).rotation.z = .29;
  ellipsoid(pin, lime, .031, .020, 0, .014, .021, .013).rotation.z = -.29;
  pipe(hair, beltGreen, .008, [[-.224, .507, .018], [-.351, .540, .016], [-.485, .524, .016],
    [-.592, .461, .016]]);
  const star = Array.from({ length: 10 }, (_, index) => {
    const angle = Math.PI / 2 + index * Math.PI / 5;
    const radius = index % 2 === 0 ? .057 : .027;
    return [-.592 + radius * Math.cos(angle), .461 + radius * Math.sin(angle)];
  });
  plate(hair, gold, star, .014, .014);
  pipe(hair, beltGreen, .008, [[.244, .498, .018], [.318, .591, .018], [.405, .674, .018], [.464, .707, .018]]);
  ellipsoid(hair, lime, .464, .707, .021, .063, .029, .013).rotation.z = .62;
  for (const side of [-1, 1]) {
    pipe(figure, silver, .015, [[side * .352, 2.428, -.180], [side * .632, 1.971, -.276],
      [side * .759, 1.352, -.316], [side * .607, .806, -.328], [side * .526, .679, -.301]]);
    pipe(figure, side > 0 ? blue : lime, .012, [[side * .341, 2.502, -.192], [side * .602, 2.465, -.172],
      [side * .703, 2.307, -.143], [side * .607, 2.156, -.095], [side * .389, 2.167, -.061]]);
  }

  function animate({ pose, time, active, step }) {
    const upset = pose === 'angry' || pose === 'annoyed';
    const relaxed = pose === 'satisfied' || pose === 'smile' || pose === 'soft';
    const raised = pose === 'angry';
    head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, relaxed ? -.107 : upset ? .062 : .018, step);
    head.rotation.x = upset ? .117 : Math.sin(time * 1.42) * .019;
    mouth.scale.y = pose === 'smile' ? 1.63 : (active ? 1.1 + .49 * Math.sin(time * 4.9) : .93);
    arms[0].rotation.set(raised ? -2.44 : relaxed ? -.53 : -.14, raised ? -.18 : 0, raised ? -.54 : -.19);
    arms[1].rotation.set(relaxed ? -.88 : -.138, 0, relaxed ? -.20 : .18);
  }

  return { root, animate };
}

export function makePaperCat(parent, surface, colorWord = false, withHanger = false) {
  const root = group(parent);
  plate(root, surface, [[-.27, -.17], [-.33, -.062], [-.325, .074], [-.278, .180], [-.26, .322],
    [-.153, .250], [.139, .250], [.262, .333], [.299, .177], [.335, .087], [.33, -.095], [.251, -.199],
    [.120, -.229], [.035, -.202], [-.073, -.242], [-.143, -.216]], .013);
  if (colorWord) {
    const crease = flat(0x77794b, .65);
    pipe(root, crease, .010, [[-.228, .017, .034], [-.109, -.023, .035], [.058, -.011, .035], [.284, -.04, .024]]);
    for (const side of [-1, 1]) {
      pipe(root, crease, .010, [[side * .182, .087, .033], [side * .126, .065, .033], [side * .077, .088, .035]]);
    }
    pipe(root, crease, .007, [[-.034, -.088, .036], [0, -.122, .035], [.041, -.089, .035]]);
  }
  if (withHanger) {
    const wire = material(0xc5956b, .55, .4);
    pipe(root, wire, .022, [[-.386, .29, -.003], [-.26, .381, -.003], [-.035, .50, -.003], [.228, .380, -.003], [.381, .29, -.003]]);
    pipe(root, wire, .022, [[-.031, .49, -.003], [-.030, .612, -.003], [.043, .692, -.003], [.124, .643, -.003]]);
    for (const x of [-.21, .178]) box(root, wire, x, .255, .043, .036, .092, .028).rotation.z = x * .88;
  }
  return root;
}

function makeRookie(parent) {
  const root = group(parent);
  root.name = '一般路过宇宙猫 · 值班观测员';
  shadow(root, 1.32);
  const orb = createObserverOrb();
  orb.group.position.y = .95;
  root.add(orb.group);
  const flattened = makePaperCat(root, material(0xc5bb7a), true, true);
  flattened.position.y = .90;

  function animate({ pose, time, collapsed }) {
    flattened.visible = collapsed;
    orb.group.visible = !collapsed;
    orb.actor.scale.y = (pose === 'thirst' ? .88 : pose === 'woozy' ? .95 : 1) + .022 * Math.sin(time * 2.3);
    orb.group.position.y = .95 + .046 * Math.sin(time * 2.25);
    orb.group.rotation.z = pose === 'woozy' ? .23 + .05 * Math.sin(time * 1.96) : .07;
    orb.lookAt(.10 * Math.sin(time * 1.3), pose === 'listen' ? .35 : 0, pose === 'dry' ? .52 : 1);
  }
  return { root, animate };
}

export function createStationCast(parent) {
  const cast = {
    mentor: makeMentor(parent),
    chief: makeChief(parent),
    tech: makeTech(parent),
    rookie: makeRookie(parent),
  };
  const targetPosition = new THREE.Vector3();

  function update({ actor = null, pose, time, step, mobile, close, station, san, ending, stage }) {
    const collapse = ending === 'bad';
    const hallucination = station === 'storm' && san <= 33;
    const standbys = actor == null && !close && !ending;
    for (const [role, member] of Object.entries(cast)) {
      const active = actor === role;
      const inEpilogue = (ending === 'hidden' || ending === 'true' || ending === 'normal') && !collapse && !actor
        && (mobile ? role === 'chief' || role === 'rookie' : role !== 'rookie');
      const onDuty = standbys && (role === 'mentor' || role === 'tech' && stage > 0);
      member.root.visible = collapse ? role === 'rookie' : active || inEpilogue || onDuty;
      if (!member.root.visible) continue;
      const near = active || collapse;
      const left = role === 'mentor' || role === 'rookie';
      const x = collapse ? -.74 : near
        ? left ? (mobile ? -1.55 : -2.32) : (mobile ? 1.88 : 2.42)
        : left ? (mobile ? -2.40 : -3.31) : role === 'chief' ? 1.87 : (mobile ? 2.42 : 3.40);
      const z = collapse ? 1.52 : near ? .60 : role === 'tech' ? -.31 : -.55;
      targetPosition.set(x, -.098, z);
      member.root.position.lerp(targetPosition, step);
      member.root.scale.setScalar(mobile && near && !collapse ? .88 : 1);
      member.root.rotation.y = THREE.MathUtils.lerp(member.root.rotation.y, left ? .40 : .244, step);
      member.animate({ pose: active ? pose : null, time, active, hallucination, collapsed: collapse, step });
    }
  }

  return { update, targets: { mentor: cast.mentor.hit, tech: cast.tech.hit } };
}
