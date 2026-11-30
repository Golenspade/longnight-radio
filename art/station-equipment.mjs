import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box, cable, disc, object, panel, ring } from '../src/instrument-parts.mjs';

// Authoring source for the transparent, static cockpit props. From a Vite-served
// page, renderStationEquipment() returns one WebP data URL per asset.
const material = (color, metalness = 0.15, roughness = 0.42) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });
const graphite = material('#213138', 0.54);
const steel = material('#b8c9c1', 0.83, 0.27);
const brass = material('#bd8951', 0.65, 0.3);
const bone = material('#e6e1c9', 0.42, 0.35);
const teal = material('#477876', 0.43);
const orange = material('#ea7546', 0.23);
const deep = material('#172d38', 0.25);

function rounded(parent, mat, x, y, z, w, h, d, radius) {
  return object(parent, new RoundedBoxGeometry(w, h, d, 4, radius), mat, x, y, z);
}
function oval(parent, mat, x, y, z, rx, ry, rz) {
  const part = object(parent, new THREE.SphereGeometry(1, 48, 32), mat, x, y, z);
  part.scale.set(rx, ry, rz);
  return part;
}

function glasses() {
  const root = new THREE.Group();
  const rim = material('#815538', 0.78, 0.24);
  const lens = material('#254459', 0.71, 0.2);
  const reflection = material('#83c2c8', 0.66, 0.19);
  for (const s of [-1, 1]) {
    const x = 0.48 * s;
    oval(root, lens, x, -0.02, 0.05, 0.403, 0.33, 0.07);
    const frame = ring(root, rim, x, -0.02, 0.103, 0.387, 0.048);
    frame.scale.y = 0.86;
    cable(
      root,
      reflection,
      [
        [x - 0.29, 0.1, 0.104],
        [x - 0.16, 0.245, 0.109],
        [x + 0.045, 0.263, 0.11],
      ],
      0.018,
    );
    disc(root, brass, s * 0.91, 0.095, 0.06, 0.066, 0.12);
    cable(
      root,
      rim,
      [
        [s * 0.9, 0.086, 0.05],
        [s * 0.92, 0.1, -0.39],
        [s * 0.79, 0.03, -1.0],
        [s * 0.68, -0.165, -1.24],
      ],
      0.045,
    );
    cable(
      root,
      graphite,
      [
        [s * 0.83, 0.05, -0.89],
        [s * 0.78, 0.015, -1.02],
        [s * 0.68, -0.165, -1.24],
      ],
      0.057,
    );
    oval(root, brass, s * 0.105, -0.005, -0.014, 0.037, 0.07, 0.05);
  }
  cable(
    root,
    brass,
    [
      [-0.13, 0.145, 0.08],
      [-0.065, 0.203, 0.103],
      [0, 0.221, 0.107],
      [0.065, 0.203, 0.103],
      [0.13, 0.145, 0.08],
    ],
    0.039,
  );
  return root;
}

function pack() {
  const root = new THREE.Group();
  const ochre = material('#cb8554', 0.04, 0.87);
  const tobacco = material('#834b36', 0.05, 0.73);
  const binding = material('#533c32', 0.06, 0.68);
  const canvas = material('#e7af75', 0.05, 0.82);
  for (const s of [-1, 1]) {
    cable(
      root,
      binding,
      [
        [s * 0.34, 0.58, -0.17],
        [s * 0.46, 0.34, -0.39],
        [s * 0.51, -0.29, -0.46],
        [s * 0.36, -0.63, -0.16],
      ],
      0.086,
    );
  }
  cable(
    root,
    binding,
    [
      [-0.2, 0.64, -0.03],
      [-0.18, 0.91, -0.075],
      [0, 0.96, -0.1],
      [0.18, 0.9, -0.08],
      [0.2, 0.65, -0.03],
    ],
    0.065,
  );
  rounded(root, binding, 0, 0.035, -0.01, 1.14, 1.46, 0.58, 0.24);
  rounded(root, ochre, 0, 0, 0.039, 1.16, 1.43, 0.59, 0.25);
  rounded(root, tobacco, 0, -0.585, 0.055, 1.08, 0.28, 0.57, 0.117);
  rounded(root, tobacco, 0, 0.32, 0.265, 1.04, 0.69, 0.23, 0.105);
  rounded(root, canvas, 0, 0.375, 0.314, 1.03, 0.55, 0.204, 0.093);
  for (const s of [-1, 1]) {
    rounded(root, binding, s * 0.306, 0.221, 0.415, 0.112, 0.61, 0.06, 0.024);
    rounded(root, brass, s * 0.306, 0.06, 0.454, 0.173, 0.166, 0.067, 0.027);
    rounded(root, tobacco, s * 0.306, 0.071, 0.486, 0.096, 0.081, 0.017, 0.011);
    rounded(root, tobacco, s * 0.572, -0.32, 0.036, 0.22, 0.49, 0.38, 0.093);
  }
  rounded(root, binding, 0, -0.328, 0.323, 0.82, 0.392, 0.22, 0.095);
  rounded(root, ochre, 0, -0.347, 0.364, 0.81, 0.345, 0.22, 0.1);
  box(root, brass, 0.025, -0.229, 0.477, 0.61, 0.024, 0.032);
  rounded(root, brass, 0.28, -0.283, 0.48, 0.036, 0.126, 0.049, 0.015).rotation.z = -0.24;
  return root;
}

