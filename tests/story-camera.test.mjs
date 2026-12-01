import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { actorPosition, createShotCamera } from '../src/story-camera.mjs';
import { placeActor } from '../src/story-acting.mjs';
import { getStoryShot } from '../src/story-shots.mjs';

const emptySet = {};
const compose = createShotCamera();

function cameraAt(direction, phase, aspect) {
  const shot = getStoryShot(direction);
  const camera = new PerspectiveCamera();
  const aim = new Vector3();
  camera.aspect = aspect;
  camera.fov = compose(shot, emptySet, { direction, phase, seconds: 2.2 * phase }, aspect, camera.position, aim);
  camera.lookAt(aim);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return camera;
}

test('the leak and collapse cut never pass below the floor', () => {
  for (const dir of [{ chapter: 4, scene: 1 }, { chapter: 4, scene: 1, ending: 'dehydrated', beat: 'pv-1' }]) {
    for (const t of [0,.25,.5,.75,1]) for (const aspect of [16/9,9/16]) {
      const camera = cameraAt(dir,t,aspect);
      assert.ok(camera.position.y >= .2);
    }
  }
});

test('both faces stay inside the development-check frame on wide and tall displays', () => {
  const direction = { chapter: 0, scene: 5, beat: 'develop-check' };
  const shot = getStoryShot(direction);
  for (const aspect of [16/9, 9/16]) {
    const camera = cameraAt(direction,1,aspect);
    for (const [role, height] of [['chief',2.76],['rookie',1.01]]) {
      const point = actorPosition(shot,emptySet,role,new Vector3());
      point.y += height;
      point.project(camera);
      assert.ok(Math.abs(point.x) < .8 && Math.abs(point.y) < .8, role);
    }
  }
});

test('instrument inserts clear the view while passive actions retain the actors', () => {
  const shot = { actors: { mentor: { mark: 'left' } }, camera: 'detail', focus: 'spectrum' };
  const member = { root: new Group() };
  const context = { direction: {}, phase: 1 };
  assert.equal(placeActor(member,'mentor',shot,emptySet,context,1),false);
  context.direction.passive = true;
  assert.equal(placeActor(member,'mentor',shot,emptySet,context,1),true);
});

test('bad, normal and true exterior sequences have distinct viewpoints', () => {
  const routes = [['bad','pv-3'], ['normal','pv-3'], ['true','pv-1']];
  const cameras = routes.map(([ending,beat]) => cameraAt({ chapter: 10, scene: 1, ending, beat },.75,16/9));
  for (let i = 0; i < cameras.length; ++i) for (const previous of cameras.slice(0,i)) {
    assert.ok(cameras[i].position.distanceTo(previous.position) > 1);
  }
});
