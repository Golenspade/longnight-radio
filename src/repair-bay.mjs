import * as THREE from 'three';
import { bays, createBayCat } from './bay-cats.mjs';
import { box, cable, disc, fastener, object, panel, ring, surface, tag } from './instrument-parts.mjs';
import { wireColors } from './repair-layout.mjs';

const ink = new THREE.MeshBasicMaterial({ color: 0x263a38 });
const pin = new THREE.MeshStandardMaterial({ color: 0xf3c07a, roughness: .35, metalness: .45 });
const pcb = new THREE.MeshStandardMaterial({ color: 0x16483d, roughness: .72 });
const touchSurface = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

function carrier(parent, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

function upward(group) {
  group.rotation.x = -Math.PI / 2;
  return group;
}

function printedFace(root, spec, index) {
  tag(root, 0, -.119, .059, .407, .043, ctx => {
    ctx.fillStyle = '#193831';
    ctx.fillRect(0, 0, 384, 96);
    ctx.fillStyle = spec.tint;
    ctx.font = 'bold 55px monospace';
    ctx.fillText('0' + (index + 1) + ' / ' + spec.code, 10, 69);
    ctx.fillRect(329, 21, 36, 8);
    ctx.fillRect(329, 48, 25, 8);
  });
}

function paintBoard(ctx, spec, index, controls) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const x = value => (.5 + value / .6) * w;
  const y = value => (.5 - value / .48) * h;
  ctx.fillStyle = ['#245347', '#254e5a', '#334b59'][index];
  ctx.fillRect(0, 0, w, h);
  // Copper traces and via pairs beneath the controls follow the board's routing grid.
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const ax = 42 + i * 21, ay = 125 + (i % 5) * 48;
    ctx.strokeStyle = i % 3 ? '#4d8170' : '#9bab76';
    ctx.beginPath();
    ctx.moveTo(ax, h - 35); ctx.lineTo(ax, h - ay - 72);
    ctx.lineTo(ax + 49, h - ay - 121); ctx.lineTo(w - ax, h - ay - 121);
    ctx.stroke();
    ctx.fillStyle = '#cfb97d';
    ctx.beginPath(); ctx.arc(w - ax, h - ay - 121, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#b4ccad'; ctx.lineWidth = 3;
  ctx.strokeRect(13, 12, w - 26, h - 24);
  ctx.fillStyle = '#dce8ca'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 27px monospace'; ctx.textAlign = 'left';
  ctx.fillText('RX-07   /   ' + spec.code, 35, 53);
  ctx.textAlign = 'right'; ctx.fillText('REV.0' + (index + 1), w - 35, 53);
  ctx.fillStyle = '#92ae97'; ctx.fillRect(31, 81, w - 62, 3);
  ctx.font = 'bold 19px monospace';
  ctx.fillText('J1   EDGE I/O', w - 34, h - 37);
  for (const control of controls) {
    if (control.type === 'bolt') continue;
    const left = control.type !== 'port';
    const offset = control.type === 'switch' ? .102 : left ? .048 : -.043;
    const tx = x(control.x + offset);
    const ty = y(control.y);
    const available = x(control.type === 'switch' ? .323 : .105) - x(0);
    ctx.textAlign = left ? 'left' : 'right';
    ctx.font = 'bold ' + (control.type === 'switch' ? 47 : 43) + 'px system-ui, sans-serif';
    const length = Math.min(ctx.measureText(control.value).width, available);
    ctx.fillStyle = '#153b35';
    ctx.fillRect(tx - (left ? 5 : length + 5), ty - 28, length + 10, 56);
    ctx.fillStyle = '#f3f3cc';
    ctx.fillText(control.value, tx, ty, available);
  }
}

function buildControl(deck, control, m) {
  const { type, x, y } = control;
  const base = carrier(deck, x, y, .015);
  const moving = carrier(base);
  const indicator = new THREE.MeshBasicMaterial({ color: 0xb6bcb2, toneMapped: false });
  let lamp;
  if (type === 'bolt') {
    disc(base, m.dark, 0, 0, .011, .048, .018, 20);
    lamp = ring(base, indicator, 0, 0, .023, .043, .005);
    disc(moving, pin, 0, 0, .039, .034, .028, 6);
    disc(moving, m.light, 0, 0, .054, .027, .004, 20);
    box(moving, ink, 0, 0, .058, .043, .008, .003);
    box(moving, ink, 0, 0, .058, .009, .030, .003);
    moving.rotation.z = .28;
  } else if (type === 'switch') {
    panel(base, m.ink, 0, 0, .012, .118, .083, .018, .014);
    lamp = box(base, indicator, -.044, 0, .028, .009, .056, .003);
    panel(moving, m.light, .007, 0, .035, .062, .068, .029, .010);
    box(moving, m.dark, .007, .009, .051, .039, .007, .004);
  } else {
    const lead = type === 'lead';
    disc(base, m.ink, 0, 0, .010, .038, .018, 16);
    disc(base, lead ? pin : m.steel, 0, 0, .023, .032, .023, 8);
    lamp = ring(base, indicator, 0, 0, .038, .023, .006);
    disc(moving, lead ? pin : ink, 0, 0, .038, lead ? .012 : .016, lead ? .038 : .006, 14);
  }
  // An adjacent printed switch legend belongs to the same control as its actuator.
  const hit = type === 'switch'
    ? box(base, touchSurface, .143, 0, .043, .425, .106, .094)
    : type === 'bolt' ? box(base, touchSurface, 0, 0, .034, .111, .107, .090)
      : box(base, touchSurface, type === 'lead' ? .041 : -.041, 0, .035, .166, .079, .079);
  hit.userData.action = control.id;
  hit.name = control.id;
  return { ...control, base, moving, lamp, indicator, hit };
}

function clearParts(root) {
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    if (mesh.material.userData.disposable) mesh.material.dispose();
  });
  root.clear();
}

