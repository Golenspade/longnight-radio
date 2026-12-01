import * as THREE from 'three';
import { bindCharacterFace } from './character-face.mjs';
import { loadCastModel } from './cast-assets.mjs';
import { articulate, placeActor } from './story-acting.mjs';

const orbGeometry = new THREE.SphereGeometry(1, 24, 18);
const frameUnit = new THREE.BoxGeometry(1, 1, 1);
const targetMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

function material(color, roughness = .62, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function flat(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1, toneMapped: false });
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

function plate(parent, surface, points, depth = .014, z = 0) {
  const contour = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const radius = Math.min(.013, depth / 2);
  const geometry = new THREE.ExtrudeGeometry(contour, {
    depth, bevelEnabled: true, bevelThickness: radius, bevelSize: radius, bevelSegments: 2, steps: 1,
  });
  return mesh(parent, geometry, surface, 0, 0, z);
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

function makeWorkbench(root) {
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

const castSpecs = {
  chief: { name: '羽啾 · 观测所站长', height: 3.16, floor: 0, still: 'normal' },
  mentor: { name: '折影 · 西装球头前辈', height: 3, floor: 0, still: 'normal' },
  tech: { name: '蓝色技术猫 · 工程师兼店主', height: 1.1, floor: 1.10, still: 'serious' },
  rookie: { name: '一般路过宇宙猫 · 值班观测员', height: 1.15, floor: .49, still: 'wet' },
};

function makeSlate() {
  const slate = new THREE.Group();
  // The new rig pivots at the shoulder. The clipboard sits at the glove.
  slate.position.set(.12, -.79, .16);
  box(slate, material(0x303746), 0, 0, 0, .25, .32, .025);
  box(slate, material(0xf5efde), 0, -.01, .018, .21, .265, .012);
  const ink = material(0x6a7d86);
  for (let i = 0; i < 4; i++) {
    box(slate, ink, -.015, .065 - i * .045, .028, .14 - i * .012, .008, .005);
  }
  box(slate, material(0xcdac65), 0, .135, .029, .08, .035, .018);
  return slate;
}

function makeSpanner(arm) {
  const tool = group(arm, .07, .015, .20);
  plate(tool, material(0xa8c7d7, .34, .45), [[-.034, -.23], [.042, -.23], [.046, .054],
    [.113, .133], [.106, .239], [.062, .205], [.052, .150], [-.024, .147],
    [-.043, .208], [-.089, .235], [-.103, .137], [-.036, .053]], .035);
  box(tool, material(0x273846), 0, -.14, .046, .022, .10, .009);
  return tool;
}

function stageHands(role, left, right) {
  const tall = role === 'chief' || role === 'mentor';
  function palm(arm) {
    if (role === 'chief') return group(arm, Math.sign(arm.position.x) * .27, -1.50, .04);
    return group(arm, Math.sign(arm.position.x) * (tall ? .11 : .045),
      tall ? -.79 : -.06, tall ? .13 : .12);
  }
  const hand = palm(left), penHand = palm(right);
  // The chief's long bell sleeves cover her hands at rest. Extend a hand
  // past its actual cuff for the forehead check, and curl the other fingers.
  const fingers = [];
  if (role === 'chief') {
    const skin = material(0xf3ccb9,.78);
    for (const palm of [hand,penHand]) {
      const side = Math.sign(palm.position.x);
      const model = group(palm);
      ellipsoid(model,skin,0,-.055,.023,.061,.082,.043);
      pipe(model,skin,.021,[[.033*side,-.094,.043],[.034*side,-.164,.049],[.030*side,-.222,.053]]);
      ellipsoid(model,skin,.03*side,-.222,.053,.020,.022,.020);
      for (const [offset, reach] of [[.001,.147],[-.033,.137],[-.052,.120]]) {
        pipe(model,skin,.016,[[offset*side,-.081,.017],[offset*side,-reach,.032],[offset*side,-reach+.014,.062]]);
      }
      pipe(model,skin,.023,[[.040*side,-.039,.028],[.072*side,-.061,.045],[.065*side,-.093,.063]]);
      model.visible = false;
      fingers.push(model);
    }
  }
  const book = group(hand);
  book.name = '值勤手册';
  const cover = material(0x384e62);
  box(book,cover,0,0,0,.30,.37,.029);
  box(book,material(0xf5dfae),0,0,.023,.274,.344,.025);
  const hinge = group(book,-.15,0,.044);
  box(hinge,cover,.15,0,0,.30,.37,.018);
  box(hinge,material(0xe8b865),.15,.075,.011,.15,.032,.009);
  const pen = group(penHand);
  mesh(pen,new THREE.CylinderGeometry(.015,.013,.18,8),material(0xdec484),0,.06,0);
  const cup = group(hand);
  cup.name = '值班水杯';
  mesh(cup,new THREE.CylinderGeometry(.102,.080,.19,24),material(0xa6d9d4),0,.07,0);
  mesh(cup,new THREE.CylinderGeometry(.086,.087,.004,24),material(0x527d8b),0,.167,0);
  const headphones = group(hand);
  pipe(headphones,cover,.022,[[-.13,0,0],[-.14,.13,0],[0,.23,0],[.14,.13,0],[.13,0,0]]);
  for (const sign of [-1,1]) ellipsoid(headphones,cover,.135*sign,0,0,.042,.079,.057);
  book.visible = pen.visible = cup.visible = headphones.visible = false;
  return (stand, shot, context, dominant) => {
    const action = stand?.action;
    for (const finger of fingers) {
      const touching = action === 'tap' || action === 'rub-head';
      finger.visible = touching && finger.parent.parent === dominant;
    }
    book.visible = action === 'close-book' || action === 'write' && shot?.props?.includes('hate-book');
    pen.visible = book.visible && action === 'write';
    hinge.rotation.y = action === 'close-book' ? -2.32 * (1 - context.phase) : -2.32;
    cup.visible = action === 'drink' || action === 'offer' && stand.look === 'water-cup';
    headphones.visible = action === 'remove-headphones';
  };
}

function mountPortraitFallback(figure, role, spec) {
  const loader = new THREE.TextureLoader();
  const material = new THREE.SpriteMaterial({ depthWrite: false });
  const portrait = new THREE.Sprite(material);
  portrait.scale.setScalar(spec.height);
  portrait.position.y = spec.height * .5;
  portrait.visible = false;
  figure.add(portrait);
  let requested;
  return pose => {
    const next = pose || spec.still;
    if (next === requested) return;
    requested = next;
    const url = new URL(`./assets/campaign/portraits/${role}-${next}.webp`, document.baseURI);
    loader.load(url.href, texture => {
      if (next !== requested) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      material.map?.dispose();
      material.map = texture;
      material.needsUpdate = true;
      portrait.visible = true;
    });
  };
}

function mountMember(parent, role) {
  const spec = castSpecs[role];
  const root = group(parent);
  root.name = spec.name;
  shadow(root, role === 'mentor' ? 1.55 : 1.36);
  const figure = group(root, 0, spec.floor, 0);
  const bench = role === 'tech' && group(root);
  if (bench) makeWorkbench(bench);
  const paper = role === 'rookie' && makePaperCat(root, material(0xc5bb7a), true, true);
  if (paper) {
    paper.position.y = .9;
    paper.visible = false;
  }
  const dropAnchor = role === 'mentor' && group(figure, 0, 2.348, 0);
  const droplet = dropAnchor && createDroplet(dropAnchor);
  if (droplet) droplet.visible = false;
  const hit = role === 'mentor' ? proxy(root, role, 1.71, 1.19, 2.03, .87)
    : role === 'tech' ? proxy(root, role, 1.555, 1.39, 1.26, 1) : null;
  let head, leftArm, rightArm, slate, spanner, animateFace, heldProps;
  loadCastModel(role).then(model => {
    head = model.getObjectByName('Head');
    leftArm = model.getObjectByName('Arm_L');
    rightArm = model.getObjectByName('Arm_R');
    animateFace = bindCharacterFace(model, role);
    figure.add(model);
    if (role === 'tech' && leftArm) spanner = makeSpanner(leftArm);
    if (role === 'mentor' && leftArm) {
      slate = makeSlate();
      slate.visible = false;
      leftArm.add(slate);
    }
    if (leftArm && rightArm) heldProps = stageHands(role, leftArm, rightArm);
  }).catch(error => {
    console.warn('Character model unavailable', role, error);
    animateFace = mountPortraitFallback(figure, role, spec);
  });

  let wasDirected = false;
  function animate({ pose, time, active, hallucination, collapsed, step, directed }) {
    const stand = directed?.shot.actors[role];
    if (directed || wasDirected) {
      figure.position.set(0, spec.floor, 0);
      figure.rotation.x = figure.rotation.z = 0;
      if (head) head.rotation.y = 0;
      if (leftArm) leftArm.rotation.set(0, 0, 0);
      if (rightArm) rightArm.rotation.set(0, 0, 0);
    }
    wasDirected = Boolean(directed);
    if (bench) bench.visible = !directed;
    animateFace?.(pose, time, active);
    if (role === 'rookie') {
      paper.visible = collapsed;
      figure.visible = !collapsed;
      figure.scale.y = (pose === 'thirst' ? .88 : pose === 'dry' ? .72 : pose === 'woozy' ? .95 : 1) + .019 * Math.sin(time * 2.3);
      figure.position.y = spec.floor + .05 * Math.sin(time * 2.25);
      figure.rotation.z = pose === 'woozy' ? .22 + .04 * Math.sin(time * 1.96) : .055;
    } else if (role === 'mentor') {
      droplet.visible = hallucination;
      if (head) {
        head.visible = !hallucination;
        head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, pose === 'note' ? -.12 : pose === 'shock' ? .12 : .02, step);
        head.rotation.x = pose === 'sigh' ? .14 : .016 * Math.sin(time * 1.85);
      }
      figure.rotation.z = THREE.MathUtils.lerp(figure.rotation.z, pose === 'sigh' ? -.07 : 0, step);
      if (rightArm) rightArm.rotation.set(pose === 'tie' ? -.93 : -.07, 0, pose === 'tie' ? .42 : -.11);
      if (leftArm) leftArm.rotation.set(pose === 'note' || pose === 'pleased' ? -1.08 : -.09, 0, .12);
      if (slate) slate.visible = pose === 'note';
    } else if (role === 'tech') {
      const eager = pose === 'cheer' || pose === 'smug' || pose === 'victory';
      const working = pose === 'repair' || pose === 'diagnose';
      figure.position.y = spec.floor + (eager ? .09 : 0) + .057 * Math.sin(time * 1.96);
      figure.rotation.z = .04 * Math.sin(time * 1.4) + (eager ? -.17 : working ? .105 : -.045);
      if (spanner) spanner.visible = active && (working || pose === 'serious');
      if (leftArm) leftArm.rotation.z = working ? -.64 + .28 * Math.sin(time * 2.3) : -.09;
    } else {
      const upset = pose === 'angry' || pose === 'annoyed' || pose === 'warn' || pose === 'stern';
      const relaxed = pose === 'satisfied' || pose === 'smile' || pose === 'soft' || pose === 'relief' || pose === 'grateful';
      if (head) {
        head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, relaxed ? -.10 : upset ? .062 : .014, step);
        head.rotation.x = upset ? .065 : .012 * Math.sin(time * 1.42);
      }
      if (leftArm) leftArm.rotation.set(pose === 'angry' ? -1.6 : relaxed ? -.25 : -.04, 0, pose === 'angry' ? -.46 : -.05);
      if (rightArm) rightArm.rotation.set(relaxed ? -.44 : -.065, 0, relaxed ? -.13 : .045);
    }
    const dominant = stand && articulate({ figure, head, leftArm, rightArm, slate, spanner, role, stand, ...directed });
    heldProps?.(stand, directed?.shot, directed?.context, dominant);
    if (slate && (stand?.action === 'close-book' || stand?.action === 'write' && directed.shot.props?.includes('hate-book'))) slate.visible = false;
  }
  return { root, hit, animate };
}

