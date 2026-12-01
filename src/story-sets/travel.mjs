import * as THREE from 'three';
import { makeStars, palette as p, valueNoise } from './kit.mjs';
import { buildProp, crate, cup, dryCloth, inventoryProp } from './props.mjs';

function deck(k, root, style = 'cool') {
  const warm = style === 'warm';
  const rails = k.material(warm ? 0xaa846e : 0x697c91);
  k.box(root, warm ? 0x30484e : 0x243747, 0, -.20, 0, 14, .20, 17);
  for (const x of [-3.5, 3.5]) k.box(root, rails, x, -.094, 0, .045, .013, 15);
  for (let i = 0; i < 10; i++) {
    const z = i * 1.6 - 7.55;
    k.box(root, warm ? 0x1e343b : 0x405168, 0, -.095, z, 11.2, .013, .031);
  }
}

export function shop(k, root, anchor) {
  deck(k, root, 'warm');
  const turquoise = k.material(0x3d6870);
  const flint = k.material(0x293e52);
  const hardwood = k.material(0x9b745d, 'matte');
  const warmLight = k.material(0xffd092, 'light');
  const aqua = k.material(p.aqua, 'light');
  k.box(root, 0x2e4756, 0, 1.97, -3.9, 9.2, 4.25, .31);
  k.box(root, 0x456072, 0, .15, -3.70, 9.15, .45, .21);
  k.box(root, p.ink, 0, 3.66, -3.65, 8.65, .23, .31);
  k.box(root, warmLight, 0, 3.57, -3.47, 8.39, .025, .059);
  const shelving = k.group(root, 0, 0, -3.18);
  k.box(shelving, flint, 0, 1.76, -.36, 5.20, 3.35, .175);
  for (const x of [-2.55, -.875, .875, 2.55]) k.box(shelving, turquoise, x, 1.65, -.012, .08, 3.32, .74);
  for (const y of [.23, .79, 1.34, 1.90, 2.47, 3.01]) {
    k.box(shelving, hardwood, 0, y, -.002, 5.14, .071, .72);
    k.box(shelving, p.ink, 0, y, .355, 5.13, .051, .095);
  }
  const goods = [
    ['electrolyte', -1.69, 1.94, .31, .43], ['ice-fu', -.26, 1.94, .26, .46],
    ['lotus-sticks', .55, 1.94, .20, .48], ['fault-lamp', 1.58, 1.94, .25, .51],
    ['foil-hat', 1.61, 2.507, .12, .51], ['summer-spirit', -.5, 2.507, .06, .43],
  ];
  for (const [id, x, y, z, size] of goods) {
    const item = inventoryProp(k, shelving, id, x, y, z - .08, size);
    anchor(id, item, 0, size * .42, .04);
  }
  for (const x of [-2.07, -1.19, -.79, .04, .96, 1.19]) {
    const index = Math.floor((x + 2.07) * 12);
    inventoryProp(k, shelving, index % 3 === 0 ? 'electrolyte' : index % 2 ? 'ice-fu' : 'lotus-sticks', x, 1.372, .05, .34 + (index % 3) * .045);
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * .67;
    k.placard(shelving, [String([12, 7, 8, 16, 5, 20, 6][i])], x, 1.89, .418, .19, .094, { ink: '#384c58', background: '#d9c188' });
  }
  for (const [i, x] of [-2.11, -1.45, -.68, .14, .93, 1.65, 2.22].entries()) {
    const parcel = k.box(shelving, i % 2 ? 0x887260 : 0x66717a, x, .46, -.026, .44, .37, .42);
    parcel.rotation.y = .052 * (i - 3);
    k.box(shelving, p.paper, x + .04, .45, .19, .12, .11, .011);
  }
  const counter = k.group(root, 0, -.10, -1.38);
  k.box(counter, turquoise, 0, .53, 0, 3.94, 1.06, .71);
  k.box(counter, hardwood, 0, 1.03, .03, 4.13, .13, .84);
  k.box(counter, p.ink, 0, .10, 0, 3.90, .12, .74);
  k.box(counter, p.blueLight, 0, .52, .368, 3.51, .70, .038);
  for (const x of [-1.22, 1.22]) {
    k.box(counter, flint, x, .48, .398, .827, .49, .057);
    for (let i = 0; i < 6; i++) k.box(counter, turquoise, x, .29 + i * .065, .43, .688, .027, .027);
  }
  k.placard(counter, ['02'], 0, .55, .413, .68, .50, { ink: '#fae1a8', background: '#365363' });
  const register = k.group(counter, 1.34, 1.12, -.10);
  k.box(register, p.black, 0, .077, 0, .30, .146, .25);
  k.box(register, aqua, 0, .142, .086, .185, .047, .012);
  k.box(counter, warmLight, 0, .96, .452, 3.88, .019, .016);

  for (const x of [-3.39, 3.41]) {
    k.box(root, flint, x, 1.7, -3.26, .56, 3.46, .90);
    k.box(root, turquoise, x, 1.45, -2.787, .47, 1.92, .085);
    k.placard(root, [x < 0 ? 'STOCK' : 'SUPPLY'], x, 2.73, -2.786, .41, .213);
  }
  const lamp = new THREE.PointLight(0xffb773, 13, 5.8, 2);
  lamp.position.set(0, 3.38, -1.86);
  root.add(lamp);
  anchor('counter', counter, 0, 1.10, .07);
  anchor('shop', counter, 0, 1.59, -.60);
  anchor('shelves', shelving, 0, 2.18, .16);
  anchor('door', root, 3.44, 1.58, -2.54);
}