export function createRepairBay(parent, m, x, index) {
  const spec = bays[index];
  const rack = carrier(parent, x, .54, .595);
  rack.name = spec.code + ' / socket';
  const skin = new THREE.MeshStandardMaterial({ color: spec.dark, metalness: .22, roughness: .53 });
  const accent = new THREE.MeshStandardMaterial({ color: spec.tint, metalness: .16, roughness: .43 });
  const status = new THREE.MeshBasicMaterial({ color: 0x53656a, toneMapped: false });
  const shutter = panel(rack, m.ink, 0, 0, -.53, .648, .343, .026, .02);
  shutter.name = spec.code + ' / backplane';
  box(rack, m.steel, 0, -.038, -.498, .437, .098, .043);
  for (let i = 0; i < 12; i++) box(rack, m.ink, -.19 + i * .034, -.038, -.471, .016, .043, .012);
  for (const sign of [-1, 1]) {
    box(rack, m.steel, sign * .32, -.125, -.20, .027, .031, .59);
    box(rack, m.dark, sign * .344, 0, -.18, .045, .385, .59);
    box(rack, m.steel, sign * .345, 0, .06, .037, .396, .048);
    box(rack, m.steel, 0, sign * .189, .057, .701, .029, .038);
    fastener(rack, m, sign * .344, .157, .09, .010);
  }
  tag(rack, 0, .259, .006, .55, .095, ctx => {
    ctx.fillStyle = '#20312f'; ctx.fillRect(0, 8, 384, 80);
    ctx.fillStyle = spec.tint; ctx.fillRect(0, 8, 12, 80);
    ctx.fillStyle = '#edf0dc'; ctx.font = 'bold 48px monospace';
    ctx.fillText(String.fromCharCode(65 + index) + ' / ' + spec.code, 28, 65);
  });
  box(rack, status, 0, .182, .084, .45, .012, .014);

  const sled = carrier(rack);
  sled.name = spec.code + ' / removable cassette';
  // This single rigid assembly carries the face, mascot, tray, electronics and edge connector.
  panel(sled, skin, 0, -.012, .025, .632, .327, .049, .026);
  box(sled, accent, 0, .137, .055, .532, .011, .007);
  const cat = createBayCat(index);
  cat.group.position.set(0, .011, .070);
  cat.group.rotation.x = -.41;
  cat.group.scale.setScalar(.252);
  sled.add(cat.group);
  printedFace(sled, spec, index);
  for (const sign of [-1, 1]) {
    box(sled, m.ink, sign * .236, 0, .069, .054, .125, .044);
    box(sled, pin, sign * .236, 0, .099, .036, .097, .023);
    box(sled, skin, sign * .295, -.084, -.235, .025, .136, .508);
    box(sled, m.steel, sign * .302, -.115, -.217, .013, .017, .49);
  }
  box(sled, m.mid, 0, -.138, -.235, .613, .025, .52);
  box(sled, m.dark, 0, -.038, -.484, .452, .084, .036);
  for (let i = 0; i < 12; i++) {
    box(sled, pin, -.19 + i * .034, -.035, -.521, .015, .027, .072);
  }
  const deck = upward(carrier(sled, 0, -.014, -.233));
  panel(deck, pcb, 0, 0, 0, .602, .482, .024, .011);
  const print = surface(960, 768);
  const silkscreen = new THREE.MeshBasicMaterial({ map: print.texture, toneMapped: false });
  object(deck, new THREE.PlaneGeometry(.60, .48), silkscreen, 0, 0, .021);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) disc(deck, pin, side * .282, end * .217, .017, .008, .006, 10);
  }
  // Power supply, relay cans and array feed network each have a distinct package along the back edge.
  for (let i = 0; i < 4; i++) {
    const cx = -.225 + i * .061;
    if (index === 0) {
      disc(deck, m.dark, cx, -.196, .038, .020, .042, 16);
      disc(deck, m.steel, cx, -.196, .061, .019, .003, 16);
      box(deck, ink, cx, -.196, .065, .022, .003, .002);
    } else if (index === 1) {
      box(deck, m.brassEdge, cx, -.195, .034, .045, .038, .035);
      for (let j = 0; j < 3; j++) box(deck, pin, cx - .015 + j * .014, -.195, .054, .005, .039, .006);
    } else {
      box(deck, m.ink, cx, -.194, .028, .039, .036, .022);
      box(deck, m.steel, cx, -.194, .041, .027, .024, .004);
    }
  }

  // The QFN controller and its gull-wing contacts sit on the component side.
  box(deck, m.ink, .036, -.163, .029, .079, .045, .019);
  for (let i = 0; i < 6; i++) {
    for (const side of [-1, 1]) box(deck, pin, .004 + .013 * i, -.163 + side * .028, .024, .006, .012, .005);
  }
  for (let i = 0; i < 3; i++) {
    box(deck, m.steel, -.234 + i * .052, -.151, .026, .032, .017, .009);
    box(deck, m.brassEdge, -.234 + i * .052, -.151, .033, .017, .019, .005);
  }
  const tools = carrier(deck);
  const handle = box(sled, touchSurface, 0, .012, .093, .628, .326, .173);
  handle.name = 'repair' + index;
  handle.userData.action = handle.name;
  const leads = [], cords = [];
  let controls = [], layout = null, amount = 0, hover = '';
  paintBoard(print.context, spec, index, []);
  print.texture.needsUpdate = true;

  function setLayout(next) {
    clearParts(tools);
    leads.length = cords.length = 0;
    controls = next.map(control => buildControl(tools, control, m));
    for (const control of controls) {
      control.indicator.userData.disposable = true;
      if (control.type !== 'lead') continue;
      const dest = controls.find(item => item.type === 'port' && item.wire === control.wire);
      const mat = new THREE.MeshStandardMaterial({ color: wireColors[control.wire], roughness: .56 });
      mat.userData.disposable = true;
      const source = [control.x, control.y, .075];
      const rest = cable(tools, mat, [source, [control.x + .025, control.y - .032, .085],
        [control.x + .063, control.y - .048, .058], [control.x + .108, control.y - .045, .035]], .007);
      const live = cable(tools, mat, [source, [-.088, control.y - .026, .083],
        [.042, dest.y - .035, .076], [dest.x, dest.y, .057]], .008);
      leads.push(rest); cords.push(live);
    }
    if (controls[0]?.type === 'bolt') {
      panel(tools, m.steel, 0, -.008, .023, .422, .269, .013, .035);
      panel(tools, skin, 0, -.008, .034, .283, .166, .013, .018);
      for (let i = 0; i < 7; i++) box(tools, m.dark, -.094 + i * .031, -.008, .044, .012, .085, .006);
    }
    paintBoard(print.context, spec, index, next);
    print.texture.needsUpdate = true;
    layout = next;
  }

  function update(state, time, delta, { active, repair, golden, pulsation }) {
    const open = active && state.inspecting;
    const reaction = state.bayReaction?.index === index ? state.bayReaction : null;
    if (open && state.repairLayout && layout !== state.repairLayout) setLayout(state.repairLayout);
    const goal = open ? 1 : 0;
    amount = time ? THREE.MathUtils.damp(amount, goal, 5.8, delta) : goal;
    if (Math.abs(amount - goal) < .002) amount = goal;
    // Clear the backplane first. Only then lift and tip the disconnected unit toward the operator.
    const tip = THREE.MathUtils.smoothstep(amount, .48, 1);
    sled.position.set(0, .31 * tip, 1.13 * amount);
    sled.rotation.x = .51 * tip;
    status.color.setHex(repair ? (golden ? 0xffce75 : 0xbfea80) : active ? 0xffb368 : 0x506562);
    if (active) status.color.multiplyScalar(.85 + .2 * pulsation);
    cat.update(time, { active, open, completed: repair >= 1, action: reaction?.action, pulse: reaction?.pulse,
      fraction: open && state.repairTotal ? state.repairStep / state.repairTotal : repair });
    for (const control of controls) {
      const { type, id, wire, moving, indicator } = control;
      const locked = type === 'bolt' ? state.tightenedBolts?.includes(Number(id.slice(5))) : state.installedWires?.includes(wire);
      const wrong = reaction?.control === id && reaction.action === 'wrong';
      const selected = type === 'lead' && control.value === state.repairLead;
      indicator.color.set(wrong ? '#ff614c' : selected || hover === id && open ? '#fff1a2' : locked || repair ? '#bceb70'
        : type === 'lead' ? wireColors[wire] : '#849a90');
      if (type === 'bolt') {
        moving.rotation.z = locked || repair ? 1.38 : .28;
        moving.position.z = locked || repair ? -.010 : .003;
      }
      if (type === 'switch') moving.rotation.x = reaction?.control === id ? -.34 : .12;
      if (type === 'lead') {
        cords[wire].visible = Boolean(locked || repair);
        leads[wire].visible = !cords[wire].visible;
      }
    }
  }

  return {
    handle, deck, update, setHover(id) { hover = id; },
    get inputs() { return controls; }, get ready() { return amount > .94; },
  };
}
