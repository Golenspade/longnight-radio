import * as THREE from 'three';
import { makeStars, palette as p, valueNoise } from './kit.mjs';
import { inventoryProp, photo } from './props.mjs';

export function shutter(k, root, anchor) {
  const kiosk = k.group(root, 3.48, -.10, -1.28);
  kiosk.rotation.y = -.15;
  const opening = k.group(kiosk);
  k.box(opening, p.black, 0, 1.45, -.24, 2.38, 2.92, .20);
  const steel = k.material(0x9cabac);
  for (const x of [-1.16, 1.16]) {
    k.box(opening, p.ink, x, 1.54, -.03, .18, 3.10, .35);
    k.box(opening, steel, x, 1.55, .166, .071, 2.89, .072);
  }
  k.box(opening, p.ink, 0, 3.04, -.025, 2.55, .24, .38);
  k.placard(opening, ['02 / SUPPLY'], 0, 3.045, .173, .90, .155, { ink: '#eedca1' });
  k.box(opening, k.material(p.amber, 'light'), 0, .46, .002, 2.10, .035, .042);
  const goods = k.group(opening, .50, .17, -.05);
  anchor('electrolyte', inventoryProp(k, goods, 'electrolyte', -.62, 0, .07, .38), 0, .18, .02);
  anchor('fault-lamp', inventoryProp(k, goods, 'fault-lamp', .05, 0, .08, .38), 0, .18, .02);
  anchor('ice-fu', inventoryProp(k, goods, 'ice-fu', -.24, 0, .08, .31), 0, .14, .02);
  inventoryProp(k, goods, 'lotus-sticks', .49, 0, .06, .43);
  const slats = [];
  for (let i = 0; i < 17; i++) {
    const slat = k.box(opening, i % 2 ? steel : p.blueLight, 0, .15 + i * .164, .094, 2.22, .148, .051);
    slats.push(slat);
  }
  anchor('shop-shutter', kiosk, 0, 1.63, .12);
  anchor('door', kiosk, 0, 1.63, .12);
  anchor('counter', goods, 0, .28, .12);
  return ({ phase, direction, motion }) => {
    const entry = direction.chapter === 1 && direction.scene === 5 && (!direction.beat || ['shutter-open', 'arrival', 'open', 'intro', 'opening'].includes(direction.beat));
    const openingHeight = entry && motion ? .25 + 1.18 * phase : 1.22;
    for (const [i, slat] of slats.entries()) {
      slat.position.y = openingHeight + i * .164;
      slat.visible = slat.position.y < 2.94;
    }
  };
}

export function southConsole(k, root, anchor) {
  const panel = k.group(root, -3.64, -.1, -2.64);
  panel.rotation.y = .21;
  k.box(panel, p.ink, 0, .64, 0, 1.86, 1.28, .92);
  k.box(panel, p.steel, 0, 1.31, .057, 1.95, .11, .98);
  k.box(panel, p.black, 0, .92, .49, 1.55, .45, .088);
  k.placard(panel, ['SOUTH / WATCH'], 0, .96, .559, 1.18, .22, { ink: '#abdfde' });
  for (let i = 0; i < 6; i++) k.box(panel, k.material(i === 1 ? p.amber : 0x65a0bf, 'light'), (i - 2.5) * .16, .68, .546, .054, .024, .026);
  anchor('south-console', panel, 0, 1.03, .56);
}