function phone() {
  const root = new THREE.Group();
  panel(root, steel, 0, 0, 0, 1.0, 1.78, 0.156, 0.16);
  panel(root, graphite, 0, 0, 0.038, 0.998, 1.783, 0.136, 0.16);
  panel(root, deep, 0, 0, 0.114, 0.892, 1.633, 0.021, 0.122);
  const surface = document.createElement('canvas');
  surface.width = 240;
  surface.height = 440;
  const c = surface.getContext('2d');
  const background = c.createLinearGradient(0, 0, 190, 440);
  background.addColorStop(0, '#123748');
  background.addColorStop(0.55, '#386e89');
  background.addColorStop(1, '#a6d4cd');
  c.fillStyle = background;
  c.beginPath();
  c.roundRect(0, 0, 240, 440, 26);
  c.fill();
  c.save();
  c.clip();
  const layers = [
    ['#70aaa9', 258, 194],
    ['#376d77', 308, 245],
    ['#204858', 357, 307],
  ];
  for (const [color, base, peak] of layers) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-10, base);
    c.bezierCurveTo(70, peak, 118, base + 29, 250, peak - 28);
    c.lineTo(250, 450);
    c.lineTo(-10, 450);
    c.fill();
  }
  c.fillStyle = '#f2d3a1';
  c.beginPath();
  c.arc(169, 150, 31, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#d2efe4';
  for (const [x, y, r] of [
    [42, 93, 3],
    [102, 150, 2],
    [178, 67, 2],
    [68, 174, 2],
    [202, 89, 2],
  ]) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  for (const [i, col] of ['#f2b380', '#a7d1be', '#89aecb'].entries()) {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(36 + i * 63, 354, 44, 44, 11);
    c.fill();
  }
  c.fillStyle = '#bbd9ce';
  c.fillRect(82, 423, 76, 3);
  c.restore();
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  const display = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false });
  object(root, new THREE.PlaneGeometry(0.89, 1.635), display, 0, 0, 0.137);
  rounded(root, graphite, 0, 0.753, 0.147, 0.29, 0.068, 0.03, 0.033);
  disc(root, teal, 0.09, 0.753, 0.168, 0.015, 0.012);
  rounded(root, steel, -0.513, 0.299, -0.016, 0.047, 0.29, 0.094, 0.02);
  rounded(root, orange, 0.514, 0.133, -0.015, 0.043, 0.202, 0.084, 0.018);
  return root;
}