function hangarGate(k, root) {
  const gate = k.group(root, 0, 0, -6.05);
  const wall = k.material(0x3b5266);
  const track = k.material(p.blueLight);
  k.box(gate, p.ink, 0, 3.57, -.77, 10.8, 7.41, .34);
  k.box(gate, wall, 0, 3.46, -.492, 8.44, 6.49, .36);
  k.box(gate, 0x172a40, 0, 3.22, -.254, 7.34, 6.08, .206);
  for (const x of [-3.84, 3.84]) {
    k.box(gate, track, x, 3.39, .052, .34, 6.73, .37);
    k.box(gate, p.ink, x, 3.38, .26, .11, 6.44, .062);
    k.box(gate, k.material(p.aqua, 'light'), x, 3.38, .295, .032, 5.96, .031);
  }
  k.box(gate, wall, 0, 6.68, .033, 8.15, .36, .40);
  k.placard(gate, ['HANGAR / 02'], 0, 6.35, .261, 1.69, .25, { ink: '#c8e6e3' });
  for (let i = 0; i < 10; i++) k.box(gate, track, 0, i * .57 + .375, -.114, 7.27, .032, .019);
  return gate;
}

export function airlock(k, root, anchor) {
  deck(k, root);
  const neutral = k.material(0x466479);
  const edge = k.material(0x91a5b5);
  const signal = k.translucent(p.red, .86);
  const hatch = k.group(root, 0, -.10, -2.20);
  const beyond = k.group(hatch, 0, 0, -.38);
  k.art(beyond, 'observatory-sky.webp', 0, 1.7, -2.56, 6.1, 4.18, 0x7c9aa9);
  const stars = makeStars(k, beyond, { width: 4.2, height: 3.6, depth: 1.5, count: 40, seed: 88 });
  stars.position.set(0, 1.8, -.21);
  k.box(hatch, neutral, 0, 3.81, 0, 8.2, 1.30, .68);
  k.box(hatch, p.ink, 0, 3.28, .22, 3.75, .44, .37);
  k.placard(hatch, ['AIRLOCK'], 0, 3.28, .421, 1.46, .209, { ink: '#afd7e1', background: '#254157' });
  for (const side of [-1, 1]) {
    const x = side * 2.81;
    k.box(hatch, neutral, x, 1.61, -.04, 2.17, 3.25, .64);
    k.box(hatch, edge, side * 1.65, 1.65, .319, .152, 3.32, .21);
    k.box(hatch, p.ink, side * 2.16, 1.42, .341, .46, .52, .16);
    k.box(hatch, signal, side * 2.16, 1.49, .429, .285, .039, .022);
    k.box(hatch, p.blueLight, side * 3.08, 2.92, .356, .855, .11, .083);
  }
  const wings = [-1, 1].map(side => {
    const panel = k.group(hatch);
    k.box(panel, neutral, 0, 1.51, -.007, 1.53, 3.04, .318);
    k.box(panel, p.ink, 0, 1.54, .17, 1.30, 2.76, .095);
    k.box(panel, edge, 0, 1.56, .230, 1.15, 2.45, .121);
    k.box(panel, p.blue, side * .12, 1.56, .302, .71, 1.54, .049);
    k.box(panel, p.black, -side * .41, 1.27, .314, .124, .458, .047);
    k.box(panel, signal, -side * .351, 1.27, .344, .036, .411, .024);
    return panel;
  });
  k.box(hatch, p.steel, 0, .014, .265, 3.2, .032, .58);
  for (let i = 0; i < 14; i++) {
    const stripe = k.box(hatch, i % 2 ? 0x141e2b : 0x92855f, (i - 6.5) * .198, .037, .435, .097, .012, .246);
    stripe.rotation.y = -.50;
  }
  anchor('hatch', hatch, 0, 1.65, .355);
  anchor('door', hatch, 0, 1.65, .355);
  anchor('airlock', hatch, 0, 1.65, .355);
  return ({ phase, motion }) => {
    const slide = motion ? THREE.MathUtils.smoothstep(phase, .045, .93) : 1;
    for (const [i, wing] of wings.entries()) wing.position.x = (i ? 1 : -1) * (1.74 - .977 * slide);
    signal.opacity = .77 + .20 * slide;
  };
}