export function coolant(k, root, anchor) {
  const rig = k.group(root, 2.80, -.098, -.48);
  const pipe = k.material(0x91a4ae);
  const fixture = k.material(0x5e7688);
  const water = k.translucent(0x8febf4, .67);
  k.box(rig, fixture, .42, 1.09, -.63, .27, 2.15, .27);
  k.tube(rig, pipe, [[.43, .15, -.50], [.43, 1.00, -.49], [.43, 2.0, -.48], [.35, 2.19, -.33], [.15, 2.27, -.07]], .086, 21);
  k.tube(rig, pipe, [[-.12, 2.27, -.035], [-.39, 2.28, -.06], [-.74, 2.37, -.26], [-.90, 2.38, -.57]], .086, 21);
  k.ring(rig, fixture, .103, 2.272, -.046, .096, .019).rotation.y = Math.PI / 2;
  k.ring(rig, fixture, -.108, 2.272, -.037, .096, .019).rotation.y = Math.PI / 2;
  const leak = k.group(rig);
  const streams = [];
  for (let i = 0; i < 4; i++) {
    const drift = (i - 1.4) * .087;
    streams.push(k.tube(leak, k.translucent(i % 2 ? 0x6bc1df : 0xb0eef6, .58), [
      [0, 2.24, -.01], [drift * .5, 2.10, .13], [drift, 1.35, .27 + drift], [drift * 2, .01, .89 + drift],
    ], .011 + i * .004));
  }
  const drops = Array.from({ length: 21 }, (_, i) => k.sphere(leak, water, 0, 0, 0, .012 + (i % 3) * .006, .035, .016));
  const patch = k.cylinder(rig, 0xad8e63, 0, 2.272, -.05, .107, .107, .31, 16);
  patch.rotation.z = Math.PI / 2;
  const pool = k.group(root, 2.90, -.083, .92);
  for (const [x, z, sx, sz] of [[0, 0, 1.21, .59], [.69, .29, .87, .40], [-.52, .31, .55, .57], [.40, -.40, .76, .60]]) {
    const waterPlane = k.mesh(pool, new THREE.CircleGeometry(1, 40), k.translucent(0x64a5c1, .39), x, 0, z);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.scale.set(sx, sz, 1);
  }
  for (let i = 0; i < 6; i++) {
    const streak = k.box(pool, k.translucent(0xb1f0fa, .18), (i - 2.5) * .32, .005, .18 + Math.sin(i * 2) * .26, .12 + (i % 3) * .08, .007, .038);
    streak.rotation.y = -.26;
  }
  const ripples = Array.from({ length: 4 }, () => {
    const line = k.ring(pool, k.translucent(0xa8dce6, .45), -.10, .011, -.26, 1, .007);
    line.rotation.x = -Math.PI / 2;
    return line;
  });
  anchor('coolant-leak', rig, 0, 2.25, -.02);
  anchor('coolant-pipe', rig, 0, 2.25, -.02);
  anchor('puddle', pool);
  return ({ time, phase, motion, direction }) => {
    const ending = /seal|fixed|mop|stop|clear|repair-done/.test(direction.beat ?? '');
    const strength = ending ? 1 - phase : direction.scene >= 3 ? .43 : 1;
    leak.visible = strength > .07;
    patch.visible = strength < .55;
    for (const [i, stream] of streams.entries()) stream.visible = strength > i * .17;
    drops.forEach((drop, i) => {
      const t = motion ? (time * 1.46 + i * .109) % 1 : i / drops.length;
      drop.position.set(Math.sin(i * 1.8) * t * .46, 2.24 - t * t * 2.26, t * .67 + Math.cos(i) * t * .15);
    });
    ripples.forEach((ripple, i) => {
      const t = motion ? (time * .69 + i / ripples.length) % 1 : (i + .4) / ripples.length;
      ripple.scale.set(.06 + t * .62, .045 + t * .38, .87);
      ripple.material.opacity = (1 - t) * (.14 + .43 * strength);
    });
    const extent = .64 + .36 * (ending ? strength : phase);
    pool.scale.set(extent, 1, extent);
  };
}

