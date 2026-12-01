import * as THREE from 'three';
import { palette as p } from './kit.mjs';

const paperPaint = { ink: '#2b3e48', background: '#dfd2a8' };
export const photoArt = Object.freeze({
  'photo-night': 'observatory-sky.webp',
  'photo-light': 'campaign/opening.webp',
});

export function paper(k, root, heading, notes, width = .47, height = .29) {
  k.box(root, k.material(p.paper, 'matte'), 0, 0, 0, width, .013, height);
  const text = k.placard(root, [heading, ...notes], 0, .008, 0, width - .018, height - .015, paperPaint);
  text.rotation.x = -Math.PI / 2;
  return root;
}

export function cup(k, root, { empty = false, color = 0xadb9c9 } = {}) {
  const sides = k.material(color);
  k.cylinder(root, sides, 0, .018, 0, .078, .078, .035);
  k.cylinder(root, sides, 0, .10, 0, .104, .077, .185, 24, true);
  const inside = k.own(new THREE.MeshStandardMaterial({ color: 0x475973, side: THREE.BackSide, roughness: .32 }));
  k.cylinder(root, inside, 0, .104, 0, .100, .073, .183, 24, true);
  const rim = k.ring(root, k.material(0xc7d3d1), 0, .191, 0, .103, .010, 24);
  rim.rotation.x = Math.PI / 2;
  k.ring(root, k.material(color), .098, .10, 0, .055, .013);
  if (!empty) k.cylinder(root, k.material(0x53bbca, 'light'), 0, .142, 0, .094, .094, .006, 24);
  return root;
}

export function dryCloth(k, root, color = 0xc9bba7) {
  const surface = k.own(new THREE.MeshStandardMaterial({ color, roughness: .98, side: THREE.DoubleSide }));
  const geometry = new THREE.PlaneGeometry(.74, .43, 18, 9);
  const vertices = geometry.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    vertices.setZ(i, .031 * Math.sin(x * 17) + .021 * Math.cos(y * 15 + x * 7) + Math.abs(y) * .18);
  }
  geometry.computeVertexNormals();
  k.mesh(root, geometry, surface, 0, .06, 0).rotation.x = -Math.PI / 2;
  return root;
}

function installLamp(k, root) {
  k.cylinder(root, p.ink, 0, .026, 0, .156, .169, .052);
  k.tube(root, p.steel, [[0, .025, 0], [-.13, .21, -.045], [-.17, .36, -.08], [.00, .47, -.03], [.105, .435, .03]], .018);
  const head = k.group(root, .10, .42, .03);
  head.rotation.set(.23, 0, .35);
  k.cylinder(head, 0xa88b50, 0, 0, 0, .053, .138, .145);
  k.cylinder(head, k.material(0xffdc95, 'light'), 0, -.072, 0, .104, .104, .013);
  const light = new THREE.PointLight(0xffba72, 2.7, 1.85, 2);
  light.position.set(.11, .34, .07);
  root.add(light);
  return root;
}

function consoleTimer(k, root, clock) {
  k.box(root, p.black, 0, .101, 0, .43, .194, .21);
  k.box(root, p.steel, 0, .102, .101, .418, .17, .029);
  k.box(root, p.black, 0, .106, .118, .342, .107, .018);
  const cap = k.material(clock ? p.aqua : p.red, 'light');
  k.box(root, cap, .116, .210, 0, .063, .026, .074);
  const faces = ['02:40', '02:54', '02:31'].map(digits => k.placard(root, [clock ? '−3' : digits], 0, .109, .13, .326, .101, {
    ink: clock ? '#9af8ec' : '#ff9c81', background: '#18282c',
  }));
  return ({ direction }) => {
    const index = direction.chapter === 6 ? 1 : direction.chapter === 9 ? 2 : 0;
    for (const [i, face] of faces.entries()) face.visible = index === i;
  };
}


export function photo(k, root, id, width = .49, height = .36, actual = false) {
  k.box(root, p.paper, 0, 0, 0, width, height, .018);
  const image = k.art(root, photoArt[id], 0, .018, .011, width - .071, height - .075);
  if (actual) {
    const file = id === 'photo-light' ? 'station-lights' : 'night-sky';
    k.useArtWhenReady(image.material, `staging/photos/${file}.webp`);
  }
  return root;
}