function buildShip(k, parent) {
  const hull = k.group(parent);
  const ceramic = k.material(0x92b8c4);
  const vent = k.material(0x254052);
  const detail = k.material(0x37627b);
  const glass = k.material(0x76b7cd, 'light');
  const mark = k.material(0xd5a272);
  const shape = new THREE.LatheGeometry([
    [.003, -1.87], [.23, -1.56], [.37, -1.24], [.46, -.7], [.51, -.37], [.53, .15], [.53, .73], [.46, 1.25], [.38, 1.55], [.01, 1.63],
  ].map(([radius, y]) => new THREE.Vector2(radius, y)), 20);
  const fuselage = k.mesh(hull, shape, ceramic);
  fuselage.rotation.x = -Math.PI / 2;
  fuselage.scale.z = .77;
  k.sphere(hull, vent, 0, .334, -1.08, .336, .144, .54);
  const canopy = k.sphere(hull, glass, 0, .370, -1.153, .279, .110, .44);
  canopy.rotation.x = -.14;
  for (const x of [-.18, 0, .18]) k.box(hull, detail, x, .453, -1.03, .016, .021, .42).rotation.z = -x;
  k.placard(hull, ['9527 / RX'], 0, .355, -.25, .51, .123, { background: '#527b89', ink: '#e3e6d3' }).rotation.x = -1.43;

  for (const side of [-1, 1]) {
    const profile = new THREE.Shape();
    profile.moveTo(side * .32, -.40);
    profile.lineTo(side * 1.46, -.78);
    profile.lineTo(side * 1.71, .63);
    profile.lineTo(side * 1.33, .91);
    profile.lineTo(side * .40, .48);
    profile.closePath();
    const wing = k.mesh(hull, new THREE.ExtrudeGeometry(profile, { depth: .058, bevelEnabled: true, bevelSize: .042, bevelThickness: .02, bevelSegments: 2 }), detail, 0, -.18, -.22);
    wing.rotation.x = Math.PI / 2;
    const tip = k.box(hull, mark, side * 1.24, -.20, .30, .14, .06, .61);
    tip.rotation.y = side * .44;
    const nacelle = k.group(hull, side * .79, -.04, .49);
    k.sphere(nacelle, ceramic, 0, 0, -.12, .273, .29, .888);
    k.cylinder(nacelle, vent, 0, 0, .49, .211, .233, .46).rotation.x = Math.PI / 2;
    k.ring(nacelle, p.steel, 0, 0, .716, .204, .026);
    k.ring(nacelle, k.material(0x9cdfff, 'light'), 0, 0, .723, .162, .022);
    k.sphere(hull, k.material(side < 0 ? 0xc9fdd6 : 0xff8091, 'light'), side * 1.48, -.188, .09, .066, .037, .093);
  }
  k.cylinder(hull, vent, 0, 0, 1.39, .303, .331, .387).rotation.x = Math.PI / 2;
  k.ring(hull, p.steel, 0, 0, 1.596, .282, .043);
  k.ring(hull, k.material(0xa6d8ff, 'light'), 0, 0, 1.626, .235, .023);
  const flames = k.group(hull);
  for (const [i, x] of [-.79, 0, .79].entries()) {
    const z = i === 1 ? 1.59 : 1.21;
    const radius = i === 1 ? .24 : .155;
    const plume = k.group(flames, x, 0, z);
    k.sphere(plume, k.translucent(0x536ffd, .34), 0, 0, .59, radius * .92, radius * .79, .75);
    k.sphere(plume, k.translucent(0x74bdff, .72), 0, 0, .33, radius * .83, radius * .67, .46);
    k.sphere(plume, k.translucent(0xf0fbff, .79), 0, 0, .18, radius * .48, radius * .45, .23);
  }
  return { hull, flames };
}