function meters(k, parent, anchor, { live = false } = {}) {
  const rig = k.group(parent, 0, 2.72, -2.40);
  k.box(rig, p.ink, 0, 0, 0, 2.78, .97, .26);
  k.box(rig, p.steel, 0, 0, .15, 2.72, .92, .048);
  k.box(rig, 0x12283b, 0, .019, .180, 2.56, .70, .036);
  for (const y of [-.24, -.10, .04, .18, .32]) k.box(rig, k.translucent(0x668b94, .40), 0, y, .202, 2.43, .004, .004);
  for (let i = 0; i < 13; i++) k.box(rig, k.translucent(0x668b94, .35), (i - 6) * .201, .038, .202, .005, .572, .004);
  for (const side of [-1, 1]) {
    k.cylinder(rig, p.ink, side * 1.08, -.364, .186, .049, .049, .042).rotation.x = Math.PI / 2;
    k.ring(rig, p.steel, side * 1.08, -.366, .218, .039, .006);
  }
  k.placard(rig, [live ? 'DEEP SPACE  /  RX' : 'RX 01  +  RX 02'], 0, -.36, .181, .98, .12, { ink: '#abdcd8' });
  const lines = [p.aqua, 0xfba772, 0xd190ed].map((color, lane) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(74 * 3), 3));
    const line = k.polyline(rig, color, geometry);
    line.frustumCulled = false;
    line.renderOrder = 4 + lane;
    return line;
  });
  return {
    rig, update: ({ time, direction, motion }) => {
      time = motion ? time : .37;
      lines.forEach((line, lane) => {
        const positions = line.geometry.getAttribute('position');
        const waveSpeed = 1.5 + lane * .22;
        const spike = .68 + .08 * Math.cos(time * .93);
        const heard = direction.beat ?? '';
        const tune = heard.includes('delivery') ? 1 : heard.includes('collab') ? 0 : -1;
        const weak = direction.scene >= 5 && !live ? .2 : 1;
        line.visible = !live || lane === 0;
        for (let i = 0; i < positions.count; i++) {
          const x = i / (positions.count - 1);
          const middle = x * 2.48 - 1.24;
          const other = .04 * Math.cos(x * (7 + lane) * Math.PI + time * waveSpeed);
          const strength = weak * (tune === -1 || tune === lane ? 1 : .27);
          const profile = Math.sin((x + lane * .031) * 31 + time * waveSpeed)
            * Math.pow(.5 + .5 * Math.sin((x + lane * .07) * 8 * Math.PI - time * .34), 2) * .125;
          const point = live ? other * .19 + .27 * Math.exp(-Math.pow((x - spike) * 80, 2)) : profile * strength + other;
          positions.setXYZ(i, middle, (1 - lane) * .117 + point, .212 + lane * .001);
        }
        positions.needsUpdate = true;
      });
    },
  };
}

export function crosstalk(k, root, anchor) {
  const { rig, update } = meters(k, root, anchor);
  const speaker = k.group(root, 1.84, 2.59, -2.35);
  k.box(speaker, p.ink, 0, 0, 0, .49, .56, .26);
  for (let i = 0; i < 8; i++) k.box(speaker, p.steel, 0, (i - 3.5) * .045, .147, .32, .014, .023);
  const marker = k.box(speaker, k.material(p.amber, 'light'), .14, -.226, .15, .047, .021, .021);
  anchor('crosstalk', rig, 0, .03, .2);
  anchor('scope', rig, 0, .03, .2);
  return context => {
    update(context);
    marker.visible = !context.motion || Math.cos(context.time * 8.2) > -.2;
  };
}

export function overload(k, root, anchor) {
  const rig = k.group(root, 3.18, 1.90, -1.47);
  const shell = k.material(p.ink);
  k.box(rig, shell, 0, -.73, -.14, .94, 2.17, .53);
  k.box(rig, p.steel, 0, -.01, .138, .72, .49, .075);
  for (let i = 0; i < 8; i++) k.box(rig, shell, 0, (i - 3.5) * .049, .185, .58, .029, .029);
  const beacon = k.cylinder(rig, k.translucent(p.red, .86), .22, .44, 0, .112, .15, .21);
  k.cylinder(rig, shell, .22, .305, 0, .15, .15, .06);
  const red = new THREE.PointLight(p.red, 4, 3.85, 2);
  red.position.set(.22, .52, .26);
  rig.add(red);
  const vapor = Array.from({ length: 12 }, (_, i) =>
    k.sphere(rig, k.translucent(i % 3 ? 0xb8cbd8 : 0xf0e6d2, .15), 0, 0, 0, .12));
  const fan = k.group(rig, -.01, -.69, .163);
  k.ring(fan, p.steel, 0, 0, 0, .23, .026);
  k.cylinder(fan, shell, 0, 0, -.026, .23, .23, .051).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const blade = k.group(fan);
    blade.rotation.z = i * Math.PI * .4;
    k.box(blade, p.blueLight, 0, .104, .003, .077, .173, .024).rotation.z = .57;
  }
  anchor('overload', rig, 0, .06, .16);
  anchor('smoke', rig, 0, .27, .28);
  return ({ time, phase, motion, direction }) => {
    const lively = direction.scene === 1 ? 1 : direction.scene === 2 ? .66 : .30;
    const flare = motion ? .67 + .33 * Math.cos(time * 10) : .82;
    beacon.material.opacity = .44 + flare * lively * .52;
    red.intensity = (2 + 5 * flare) * lively;
    fan.rotation.z = motion ? time * 4.2 : .55;
    for (const [i, puff] of vapor.entries()) {
      const f = motion ? (time * (.47 + (i % 3) * .038) + i * .111) % 1 : i / vapor.length;
      puff.material.opacity = (.38 - f * .30) * lively * (.8 + phase * .2);
      puff.position.set(-.05 + Math.sin(i * 2.4 + f * 2.6) * (.057 + f * .21) - f * .24, .07 + f * .74, .176 + f * .55);
      puff.scale.set(.05 + f * .25, .047 + f * .17, .045 + f * .15);
    }
  };
}