export function crate(k, root, size = 1, index = 0) {
  const dressed = k.group(root);
  dressed.scale.setScalar(size);
  k.box(dressed, p.blue, 0, .286, 0, .57, .56, .51);
  const edge = k.material(p.steel);
  for (const x of [-.24, .24]) {
    k.box(dressed, edge, x, .3, .26, .057, .60, .038);
    k.box(dressed, edge, x, .54, 0, .056, .06, .54);
  }
  k.box(dressed, p.ink, 0, .444, .27, .214, .058, .024);
  k.placard(dressed, [`R / 0${index + 1}`], 0, .232, .267, .229, .108, paperPaint);
  return dressed;
}

function fallbackProp(k, id) {
  const root = new THREE.Group();
  if (id === 'electrolyte') {
    k.cylinder(root, k.material(0x7dccf5, 'matte'), 0, .152, 0, .078, .08, .284);
    k.cylinder(root, p.white, 0, .312, 0, .042, .046, .047);
    k.cylinder(root, 0xc2e0eb, 0, .16, 0, .081, .082, .095);
    k.placard(root, ['H₂O'], 0, .16, .083, .126, .07);
  } else if (id.startsWith('foil-hat')) {
    k.mesh(root, new THREE.IcosahedronGeometry(.176, 1), id.endsWith('burnt') ? 0x655f5a : p.steel, 0, .064, 0).scale.set(1, .62, .88);
    k.ring(root, p.steel, 0, .026, 0, .166, .013).rotation.x = Math.PI / 2;
  } else if (id === 'clam-noodles') {
    k.cylinder(root, p.steel, 0, .073, 0, .24, .15, .131, 16);
    k.cylinder(root, 0xc38146, 0, .135, 0, .213, .213, .009);
    for (let i = 0; i < 8; i++) {
      const shell = k.sphere(root, i % 2 ? 0x8f6851 : p.paper, .11 * Math.cos(i * .8), .154, .13 * Math.sin(i * .8), .056, .027, .03);
      shell.rotation.z = .22 * i;
    }
  } else if (id === 'fault-lamp') {
    k.box(root, p.black, 0, .048, 0, .27, .096, .19);
    k.sphere(root, k.material(p.amber, 'light'), 0, .105, 0, .105, .077, .08);
  } else if (id === 'drive-30tb') {
    for (const [i, x] of [-.13, .13].entries()) {
      k.box(root, p.steel, x, .035, 0, .222, .069, .34);
      paper(k, k.group(root, x, .075, 0), '15 TB', [`HDD 0${i + 1}`], .174, .23);
    }
  } else {
    const food = { 'ice-fu': 0x63b7de, 'lotus-sticks': 0xfad69b, 'summer-spirit': 0xa8dec2, 'butter-latte': 0xc08d61 };
    k.box(root, food[id] ?? p.blueLight, 0, .142, 0, .18, .283, .132);
    k.box(root, p.white, 0, .115, .069, .179, .092, .006);
  }
  return root;
}

export function inventoryProp(k, parent, id, x, y, z, size, rotation = null) {
  return k.prop(parent, id, x, y, z, size, fallbackProp(k, id), rotation);
}

const position = {
  'desk-lamp': [-2.78, .96, -.54], 'duty-sheet': [-2.89, .96, .14], 'name-badge': [-3.21, .96, .26],
  'water-cup': [-1.94, .204, 1.20], phone: [-2.53, .99, .04], 'hate-book': [-3.13, .96, .04],
  timer: [-2.53, .96, .17], 'time-clock': [-2.64, .96, -.29], receipt: [-2.97, .96, .20],
  'photo-night': [-2.74, 1.06, -.41], 'photo-light': [-2.74, 1.06, -.41], 'dry-cloth': [2.91, -.094, .64],
  sandbags: [2.71, -.096, .65], wrench: [2.64, .97, -.14], headphones: [-2.52, .97, -.20],
  transcript: [-3.01, .96, .07], 'archive-crates': [-3.56, -.091, -1.03], 'boarding-list': [-3.00, .96, .19],
  microphone: [3.05, .96, -.55], 'master-switch': [3.46, 1.16, -.95],
  'food-order': [-2.94, .96, .15], 'dust-cloth': [3.55, 1.03, -3.56], 'ghost-cup': [2.65, 1.13, -3.74],
  'power-cell': [3.18, -.09, -.90], electrolyte: [-2.59, .97, .27], 'ice-fu': [-3.10, .96, -.25],
  'lotus-sticks': [-3.32, .96, -.24], 'fault-lamp': [-2.63, .96, -.16], 'foil-hat': [-3.13, .96, -.24],
  'foil-hat-burnt': [-3.13, .96, -.24], 'clam-noodles': [-2.96, .96, -.10], 'drive-30tb': [-2.91, .97, .18],
  'summer-spirit': [-3.18, .96, -.17], fridge: [3.56, -.10, -1.85], 'verdict-chart': [-3.06, .96, .02],
  'butter-latte': [-2.62, .97, .18], 'virtual-b': [-2.71, .97, .07],
  'backup-meter': [3.28, 1.68, -1.40], 'bottle-note': [-2.82, .96, .27], bandage: [-2.73, .96, .16],
  'old-notebook': [-3.04, .96, .10], bag: [-2.87, -.098, .45], guidebook: [-3.05, .96, .22],
  'station-lights': [-2.05, -.099, -.45],
};