export function hangar(k, root, anchor) {
  deck(k, root);
  const gate = hangarGate(k, root);
  const hazard = k.material(0xbba266);
  const dark = k.material(p.ink);
  for (let i = 0; i < 20; i++) {
    const stripe = k.box(root, i % 2 ? hazard : dark, (i - 9.5) * .30, -.085, -.62, .158, .019, .38);
    stripe.rotation.y = -.525;
  }
  for (const side of [-1, 1]) {
    k.box(root, p.blue, side * 4.92, 2.25, -1.42, .50, 4.86, 8.86);
    k.box(root, dark, side * 4.71, 2.63, -1.12, .24, 4.95, .53);
    k.box(root, hazard, side * 3.8, -.080, -.75, .058, .031, 8.85);
    for (let i = 0; i < 5; i++) {
      k.box(root, k.material(p.aqua, 'light'), side * 2.65, -.070, i * 1.2 - 4.73, .11, .016, .35);
      k.box(root, p.ink, side * 4.82, 3.88, i * 1.08 - 4.65, .35, .52, .52);
    }
  }
  const warning = k.translucent(0xff6543, .88);
  for (const x of [-3.35, 3.35]) k.cylinder(gate, warning, x, 3.14, .16, .125, .166, .243);
  const beacon = new THREE.PointLight(0xff6949, 12, 6.4, 2);
  beacon.position.set(-1.70, 2.75, -1.82);
  root.add(beacon);
  crate(k, k.group(root, -3.84, -.10, -1.70), 1.12, 0);
  crate(k, k.group(root, -3.90, .507, -1.72), .75, 1);
  crate(k, k.group(root, 3.97, -.10, -2.15), 1.18, 2);

  const rig = k.group(root, 0, 1.35, -3.3);
  const { hull, flames } = buildShip(k, rig);
  hull.rotation.y = .98;
  hull.scale.setScalar(1.18);
  for (const [x, z] of [[-.39, -.44], [.39, -.44], [0, .67]]) {
    k.tube(hull, p.steel, [[x, -.23, z], [x, -.64, z], [x, -.97, z - .12]], .053);
    k.box(hull, p.ink, x, -.973, z -.12, .24, .066, .39);
  }
  const catwalk = k.group(root, 1.25, -.09, -1.75);
  for (let i = 0; i < 6; i++) k.box(catwalk, p.steel, .10 + i * .11, .081 + i * .112, -.10 - i * .11, .41, .05, .27);
  anchor('door', gate, -2.05, 1.55, .18);
  anchor('hangar', rig);
  anchor('ship', rig);
  anchor('hatch', catwalk, .64, .86, -.62);
  return ({ phase, motion, direction }) => {
    const ignition = direction.beat === 'pv-2';
    const wave = motion ? .66 + .34 * Math.cos(10.2 * phase) : .87;
    warning.opacity = .48 + .51 * wave;
    beacon.intensity = 2.0 + 11 * wave;
    rig.position.y = 1.30 + (ignition ? .12 * phase : 0);
    flames.visible = ignition;
    flames.scale.z = .39 + .51 * (motion ? phase : .85);
  };
}