export function speakerX(role, mobile) {
  const left = role === 'mentor' || role === 'rookie';
  return left ? (mobile ? -1.55 : -2.32) : (mobile ? 2.58 : 2.42);
}

export function createStationCast(parent) {
  const cast = Object.fromEntries(Object.keys(castSpecs).map(role => [role, mountMember(parent, role)]));
  const targetPosition = new THREE.Vector3();

  function update({ actor = null, pose, time, step, mobile, close, station, san, ending, stage, directed }) {
    const collapse = ending === 'bad';
    const hallucination = station === 'storm' && san <= 33;
    const standbys = actor == null && !close && !ending;
    for (const [role, member] of Object.entries(cast)) {
      const active = actor === role;
      if (directed) {
        if (placeActor(member, role, directed.shot, directed.sets, directed.context, step)) {
          const stand = directed.shot.actors[role];
          member.animate({ pose: stand.pose ?? (active ? pose : castSpecs[role].still), time, active,
            hallucination: role === 'mentor' && directed.shot.set === 'magnetic-storm'
              && (hallucination || directed.shot.fx === 'hallucination'), collapsed: false, step, directed });
        }
        continue;
      }
      delete member.root.userData.directed;
      delete member.root.userData.action;
      delete member.root.userData.pose;
      const inEpilogue = (ending === 'hidden' || ending === 'true' || ending === 'normal') && !collapse && !actor
        && (mobile ? role === 'chief' || role === 'rookie' : role !== 'rookie');
      const onDuty = standbys && (role === 'mentor' || role === 'tech' && stage > 0);
      member.root.visible = collapse ? role === 'rookie' : active || inEpilogue || onDuty;
      if (!member.root.visible) continue;
      const near = active || collapse;
      const left = role === 'mentor' || role === 'rookie';
      const x = collapse ? -.74 : near
        ? speakerX(role, mobile)
        : left ? (mobile ? -2.40 : -3.31) : role === 'chief' ? 1.87 : (mobile ? 2.42 : 3.40);
      const z = collapse ? 1.52 : near ? (mobile && !left ? 1.54 : .60) : role === 'tech' ? -.31 : -.55;
      targetPosition.set(x, -.098, z);
      member.root.position.lerp(targetPosition, step);
      member.root.scale.setScalar(mobile && near && !collapse ? .88 : 1);
      member.root.rotation.y = THREE.MathUtils.lerp(member.root.rotation.y, left ? .40 : .244, step);
      member.animate({ pose: active ? pose : null, time, active, hallucination, collapsed: collapse, step });
    }
  }

  return { update, targets: { mentor: cast.mentor.hit, tech: cast.tech.hit } };
}