const tableProps = new Set(Object.keys(position).filter(key => !['water-cup', 'dry-cloth', 'dust-cloth', 'sandbags', 'archive-crates',
  'wrench', 'microphone', 'master-switch', 'ghost-cup', 'power-cell', 'fridge', 'backup-meter', 'bag', 'station-lights'].includes(key)));

export function supportTables(k, root) {
  const left = k.group(root, -2.96, -.10, -.22);
  k.box(left, p.blue, 0, 1.02, 0, 1.24, .08, 1.0);
  k.box(left, p.ink, 0, .93, 0, 1.13, .095, .88);
  for (const side of [-1, 1]) {
    k.box(left, p.ink, side * .53, .43, 0, .075, .88, .76);
    k.box(left, p.steel, side * .53, .033, 0, .116, .074, .80);
  }
  const right = k.group(root, 3.08, -.10, -.52);
  k.box(right, p.blue, 0, 1.02, 0, 1.26, .080, 1.16);
  for (const x of [-.55, .55]) k.box(right, p.ink, x, .48, 0, .091, .99, .88);
  return { left, right };
}

export function updateTables(tables, names, set) {
  tables.left.visible = names.some(id => tableProps.has(id) && !(set === 'shop' || set === 'shop-shutter'));
  tables.right.visible = names.some(id => id === 'microphone' || id === 'master-switch' || id === 'wrench');
}