export function storm(k, root, anchor) {
  const window = k.group(root, 0, 2.75, -5.2);
  const glow = k.translucent(0xe8547d, .23);
  const cloud = k.mesh(window, new THREE.PlaneGeometry(18, 4.5), glow, 0, .1, -.63);
  const bolts = [];
  for (let n = 0; n < 6; n++) {
    const arc = k.group(window, (n - 2.5) * 2.14 + .39, .84, (n % 2) * .13);
    const points = [];
    for (let i = 0; i < 8; i++) points.push([valueNoise(n * 13 + i) * .55 + i * .11, .65 - i * .31, 0]);
    k.tube(arc, k.translucent(0xff9bbf, .45), points, .029, 24);
    k.tube(arc, k.material(0xffdfeb, 'light'), points, .010, 24);
    k.line(arc, 0xf276bf, [points[2], [points[2][0] - .28, points[2][1] - .32, 0], [points[2][0] - .88, points[2][1] - .65, 0]]);
    bolts.push(arc);
  }
  const alert = k.group(root, 0, 3.91, -4.24);
  const barrier = k.translucent(p.red, .75);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) k.box(alert, barrier, side * (1.10 + j * 1.31), .00, .021, .83, .037, .044);
  }
  const lamp = new THREE.PointLight(p.red, 15, 7, 2);
  lamp.position.set(0, 3.28, -2.8);
  root.add(lamp);
  anchor('magnetic-storm', window);
  anchor('window', window);
  return ({ time, motion, phase, direction }) => {
    const retiring = direction.scene === 4 && /retreat|clear|foil|end|leave/.test(direction.beat ?? '');
    const wave = motion ? Math.pow(Math.max(0, Math.sin(time * 6.47) * Math.cos(time * 2.67)), 2) : .73;
    const strength = retiring ? .22 * (1 - phase) : direction.scene >= 4 ? .54 : 1;
    cloud.material.opacity = (.15 + .24 * wave) * strength;
    barrier.opacity = (.37 + .58 * wave) * strength;
    lamp.intensity = (5 + 23 * wave) * strength;
    bolts.forEach((bolt, i) => { bolt.visible = strength > .28 && (motion ? (i + Math.floor(time * 2.2)) % 3 === 0 && wave > .19 : i % 2 === 0); });
  };
}

export function deepSpace(k, root, anchor) {
  const scenery = k.group(root, 0, 2.7, -5.47);
  k.art(scenery, 'galaxy.webp', 0, 1.3, -3.70, 17.6, 9.7, 0x91adc6);
  const stars = makeStars(k, scenery, { width: 19, height: 4.2, depth: 2, count: 145, seed: 501 });
  const route = k.group(scenery, 0, -.05, .08);
  const trace = [[-3.62, -.83, 0], [-2.39, -.22, .10], [-1.48, -.32, .15], [-.62, .19, .21],
    [.25, .18, .34], [1.20, .63, .42], [2.03, .52, .51], [2.85, .91, .54], [3.56, 1.25, .58]];
  k.tube(route, k.translucent(0xffdcaa, .56), trace, .020, 46);
  for (const [i, [x, y, z]] of trace.entries()) {
    k.sphere(route, k.material(i === trace.length - 1 ? 0xffe7bd : 0xdba86b, 'light'), x, y, z, i % 3 ? .047 : .071);
    if (i % 3 === 0) k.ring(route, k.translucent(0xffd9a2, .45), x, y, z, .11, .006);
  }
  const { rig, update } = meters(k, root, anchor, { live: true });
  rig.position.set(2.83, 2.31, -3.20);
  rig.scale.setScalar(.70);
  rig.rotation.y = -.10;
  anchor('window', scenery);
  anchor('deep-space', scenery);
  anchor('station-signal', route, 2.06, .56, .51);
  anchor('scope', rig, 0, .03, .20);
  return context => {
    update(context);
    route.visible = context.direction.scene >= 4 || context.props.includes('station-signal');
    const pulse = context.motion ? Math.cos(context.time * 1.8) * .04 : 0;
    stars.position.y = pulse;
  };
}

