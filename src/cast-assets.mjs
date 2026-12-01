import * as THREE from 'three';
import { shadeChief } from './chief-shading.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const templates = new Map();

// Keep one set of immutable textures and geometries across the HUD and station.
// Every mount gets independent transforms for its pose and animation.
export async function loadCastModel(role, directory = new URL('./assets/cast/', document.baseURI)) {
  const url = new URL(`${role}.glb`, directory).href;
  if (!templates.has(url)) {
    templates.set(url, loader.loadAsync(url).then(({ scene }) => {
      scene.name = `cast-model-${role}`;
      scene.userData.castRole = role;
      if (role === 'chief') shadeChief(scene);
      scene.traverse(node => {
        if (node.material?.name === 'Clear pressure helmet') {
          const mat = node.material;
          mat.transparent = true;
          mat.depthWrite = false;
          mat.side = THREE.FrontSide;
          mat.onBeforeCompile = shader => {
            shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
              float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
              diffuseColor.a = mix(0.035, 0.65, rim);
              #include <opaque_fragment>`);
          };
        }
      });
      return scene;
    }).catch(error => {
      templates.delete(url);
      throw error;
    }));
  }
  const template = await templates.get(url);
  return template.clone(true);
}