function receiver() {
  const root = new THREE.Group();
  const wheat = material('#d5b986', 0.3);
  const green = material('#5f8375', 0.3);
  rounded(root, graphite, 0, -0.095, -0.018, 1.64, 1.02, 0.46, 0.15);
  rounded(root, wheat, 0, -0.09, 0.035, 1.65, 1.0, 0.446, 0.14);
  rounded(root, green, 0, -0.1, 0.149, 1.58, 0.92, 0.27, 0.119);
  cable(
    root,
    graphite,
    [
      [-0.49, 0.33, -0.08],
      [-0.5, 0.64, -0.08],
      [-0.39, 0.719, -0.08],
      [0.38, 0.719, -0.08],
      [0.49, 0.637, -0.08],
      [0.49, 0.33, -0.08],
    ],
    0.056,
  );
  for (const s of [-1, 1]) rounded(root, brass, s * 0.492, 0.397, -0.08, 0.13, 0.088, 0.16, 0.033);
  const antenna = [
    [-0.57, 0.38, -0.13],
    [-0.77, 0.67, -0.13],
    [-1.055, 1.035, -0.13],
  ];
  cable(root, steel, antenna, 0.025);
  cable(root, graphite, [antenna[0], [-0.683, 0.547, -0.13]], 0.046);
  oval(root, graphite, -1.055, 1.035, -0.13, 0.045, 0.045, 0.045);
  disc(root, graphite, -0.298, -0.088, 0.306, 0.352, 0.065);
  disc(root, deep, -0.298, -0.088, 0.35, 0.303, 0.042);
  ring(root, wheat, -0.298, -0.088, 0.361, 0.321, 0.023);
  for (let i = -3; i <= 3; i++) {
    const y = i * 0.072,
      width = 2 * Math.sqrt(0.282 ** 2 - y * y);
    rounded(root, green, -0.298, -0.088 + y, 0.38, width, 0.032, 0.034, 0.015);
  }
  panel(root, graphite, 0.391, 0.118, 0.313, 0.56, 0.22, 0.05, 0.032);
  panel(root, material('#b5c9a5'), 0.391, 0.123, 0.344, 0.486, 0.127, 0.023, 0.011);
  for (let i = 0; i < 8; i++) box(root, teal, 0.195 + i * 0.056, 0.102, 0.358, 0.012, i % 2 ? 0.034 : 0.06, 0.012);
  box(root, orange, 0.391, 0.125, 0.369, 0.021, 0.111, 0.014);
  for (const x of [0.249, 0.546]) {
    disc(root, graphite, x, -0.182, 0.317, 0.115, 0.081);
    disc(root, bone, x, -0.182, 0.366, 0.085, 0.042);
    box(root, brass, x, -0.146, 0.391, 0.018, 0.06, 0.015).rotation.z = -0.44;
  }
  return root;
}