export function prep(k, root, anchor) {
  const rig = k.group(root, 3.60, -.10, -2.61);
  k.box(rig, p.ink, 0, 1.21, 0, .78, 2.42, .62);
  k.box(rig, p.steel, 0, 1.23, .324, .73, 2.1, .067);
  k.placard(rig, ['FLIGHT / RX'], 0, 2.12, .363, .54, .21);
  const glow = k.material(p.aqua, 'light');
  const standby = k.material(0x5f7382, 'light');
  const slots = Array.from({ length: 7 }, (_, i) => {
    const y = .49 + i * .214;
    k.box(rig, p.black, 0, y, .368, .556, .149, .045);
    return k.box(rig, standby, .169, y + .01, .397, .052, .063, .024);
  });
  anchor('launch-prep', rig, 0, 1.31, .39);
  return ({ phase, motion }) => {
    for (const [i, slot] of slots.entries()) slot.material = i <= (motion ? phase * slots.length : slots.length) ? glow : standby;
  };
}

function mountedPhoto(k, parent, id, path, x, y, w, h) {
  const card = k.group(parent, x, y, .123);
  if (id) {
    photo(k, card, id, w, h);
  } else {
    card.position.z = .152;
    k.box(card, p.paper, 0, 0, 0, w, h, .016);
    k.art(card, path, 0, .021, .013, w - .058, h - .076);
  }
  return card;
}

export function broadcast(k, root, anchor) {
  const bridge = k.group(root);
  const gold = k.translucent(0xffdf9e, .74);
  for (const [i, x] of [-3.56, -.26, .84, 3.83].entries()) {
    const beam = k.box(bridge, gold, x, 2.57, -4.19 - (i % 2) * .02, .041, 2.75, .061);
    beam.rotation.z = -.244;
  }
  k.box(bridge, p.ink, 0, 3.92, -2.90, 4.44, .22, .63);
  k.box(bridge, p.blueLight, 0, 3.80, -2.59, 4.29, .08, .082);
  const lamps = [-1.7, -.94, -.19, .58, 1.33].map(x => k.box(bridge, gold, x, 3.905, -2.57, .22, .054, .037));
  const board = k.group(root, 0, 2.90, -2.88);
  k.box(board, p.ink, 0, 0, 0, 3.43, 1.64, .21);
  k.box(board, 0x243951, 0, -.018, .111, 3.26, 1.48, .043);
  k.placard(board, ['RX / RETURN'], 0, .673, .141, 1.29, .163, { ink: '#FFE4AA', background: '#203851' });
  const submissions = 'campaign/bonus-photos';
  const photos = [
    mountedPhoto(k, board, null, `${submissions}/03-canyon.webp`, -1.16, .298, .322, .526),
    mountedPhoto(k, board, null, `${submissions}/01-dusk.webp`, .045, -.55, .439, .359),
    mountedPhoto(k, board, null, `${submissions}/05-street.webp`, 1.17, .298, .306, .550),
    mountedPhoto(k, board, null, `${submissions}/02-surf.webp`, 1.15, -.315, .306, .498),
    mountedPhoto(k, board, null, `${submissions}/04-fields.webp`, -1.13, -.321, .329, .496),
  ];
  const choice = Object.fromEntries(['photo-night', 'photo-light'].map(id => [id, mountedPhoto(k, board, id, null, .015, .125, 1.66, .96)]));
  const capture = k.box(board, k.translucent(0xffdc8c, .82), .015, .125, .106, 1.72, 1.008, .040);
  anchor('window', bridge, 0, 2.83, -4.85);
  anchor('broadcast', bridge, 0, 2.68, -2.65);
  anchor('photo-wall', board, 0, .02, .138);
  return ({ direction, props, phase, motion, shot }) => {
    const shown = direction.scene === 4 || props.includes('photo-wall');
    board.visible = shown;
    gold.opacity = direction.scene === 5 ? .66 + phase * .22 : .32;
    for (const [i, lamp] of lamps.entries()) lamp.visible = direction.scene >= 3 || !motion || phase * lamps.length >= i - 1;
    const picked = shot.photo === 'photo-light' || direction.variant?.includes('light') || props.includes('photo-light') ? 'photo-light' : 'photo-night';
    const galleryAt = motion ? phase : 1;
    for (const [key, card] of Object.entries(choice)) card.visible = key === picked && galleryAt >= .13;
    for (const [i, card] of photos.entries()) card.visible = galleryAt > i * .093 - .06;
    capture.visible = galleryAt >= .13;
  };
}