export function exterior(k, root, anchor) {
  const dark = new THREE.Color(0x101531);
  const bright = new THREE.Color(0x47335c);
  const skyPaint = k.own(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { dark: { value: dark }, bright: { value: bright } },
    vertexShader: 'varying vec3 skyVector; void main() { skyVector = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 dark;
      uniform vec3 bright;
      varying vec3 skyVector;
      void main() {
        vec3 ray = normalize(skyVector);
        float arc = dot(ray, normalize(vec3(-0.14, 0.84, 0.52))) + 0.08 * sin(ray.x * 9.0);
        float mist = exp(-14.0 * arc * arc) * (0.60 + 0.35 * sin(ray.y * 23.0 + ray.x * 18.0));
        float glow = 0.15 * exp(-8.0 * distance(ray, normalize(vec3(-0.09, 0.18, -1.0))));
        gl_FragColor = vec4(dark + bright * (mist + glow), 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));
  const sky = k.mesh(root, new THREE.SphereGeometry(29.5, 32, 18), skyPaint, 0, 1, 0);
  sky.renderOrder = -5;
  const stars = makeStars(k, root, { width: 43, height: 25, depth: 16, count: 520, seed: 302 });
  stars.position.set(0, 3.60, -1.84);
  const atmosphere = k.group(root, -1.2, -1.70, -6.42);
  const globePaint = k.own(new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 radial;
      varying vec3 surfaceNormal;
      varying vec3 viewRay;
      void main() {
        radial = normalize(position);
        surfaceNormal = normalize(normalMatrix * normal);
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        viewRay = -view.xyz;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying vec3 radial;
      varying vec3 surfaceNormal;
      varying vec3 viewRay;
      void main() {
        vec3 local = normalize(radial);
        float rim = pow(1.0 - max(0.0, dot(normalize(surfaceNormal), normalize(viewRay))), 3.4);
        float bands = sin(17.0 * local.y + 2.7 * sin(13.0 * local.x + local.z * 6.0));
        float shore = sin(19.0 * local.x + 5.2 * local.y) * sin(local.y * 21.0 + 6.9 * local.z);
        float broad = 0.38 + 0.35 * bands * (0.55 + 0.45 * shore);
        vec3 nightOcean = vec3(0.007, 0.017, 0.041);
        vec3 haze = vec3(0.062, 0.18, 0.31);
        gl_FragColor = vec4(nightOcean + haze * (0.13 * broad + 0.83 * rim), 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));
  const globe = k.mesh(atmosphere, new THREE.SphereGeometry(9.7, 66, 44), globePaint, -.7, -9.0, -2.0);
  globe.rotation.set(.4, -.33, -.22);
  const rig = k.group(root, 0, 1.4, -1.3);
  const { hull, flames } = buildShip(k, rig);
  hull.rotation.set(.19, -1.36, .08);
  anchor('ship', rig);
  anchor('ship-exterior', rig);
  anchor('window', stars);
  return ({ phase, time, direction, motion }) => {
    const t = motion ? phase : .68;
    const ending = direction.ending ?? direction.variant;
    const retreat = ending === 'bad' || ending === 'cold';
    const cruise = ending === 'true' || ending === 'noodles';
    if (retreat) {
      rig.position.set(-.1 - 3.32 * t, 1.40 + 1.6 * t, -1.4 - 7.1 * t);
      hull.rotation.set(.10 + .25 * t, .52 + .46 * t, -.11 * t);
      hull.scale.setScalar(1.18 - t * .89);
    } else if (cruise) {
      rig.position.set(-1.92 + 3.45 * t, 1.90 + Math.sin(Math.PI * t) * .46, -3.25 - 1.1 * t);
      hull.rotation.set(.08 + .05 * t, -1.37 + .14 * t, .23 - .21 * t);
      hull.scale.setScalar(.89 + t * .13);
    } else {
      rig.position.set(-1.27 + 2.32 * t, .40 + 3.26 * t * t, -1.57 - 1.19 * t);
      hull.rotation.set(.23 + t * .13, -1.07 - .53 * t, .21 + .26 * t);
      hull.scale.setScalar(.94 + t * .22);
    }
    dark.setHex(retreat ? 0x0b1226 : cruise ? 0x171d3e : 0x111b36);
    bright.setHex(retreat ? 0x20294b : cruise ? 0x755379 : 0x3f5087);
    flames.scale.z = (retreat ? 1.32 : cruise ? .85 : 1.66) + t * .28 * (motion ? .72 + .28 * Math.sin(time * 19) : .8);
    atmosphere.position.y = cruise ? -5.3 - t : -1.36 - t * (retreat ? 2.5 : 4.3);
    stars.position.x = -t * (cruise ? .61 : 1.20);
  };
}

function porthole(k, root, anchor, { warm = false, wider = false } = {}) {
  deck(k, root, warm ? 'warm' : 'cool');
  const xStretch = wider ? 1.46 : 1.68;
  const light = k.translucent(warm ? 0xe5aa79 : 0x9aceee, .80);
  const hull = k.material(warm ? 0x384f5b : 0x364c65);
  const bezel = k.material(warm ? 0x966f5f : 0x708d9c);
  const panes = k.group(root, 0, 2.58, -2.70);
  const outside = k.group(panes);
  const hole = k.own(new THREE.CircleGeometry(1.31, 64));
  const sky = k.art(outside, 'galaxy.webp', 0, 0, -.47, 1, 1, warm ? 0xbde0e1 : 0xa4d3fd);
  sky.geometry.dispose();
  sky.geometry = hole;
  sky.scale.set(xStretch, 1, 1);
  const starBox = makeStars(k, panes, { width: 3.3, height: 1.65, depth: .17, count: 78, seed: 151 });
  starBox.position.z = -.22;
  k.ring(panes, hull, 0, 0, -.19, 1.33, .31, 56).scale.x = xStretch;
  k.ring(panes, bezel, 0, 0, .074, 1.37, .121, 56).scale.x = xStretch;
  k.ring(panes, light, 0, 0, .14, 1.255, .013, 56).scale.x = xStretch;
  for (const side of [-1, 1]) {
    k.box(root, hull, side * 4.62, 2.10, -2.58, 4.25, 4.55, .65);
    k.box(root, p.ink, side * 4.47, 2.13, -2.18, 2.91, 3.15, .26);
    k.box(root, bezel, side * 3.11, 2.36, -2.00, .22, 3.51, .24).rotation.z = -side * .22;
    k.box(root, light, side * 3.03, 2.36, -1.866, .034, 3.49, .036).rotation.z = -side * .22;
    k.box(root, hull, side * 3.90, 4.26, -.18, .51, .43, 4.45);
  }
  k.box(root, hull, 0, .487, -2.64, 5.68, 1.20, .64);
  k.box(root, bezel, 0, 1.036, -2.26, 4.28, .082, .21);
  k.box(root, hull, 0, 4.34, -2.61, 6.20, .80, .57);
  const dome = new THREE.PointLight(warm ? 0xffaa69 : 0x91cbf5, warm ? 11 : 10, 7.6, 2);
  dome.position.set(0, 2.98, -.59);
  root.add(dome);
  anchor('window', panes);
  return { starBox, exterior: outside };
}

export function cabin(k, root, anchor) {
  const { starBox } = porthole(k, root, anchor);
  const locker = k.group(root, -2.74, -.098, -1.02);
  k.box(locker, p.ink, 0, .71, 0, .66, 1.4, .54);
  k.box(locker, p.blue, 0, .86, .294, .54, .83, .063);
  k.box(locker, p.steel, 0, .56, .343, .43, .078, .044);
  for (const x of [-.149, .15]) inventoryProp(k, locker, 'electrolyte', x, 1.43, .027, .34);
  anchor('electrolyte', locker, 0, 1.61, .03);
  anchor('ship-cabin', root, 0, 1.52, -1.15);
  return ({ time, motion }) => { starBox.position.x = motion ? Math.sin(time * .24) * .19 : .14; };
}

function servingBowl(k, parent, x, y, z, hasSoup = true) {
  const bowl = k.group(parent, x, y, z);
  const ceramic = k.material(0x9f8e6f, 'matte');
  k.cylinder(bowl, ceramic, 0, .044, 0, .108, .065, .091, 19, true);
  k.cylinder(bowl, ceramic, 0, .008, 0, .063, .063, .028);
  k.ring(bowl, 0xd3b893, 0, .093, 0, .108, .007).rotation.x = Math.PI / 2;
  if (hasSoup) k.cylinder(bowl, 0x99663e, 0, .079, 0, .097, .098, .008, 19);
  for (const x of [-.13, -.16]) k.box(bowl, 0xa87153, x, .032, -.01, .014, .014, .267).rotation.y = -.39;
  return bowl;
}

function visitorCat(k, parent, x, y, z, color) {
  const cat = k.group(parent, x, y, z);
  const eyes = k.material(0x342943, 'light');
  const glossy = k.material(color, 'matte');
  k.sphere(cat, glossy, 0, 0, 0, .29, .256, .217);
  for (const side of [-1, 1]) {
    const ear = k.mesh(cat, new THREE.ConeGeometry(.097, .16, 4), glossy, side * .173, .20, -.02);
    ear.rotation.z = -side * .33;
    k.sphere(cat, eyes, side * .084, .019, .207, .023, .041, .010);
    k.sphere(cat, glossy, side * .167, -.119, .15, .079, .059, .071);
  }
  k.sphere(cat, eyes, 0, -.035, .220, .021, .013, .007);
  return cat;
}

export function galley(k, root, anchor) {
  const { starBox } = porthole(k, root, anchor, { warm: true, wider: true });
  const stove = k.group(root, 0, -.098, .02);
  const copper = k.material(0x846558);
  const bronzed = k.material(0xaa8b72);
  k.cylinder(stove, p.ink, 0, .189, 0, .407, .461, .365, 12);
  k.cylinder(stove, copper, 0, .363, 0, .496, .453, .097, 12);
  k.cylinder(stove, p.black, 0, .423, 0, .349, .349, .068, 16);
  k.ring(stove, bronzed, 0, .448, 0, .31, .020, 16).rotation.x = Math.PI / 2;
  k.box(stove, p.ink, 0, .201, .416, .24, .130, .027);
  for (const x of [-.065, .059]) k.sphere(stove, copper, x, .205, .445, .037);
  const ring = k.ring(stove, k.translucent(0xff993f, .91), 0, .489, 0, .24, .036, 24);
  ring.rotation.x = Math.PI / 2;
  const glow = new THREE.PointLight(0xffa447, 12, 4.2, 2);
  glow.position.set(0, .74, .08);
  stove.add(glow);
  const flame = k.group(stove);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    k.sphere(flame, k.translucent(i % 2 ? 0xffa253 : 0xffcc66, .78), .237 * Math.sin(angle), .492, .237 * Math.cos(angle), .026, .087, .028).rotation.z = .22;
  }
  const pot = inventoryProp(k, stove, 'clam-noodles', 0, .514, 0, .75);
  const steam = k.group(stove);
  const bubbles = [];
  for (let i = 0; i < 9; i++) {
    const radius = .040 + .026 * valueNoise(i * 29);
    bubbles.push(k.sphere(steam, k.translucent(0xffd2a0, .72), 0, 0, 0, radius));
  }
  const puffs = Array.from({ length: 12 }, (_, i) => k.sphere(steam, k.translucent(0xffe6bf, .14 + .043 * (i % 4)), 0, 0, 0, .085));
  const hats = k.group(root, 0, .59, .03);
  const hatPair = [-1, 1].map(side => inventoryProp(k, hats, 'foil-hat-burnt', side * .66, 0, 0, .41));
  const bag = buildProp(k, root, 'bag');
  bag.root.position.set(-.78, -.09, .53);
  bag.root.rotation.y = .42;
  const table = k.group(root);
  k.cylinder(table, bronzed, 0, .252, .01, .91, .92, .065, 18);
  k.cylinder(table, copper, 0, .211, .01, .90, .82, .038, 18);
  servingBowl(k, table, -.63, .285, .19);
  servingBowl(k, table, .60, .285, .30);
  servingBowl(k, table, .37, .285, -.56);
  servingBowl(k, table, -.38, .285, -.55);
  servingBowl(k, table, .09, .285, .68);
  const guests = k.group(root);
  const visitorPositions = [[-.58, .0, -.95, 0xaaba83], [.44, -.00, -1.17, 0x89b2b9], [-1.77, .03, -.46, 0xc5a479]];
  const visitors = visitorPositions.map(mark => visitorCat(k, guests, ...mark));
  anchor('stove', stove, 0, .68, .05);
  anchor('noodle-pot', pot, 0, .16, .065);
  anchor('clam-noodles', pot, 0, .16, .065);
  anchor('burnt-hats', hats, 0, .13, .025);
  anchor('foil-hat-burnt', hats, 0, .13, .025);
  anchor('bowls', table, .35, .34, .31);
  anchor('bag', bag.root, 0, .31, .21);
  anchor('ship-galley', stove, 0, .68, .05);
  return ({ phase, time, motion, direction, props }) => {
    const merge = direction.beat === 'pv-3';
    const reveal = direction.beat === 'pv-2' || !props.includes('noodle-pot') && props.includes('foil-hat-burnt');
    const settled = !reveal && (direction.beat === 'cg' || direction.beat === 'result');
    const animation = motion ? phase : merge ? .77 : .59;
    const blend = merge ? THREE.MathUtils.smoothstep(animation, .14, .53) : 0;
    hats.visible = reveal || merge && blend < .997;
    bag.root.visible = reveal && props.includes('bag');
    for (const [i, hat] of hatPair.entries()) {
      const side = i ? 1 : -1;
      const entry = reveal ? THREE.MathUtils.smoothstep(animation, 0, 1) : .96;
      hat.position.set(side * (1.11 - entry * .53) * (1 - blend), -.12 + .27 * entry - .011 + .08 * blend, -.10 + entry * .19);
      hat.rotation.set(-.33 - blend * .32, side * (.35 + blend * 1.7), side * (.31 - blend * 2.37));
      hat.scale.setScalar(1 + blend * .13);
    }
    const heated = !reveal && (settled || !merge || blend > .78);
    pot.visible = heated;
    flame.visible = ring.visible = heated;
    steam.visible = heated;
    const heat = heated ? 1 : .07;
    glow.intensity = heat * (10 + (motion ? Math.sin(time * 8.1) * 2.8 : 1.3));
    const t = motion ? time : 2.64;
    flame.children.forEach((spark, i) => {
      spark.position.y = .481 + Math.sin(t * (8.4 + i * .21)) * .023;
    });
    bubbles.forEach((bubble, i) => {
      const f = (t * .61 + i * .284) % 1;
      bubble.position.set(Math.cos(i * 3.2) * .24, .645 + f * .13, Math.sin(i * 1.16) * .22);
      bubble.scale.setScalar(.027 * (1 - f * .67));
      bubble.material.opacity = .76 - f * .32;
    });
    puffs.forEach((puff, i) => {
      const f = (t * (.38 + i % 4 * .04) + i * .183) % 1;
      puff.position.set(Math.cos(i * 6.2 + f) * (.19 + f * .055), .67 + f * .91, (valueNoise(i * 4.63) - .5) * .49 + f * .08);
      puff.scale.set(.044 + f * .085, .039 + f * .133, .043 + f * .075);
      puff.material.opacity = (.29 - f * .26) * heat;
    });
    guests.visible = settled;
    visitors.forEach((cat, i) => {
      cat.position.y = visitorPositions[i][1] + .27 + (motion ? .03 * Math.sin(time * 2.55 + i) : 0);
      cat.rotation.y = .25 * (i - 1);
    });
    starBox.position.x = motion ? .16 * Math.sin(time * .48) : .13;
  };
}

export function desiccated(k, root, anchor) {
  const floor = k.group(root, -2.04, -.082, 1.94);
  const fur = k.material(0x8abcc0, 'matte');
  const edge = k.material(0x5c91a3, 'matte');
  const stain = k.material(0x244555, 'matte');
  const collapsed = k.group(floor);
  collapsed.rotation.y = -.26;
  k.sphere(collapsed, fur, 0, .022, 0, .48, .026, .32);
  for (const side of [-1, 1]) {
    const ear = k.mesh(collapsed, new THREE.ConeGeometry(.13, .252, 3), edge, side * .308, .02, -.244);
    ear.rotation.x = -Math.PI / 2;
    ear.rotation.z = side * .27;
    const crease = [[side * .37, .033, .046], [side * .27, .047, .10], [side * .20, .048, .073]];
    k.tube(collapsed, edge, crease, .009);
    k.sphere(collapsed, fur, side * .37, .032, .13, .119, .022, .077);
    const eye = k.sphere(collapsed, stain, side * .128, .046, .007, .073, .007, .015);
    eye.rotation.y = side * .14;
  }
  k.tube(collapsed, stain, [[-.038, .047, .079], [0, .051, .064], [.035, .048, .075]], .008);
  const glass = cup(k, k.group(floor, -.57, .105, .23), { empty: true });
  glass.scale.setScalar(1.24);
  glass.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(.61, .09, .79).normalize());
  anchor('floor', floor, -.16, .045, .09);
  anchor('desiccated', floor, -.16, .045, .09);
  anchor('water-cup', glass, .015, .135, .0);
  const service = k.group(floor, -.04, .025, .46);
  service.rotation.y = .33;
  service.scale.set(.41, .73, .71);
  dryCloth(k, service, 0xcdb49c);
  const fold = k.group(service, .014, .017, -.057);
  fold.scale.set(.94, .57, .73);
  dryCloth(k, fold, 0xd9c3ab);
  anchor('dry-cloth', service, 0, .047, 0);
  return ({ phase, motion, direction }) => {
    collapsed.visible = !motion || direction.beat !== 'pv-1' || phase >= .50;
    service.visible = direction.beat !== 'pv-1';
  };
}