export function buildProp(k, parent, id) {
  if (!Object.hasOwn(position, id)) return null;
  const root = k.group(parent, ...position[id]);
  let update;
  let offset = [.0, .10, .0];
  if (id === 'desk-lamp') {
    installLamp(k, root);
    offset = [.10, .40, .02];
  } else if (id === 'station-lights') {
    const stand = k.group(root);
    k.box(stand, p.ink, 0, .56, 0, .70, 1.12, .65);
    k.box(stand, p.blueLight, 0, 1.07, .025, .75, .095, .70);
    k.box(stand, p.black, .055, .95, .343, .57, .18, .051);
    for (let i = 0; i < 4; i++) k.box(stand, k.material(i < 2 ? 0x8aefec : 0x90af72, 'light'), i * .088 - .12, .974, .378, .034, .039, .018);
    const lamp = installLamp(k, k.group(root, -.11, 1.122, .05));
    lamp.rotation.y = -.26;
    const fill = new THREE.PointLight(0xffbb81, 5.2, 2.37, 2);
    fill.position.set(-.052, 1.47, .23);
    root.add(fill);
    offset = [.024, 1.33, .06];
  } else if (['duty-sheet', 'transcript', 'receipt', 'boarding-list', 'food-order', 'name-badge', 'bottle-note'].includes(id)) {
    const info = {
      'duty-sheet': ['9527', ['WATCH / A'], .48, .31], 'name-badge': ['9527', ['RX'], .21, .13],
      receipt: ['RECEIVED', ['9527 / RX'], .42, .24], 'boarding-list': ['BOARDING', ['9527 • ✓'], .46, .30],
      transcript: ['RX TRANSCRIPT', ['01 • 02 • 03'], .49, .29], 'food-order': ['TAKEOUT', ['ORDER / 287'], .36, .28],
      'bottle-note': ['你不止收了声音，', ['还把大家说话的时间', '一起留下来了。'], .24, .145],
    }[id];
    paper(k, root, ...info);
    root.rotation.y = id === 'name-badge' ? -.23 : .14;
    offset = [0, .01, 0];
  } else if (id === 'water-cup' || id === 'ghost-cup') {
    cup(k, root, { empty: id === 'ghost-cup', color: id === 'ghost-cup' ? 0x84cccc : 0xaabfc9 });
    if (id === 'ghost-cup') {
      k.ring(root, k.translucent(0xa2f2eb, .3), 0, .09, 0, .165, .006).rotation.x = Math.PI / 2;
      update = ({ time, motion, phase, direction }) => {
        root.position.y = position[id][1] + (motion ? Math.sin(time * 2.35) * .072 : .02);
        root.rotation.z = .12 * (motion ? Math.sin(time * 3.5) : 1);
        root.visible = Number(direction.scene) < 4 || phase < .61;
      };
    }
  } else if (id === 'timer' || id === 'time-clock') {
    update = consoleTimer(k, root, id === 'time-clock');
  } else if (id === 'phone') {
    k.box(root, p.ink, 0, .019, 0, .164, .037, .29);
    k.box(root, p.steel, 0, .022, 0, .155, .035, .276);
    const screen = k.placard(root, ['REC / 01', '∿∿∿∿'], 0, .043, 0, .132, .243, { ink: '#a1ebe9', background: '#214854' });
    screen.rotation.x = -Math.PI / 2;
    root.rotation.y = -.44;
    offset = [0, .04, 0];
  } else if (id === 'hate-book' || id === 'old-notebook') {
    const cover = id === 'hate-book' ? 0x763f4f : 0x565e54;
    k.box(root, cover, 0, .035, 0, .39, .070, .30);
    k.box(root, p.paper, .010, .034, 0, .376, .049, .283);
    k.box(root, cover, 0, .071, 0, .39, .023, .30);
    k.box(root, 0xa7715a, -.177, .077, 0, .044, .025, .302);
    const label = k.placard(root, [id === 'hate-book' ? 'WATCH LOG' : 'FIELD NOTES'], .015, .084, -.022, .25, .104,
      { ink: '#edcba5', background: id === 'hate-book' ? '#713f4d' : '#535e53' });
    label.rotation.x = -Math.PI / 2;
    offset = [0, .08, 0];
  } else if (id in photoArt) {
    photo(k, root, id);
    root.rotation.set(-.90, .13, .08);
    offset = [0, 0, 0];
  } else if (id === 'dry-cloth' || id === 'dust-cloth') {
    dryCloth(k, root, id === 'dust-cloth' ? 0x91a2ab : 0xdbcaba);
  } else if (id === 'sandbags') {
    for (let i = 0; i < 3; i++) {
      k.sphere(root, k.material(0xaf9277, 'matte'), i * .34 - .30, .07, i * .12, .23, .085, .136).rotation.y = -.58;
      k.tube(root, 0x795e50, [[i * .34 - .45, .11, i * .12], [i * .34 - .30, .16, i * .12], [i * .34 - .12, .11, i * .12]], .008);
    }
  } else if (id === 'wrench') {
    k.box(root, p.steel, 0, .023, 0, .055, .034, .24).rotation.y = .38;
    const jaw = k.ring(root, p.steel, .054, .028, .127, .048, .013, 12);
    jaw.rotation.x = -Math.PI / 2;
    k.ring(root, p.steel, -.053, .024, -.116, .031, .010).rotation.x = -Math.PI / 2;
  } else if (id === 'headphones') {
    const points = Array.from({ length: 13 }, (_, i) => {
      const theta = Math.PI * i / 12;
      return [.172 * Math.cos(theta), .15 * Math.sin(theta) + .08, 0];
    });
    k.tube(root, p.ink, points, .021);
    for (const side of [-1, 1]) {
      k.sphere(root, 0x171d2d, side * .155, .068, 0, .060, .078, .066);
      k.sphere(root, p.steel, side * .187, .068, 0, .045, .065, .059);
    }
  } else if (id === 'archive-crates') {
    for (const [i, offset] of [[-.24, 0, -.04], [.39, 0, .05], [-.24, .51, -.04]].entries()) {
      crate(k, k.group(root, ...offset), i === 2 ? .79 : .90, i);
    }
    offset = [.02, .51, .13];
  } else if (id === 'microphone') {
    k.cylinder(root, p.ink, 0, .022, 0, .144, .148, .049);
    k.tube(root, p.steel, [[0, .035, 0], [0, .19, 0], [0, .39, .084], [.02, .43, .18]], .019);
    k.sphere(root, p.black, .02, .437, .181, .049, .059, .093);
    k.ring(root, k.material(p.red, 'light'), .019, .433, .239, .040, .006);
    offset = [0, .40, .19];
  } else if (id === 'master-switch') {
    k.box(root, p.black, 0, -.124, 0, .50, .25, .45);
    k.box(root, p.steel, 0, .007, 0, .47, .035, .42);
    k.box(root, 0xa66a35, 0, .032, -.013, .31, .058, .24);
    const stem = k.group(root, 0, .071, 0);
    k.box(stem, p.ink, 0, .08, 0, .055, .18, .049);
    const grip = k.material(0xff785d, 'light');
    k.cylinder(stem, grip, 0, .178, 0, .037, .037, .23).rotation.z = Math.PI / 2;
    const light = k.material(p.aqua, 'light');
    k.box(root, light, .16, .049, .142, .045, .024, .048);
    update = ({ phase, direction }) => {
      stem.rotation.x = direction.beat?.includes('send') ? -.55 + phase * 1.05 : -.44;
    };
    offset = [0, .15, 0];
  } else if (id === 'bandage') {
    const strips = [-1, 1].map(side => k.box(root, k.material(0xd6b6a6, 'matte'), 0, .017 + side * .006, 0, .17, .010, .055));
    strips[0].rotation.y = .30;
    strips[1].rotation.y = -.39;
    k.box(root, p.paper, 0, .026, 0, .062, .008, .053);
    offset = [0, .036, 0];
  } else if (id === 'bag') {
    k.box(root, 0x355d62, 0, .273, 0, .47, .54, .31);
    k.box(root, 0x57928f, 0, .305, .157, .41, .36, .083);
    k.box(root, p.ink, 0, .17, .202, .40, .22, .063);
    k.tube(root, p.ink, [[-.102, .51, 0], [-.074, .595, 0], [.083, .604, 0], [.106, .51, 0]], .030);
    for (let i = 0; i < 3; i++) k.box(root, i === 0 ? p.amber : p.steel, (i - 1) * .105, .222, .236, .066, .053, .019);
    offset = [0, .31, .2];
  } else if (id === 'backup-meter') {
    k.box(root, p.ink, 0, -.33, -.1, .62, 1.31, .26);
    k.box(root, p.blueLight, 0, 0, .018, .57, .37, .15);
    k.box(root, p.black, 0, .076, .102, .47, .15, .035);
    for (let i = 0; i < 5; i++) k.box(root, k.material(i === 0 ? 0xff5366 : 0x40525e, 'light'), .083 * (i - 2), .077, .124, .060, .091, .018);
    k.placard(root, ['RESERVE'], 0, -.09, .100, .28, .071, { ink: '#ebc3c2' });
    offset = [0, .067, .15];
  } else if (id === 'power-cell') {
    k.box(root, p.ink, 0, .211, 0, .61, .42, .39);
    k.box(root, p.steel, 0, .221, .20, .54, .31, .023);
    for (let i = 0; i < 5; i++) k.box(root, k.material(i > 0 ? 0x4e555d : p.amber, 'light'), (i - 2) * .038, .267, .218, .029, .059, .012);
    k.placard(root, ['RESERVE'], 0, .126, .214, .25, .094);
    offset = [0, .22, .21];
  } else if (id === 'fridge') {
    k.box(root, p.steel, 0, .75, 0, .57, 1.5, .52);
    k.box(root, p.ink, 0, .94, .278, .47, .94, .045);
    k.box(root, p.blueLight, 0, .96, .308, .42, .46, .011);
    k.box(root, k.material(p.aqua, 'light'), -.123, .83, .322, .023, .44, .018);
    offset = [0, .85, .21];
  } else {
    const size = { electrolyte: .34, 'lotus-sticks': .29, 'fault-lamp': .28, 'drive-30tb': .58, 'clam-noodles': .44, 'foil-hat': .36, 'foil-hat-burnt': .36 };
    inventoryProp(k, root, id, 0, 0, 0, size[id] ?? .32);
    if (id === 'drive-30tb') update = ({ phase, motion }) => { root.position.z = position[id][2] + (motion ? .12 * phase : .12); };
  }
  return { root, update, offset: new THREE.Vector3(...offset) };
}
