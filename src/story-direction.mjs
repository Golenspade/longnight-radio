import * as THREE from 'three';
import { getStoryShot } from './story-shots.mjs';
import { createStorySets } from './story-sets.mjs';
import { createShotCamera, stageFocus } from './story-camera.mjs';

// The curtain shares the WebGL canvas, so scene transitions also appear in a
// capture of the world. It never dims the game's readable dialogue or controls.
function createCurtain(scene) {
  const material = new THREE.ShaderMaterial({
    uniforms: { opacity: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform float opacity; void main() { gl_FragColor = vec4(.018,.024,.032,opacity); }',
  });
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(2,2), material);
  curtain.frustumCulled = false;
  curtain.visible = false;
  curtain.renderOrder = 10000;
  scene.add(curtain);
  return curtain;
}

export function createStoryDirection(scene) {
  const sets = createStorySets(scene);
  const compose = createShotCamera();
  const curtain = createCurtain(scene);
  const indicator = new THREE.PointLight(0x94e3df, 0, 2.8, 2);
  indicator.name = 'Story equipment light';
  indicator.visible = false;
  scene.add(indicator);
  let previous = '', resolved = '', seconds = 0, shot = null;
  const context = { cut:false, phase:0, seconds:0, motion:false, mobile:false, direction:null };
  const staging = { shot:null, sets, context, replaceRoom:false, snap:false };
  function update(frame, delta, mobile, enabled) {
    const direction = enabled && frame.direction;
    if (!direction) {
      if (shot) {
        sets.update(null, context);
        curtain.visible = indicator.visible = false;
        delete scene.userData.storyShot;
      }
      previous = resolved = '';
      staging.shot = shot = null;
      staging.replaceRoom = false;
      return null;
    }
    const identity = [direction.chapter, direction.scene, direction.ending, direction.beat,
      direction.variant, direction.cue, direction.carrier, direction.subshot, direction.passive].join('|');
    const selection = [identity,frame.actor,frame.pose].join('|');
    const changed = identity !== previous || selection !== resolved && Boolean(frame.actor);
    if (selection !== resolved) {
      shot = getStoryShot(direction, frame.actor, frame.pose);
      resolved = selection;
    }
    previous = identity;
    const freeze = direction.beat === 'cg' && Boolean(direction.ending || direction.variant);
    context.direction = direction;
    context.motion = !frame.reduced && !freeze;
    context.mobile = mobile;
    seconds = changed ? 0 : seconds + delta;
    context.seconds = context.motion ? seconds : 0;
    context.time = context.seconds;
    context.phase = context.motion ? Math.min(1, seconds / ((shot?.durationMs || 2200) / 1000)) : 1;
    context.cut = !context.motion || shot?.move === 'cut';
    const setting = sets.update(shot, context);
    const highlights = shot?.highlight;
    const active = highlights?.includes(shot.focus) ? shot.focus
      : highlights?.[Math.min(highlights.length - 1, Math.floor(context.phase * highlights.length))];
    indicator.visible = Boolean(active && stageFocus(shot, sets, active, indicator.position));
    if (indicator.visible) {
      indicator.position.y += .17;
      indicator.position.z += .19;
      indicator.intensity = context.motion ? 1.34 + .45 * Math.cos(context.seconds * 3.2) : 1.55;
    }
    staging.shot = shot;
    staging.replaceRoom = Boolean(setting?.replaceRoom);
    // A new setup cuts to the start of its camera path. Interpolating from a
    // previous room can fly through a ceiling or across a foreground actor.
    staging.snap = changed || !context.motion;
    const opacity = direction.passive || !context.motion ? 0 : shot?.move === 'fade-in' ? .94 * (1 - context.phase) ** 2
      : shot?.move === 'fade-out' ? .84 * context.phase ** 2 : 0;
    curtain.material.uniforms.opacity.value = opacity;
    curtain.visible = opacity > .003;
    if (!shot) { delete scene.userData.storyShot; return null; }
    scene.userData.storyShot = shot.key;
    return staging;
  }
  return { update, compose, dispose() {
    sets.dispose();
    indicator.removeFromParent();
    indicator.dispose();
    curtain.removeFromParent();
    curtain.geometry.dispose();
    curtain.material.dispose();
  }};
}
