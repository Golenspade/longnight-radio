import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const templates = new Map();

// Keep one set of immutable textures and geometries across the HUD and station.
// Every mount gets independent transforms for its pose and animation.
export async function loadCastModel(role) {
  if (!templates.has(role)) {
    const url = new URL(`./assets/cast/${role}.glb`, document.baseURI);
    templates.set(role, loader.loadAsync(url.href).then(({ scene }) => {
      scene.name = `cast-model-${role}`;
      scene.userData.castRole = role;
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
      templates.delete(role);
      throw error;
    }));
  }
  const template = await templates.get(role);
  return template.clone(true);
}