function helmet() {
  const root = new THREE.Group();
  const ceramic = material('#d4d6c5', 0.48, 0.37);
  const darkCeramic = material('#7c9388', 0.47, 0.38);
  const gasket = material('#253b3c', 0.19, 0.63);
  const copper = material('#b57850', 0.65, 0.32);
  const glass = new THREE.ShaderMaterial({
    uniforms: {
      shadow: { value: new THREE.Color('#102730') },
      horizon: { value: new THREE.Color('#668b87') },
    },
    vertexShader: `varying vec2 glassPoint;
      void main() {
        glassPoint = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `varying vec2 glassPoint;
      uniform vec3 shadow;
      uniform vec3 horizon;
      void main() {
        vec2 p = glassPoint;
        float sky = .60 * exp(-3.4 * length((p - vec2(-.65,.44)) * vec2(.64,1.5)));
        float rim = .20 * smoothstep(.45,1.,length(p / vec2(1.36,.55)));
        float lower = .12 * exp(-16. * abs(p.y + .44 + .045 * p.x));
        gl_FragColor = vec4(mix(shadow,horizon,sky + rim + lower),1.);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  oval(root, darkCeramic, 0, 0.05, -0.16, 1.42, 0.742, 0.49);
  oval(root, ceramic, 0, 0.115, -0.12, 1.404, 0.733, 0.51);
  for (const s of [-1, 1]) {
    rounded(root, gasket, s * 1.355, -0.026, -0.01, 0.24, 0.46, 0.42, 0.108);
    rounded(root, darkCeramic, s * 1.399, -0.025, 0.092, 0.18, 0.384, 0.318, 0.081);
    rounded(root, copper, s * 1.437, -0.027, 0.133, 0.081, 0.218, 0.213, 0.038);
  }
  // The visor and its pressure seal share a more vertical sidewall than the crown.
  panel(root, gasket, 0, 0.028, 0.31, 2.59, 1.094, 0.2, 0.49);
  panel(root, darkCeramic, 0, 0.028, 0.397, 2.55, 1.063, 0.084, 0.48);
  panel(root, gasket, 0, 0.025, 0.439, 2.47, 0.987, 0.06, 0.457);
  panel(root, glass, 0, 0.025, 0.466, 2.39, 0.922, 0.05, 0.432);
  // The locking collar sits forward of the lower shell; bands stay visible in the front elevation.
  oval(root, gasket, 0, -0.584, 0.237, 1.033, 0.173, 0.297);
  oval(root, darkCeramic, 0, -0.628, 0.268, 0.99, 0.129, 0.304);
  oval(root, copper, 0, -0.642, 0.283, 0.961, 0.073, 0.317);
  oval(root, gasket, 0, -0.664, 0.305, 0.942, 0.072, 0.321);
  rounded(root, darkCeramic, 0, -0.638, 0.589, 0.41, 0.128, 0.075, 0.039);
  rounded(root, bone, 0, -0.632, 0.629, 0.3, 0.072, 0.038, 0.024);
  for (const s of [-1, 1]) {
    cable(
      root,
      bone,
      [
        [s * 0.37, 0.646, 0.172],
        [s * 0.58, 0.607, 0.173],
        [s * 0.83, 0.52, 0.158],
      ],
      0.015,
    );
    disc(root, brass, s * 1.32, -0.19, 0.289, 0.048, 0.028);
    disc(root, graphite, s * 1.32, -0.19, 0.309, 0.024, 0.012);
  }
  // Highlights follow only the lip of the glass, leaving its centre free for the live HUD.
  cable(
    root,
    material('#709993', 0.48),
    [
      [-1.108, 0.183, 0.495],
      [-1.048, 0.302, 0.496],
      [-0.921, 0.402, 0.497],
      [-0.757, 0.451, 0.497],
    ],
    0.014,
  );
  cable(
    root,
    material('#678d87', 0.46),
    [
      [0.865, -0.387, 0.496],
      [1.031, -0.302, 0.496],
      [1.117, -0.181, 0.496],
    ],
    0.012,
  );
  return root;
}

const shots = {
  glasses: { make: glasses, eye: [1.12, 1.38, 4.75], roll: -0.11 },
  backpack: { make: pack, eye: [2.14, 1.1, 4.75], roll: -0.1 },
  phone: { make: phone, eye: [-2.1, 1.15, 4.75], roll: -0.23 },
  radio: { make: receiver, eye: [1.73, 1.05, 4.75], roll: 0.045 },
  helmet: { make: helmet, eye: [0, 0.075, 5], roll: 0 },
};

export function renderStationEquipment() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.045);
  const scene = new THREE.Scene();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.69;
  scene.add(new THREE.HemisphereLight(0xfff6de, 0x708997, 1.4));
  for (const [color, power, position] of [
    [0xfff2d9, 2.35, [-3, 5, 4]],
    [0xb4dee2, 1.05, [4, 1, -2]],
  ]) {
    const lamp = new THREE.DirectionalLight(color, power);
    lamp.position.set(...position);
    scene.add(lamp);
  }
  const images = {};
  for (const [name, shot] of Object.entries(shots)) {
    const helm = name === 'helmet';
    const w = helm ? 940 : 360,
      h = helm ? 512 : 284;
    renderer.setSize(w, h, false);
    const model = shot.make();
    model.rotation.z = shot.roll;
    scene.add(model);
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.01, 32);
    camera.position.set(...shot.eye);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3();
    const v = new THREE.Vector3();
    model.traverse((child) => {
      if (!child.isMesh) return;
      const pos = child.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++)
        bounds.expandByPoint(
          v.fromBufferAttribute(pos, i).applyMatrix4(child.matrixWorld).applyMatrix4(camera.matrixWorldInverse),
        );
    });
    const center = bounds.getCenter(new THREE.Vector3()),
      size = bounds.getSize(new THREE.Vector3());
    const height = Math.max(size.y, (size.x * h) / w) * (helm ? 1.015 : 1.045);
    const width = (height * w) / h;
    camera.left = center.x - width / 2;
    camera.right = center.x + width / 2;
    camera.bottom = center.y - height / 2;
    camera.top = center.y + height / 2;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    images[name] = renderer.domElement.toDataURL('image/webp', 0.96);
    scene.remove(model);
    model.traverse((child) => {
      if (child.isMesh) child.geometry.dispose();
    });
  }
  room.dispose();
  env.dispose();
  pmrem.dispose();
  renderer.dispose();
  return images;
}
