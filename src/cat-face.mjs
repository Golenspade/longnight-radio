// The sculpted lids and lips each own a small morph buffer. Three clones the
// weight arrays with the mesh, so the HUD can look happy while the stage cat talks.
const defaults = { rookie: 'wet', mentor: 'normal', tech: 'sales' };
const blinkPeriod = { rookie: 3.85, mentor: 4.9, tech: 3.33 };

export function bindCatFace(model, role) {
  const patches = [];
  model.traverse(node => {
    const kind = node.userData.catFacePart;
    if ((kind === 'eye' || kind === 'mouth') && node.morphTargetDictionary) {
      patches.push({ kind, keys: node.morphTargetDictionary, weights: node.morphTargetInfluences });
    }
  });
  let lastTime;
  return (pose, time = 0, active = false) => {
    const elapsed = time - lastTime;
    const instant = !time || !Number.isFinite(elapsed) || elapsed < 0 || elapsed > .3;
    const blend = instant ? 1 : 1 - Math.exp(-elapsed * 29);
    lastTime = time;
    const phase = time % blinkPeriod[role];
    const blink = !time ? 0 : Math.max(0, 1 - Math.abs(phase - .14) / .13);
    const speech = active && time ? .18 * Math.max(0, Math.sin(time * 12) + .25 * Math.sin(time * 21)) : 0;
    for (const { kind, keys, weights } of patches) {
      const expression = keys[pose] ?? keys[defaults[role]];
      const movement = kind === 'eye' ? blink : speech;
      const motor = kind === 'eye' ? keys.Blink : keys.Speak;
      for (let i = 0; i < weights.length; i++) {
        const target = i === expression ? 1 - movement : i === motor ? movement : 0;
        weights[i] += (target - weights[i]) * blend;
      }
    }
  };
}