export function emptyStation(k, root, anchor) {
  const lights = k.group(root);
  for (const x of [-2.3, 0, 2.3]) {
    k.box(lights, p.ink, x, 3.78, -4.14, 1.14, .167, .11);
    k.box(lights, k.material(0x7babc6, 'light'), x, 3.78, -4.072, .81, .028, .020);
  }
  const trail = k.group(root, 0, 2.75, -6.1);
  k.sphere(trail, k.material(0xd7f2ff, 'light'), 0, 0, 0, .055);
  const streak = k.sphere(trail, k.translucent(0x78aafa, .72), .143, -.052, 0, .207, .035, .032);
  streak.rotation.z = -.28;
  k.sphere(trail, k.translucent(0x7fafec, .19), .023, .002, -.007, .12, .11, .024);
  anchor('empty-station', lights, 0, 1.75, -3.7);
  anchor('window', lights, 0, 2.65, -4.80);
  anchor('ship', trail);
  return ({ phase, motion, direction, shot }) => {
    const t = motion ? phase : .85;
    trail.visible = direction.beat === 'cg' || shot.props.includes('ship');
    trail.position.set(-.91 - t * .20, 2.35 + t * .17, -5.92 - t * 1.14);
    trail.scale.setScalar(.98 - t * .29);
  };
}

export function nightPhoto(k, root) {
  const stars = k.group(root, -1.30, 2.61, -5.27);
  const paint = k.own(new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 positionUv; void main() { positionUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 positionUv;
      void main() {
        vec2 uv = positionUv;
        float curved = uv.y - 0.47 + 0.12 * sin(uv.x * 7.0) + uv.x * 0.11;
        float horizon = exp(-27.0 * abs(curved));
        float spread = exp(-4.2 * distance(uv, vec2(0.45, 0.54)));
        float wisps = 0.65 + 0.35 * sin(13.0 * uv.x + 5.5 * uv.y) * cos(24.0 * uv.y + uv.x * 7.7);
        vec3 base = vec3(0.022, 0.034, 0.091);
        vec3 band = vec3(0.080, 0.103, 0.210);
        gl_FragColor = vec4(base + band * (horizon * 0.57 + spread * 0.54) * wisps, 1.0);
      }
    `,
  }));
  k.mesh(stars, new THREE.PlaneGeometry(21, 4.75), paint, 0, .08, -.39);
  makeStars(k, stars, { width: 18.5, height: 3.5, depth: .21, count: 235, seed: 793 });
  const field = [[-1.04, .29], [-.92, .01], [-.76, .41], [-.46, .07], [-.29, .14], [0, .22], [.29, .02], [.64, -.26], [.50, .47], [.79, .52], [1.04, .30]];
  for (const [i, [x, y]] of field.entries()) {
    const color = i % 4 === 0 ? 0xc9e8ff : i % 3 === 0 ? 0xf2d9b3 : 0x849cde;
    k.sphere(stars, k.material(color, 'light'), x, y, .10, i === 5 ? .025 : .010 + (i % 3) * .003);
    if (i === 5 || i === 8) {
      k.sphere(stars, k.translucent(color, .46), x, y, .086, .044, .006, .005);
      k.sphere(stars, k.translucent(color, .41), x, y, .087, .006, .044, .005);
    }
  }
  stars.visible = false;
  return stars;
}
