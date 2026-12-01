import { BackSide, Mesh, MeshBasicMaterial, Vector3 } from 'three';

// The character's painted colour and textile normals come from Blender. A broad
// key and a soft cel boundary keep the small facial marks legible in station light.
const bands = {
  ink: { shade: '0.86, 0.82, 0.88', mix: .97, level: 1.00, edge: .002 },
  complexion: { shade: '0.86, 0.58, 0.59', mix: .89, level: 1.02, edge: .008 },
  hair: { shade: '0.61, 0.56, 0.64', mix: .83, level: 1.04, edge: .031 },
  fabric: { shade: '0.65, 0.68, 0.74', mix: .56, level: 1.04, edge: .025 },
};

function surfaceGroup(name) {
  if (/iris|lash|brow|\bink\b/i.test(name)) return 'ink';
  if (/complexion|cheek|warm skin|skin and painted|face skin|eyelid|sclera|lip|mouth|teeth|tongue/i.test(name)) return 'complexion';
  if (/pearl silver|longitudinal silk|hair|fringe/i.test(name)) return 'hair';
  if (/twill|cotton|quilted|webbing|jersey|lining|topstitch/i.test(name)) return 'fabric';
  return null;
}

function outlineHair(mesh) {
  // The fill occludes the front of the hull. Only the silhouette and the
  // overlaps between solid locks remain visible, including in profile.
  const geometry = mesh.geometry;
  geometry.computeBoundingBox();
  const size = geometry.boundingBox.getSize(new Vector3());
  const thickness = Math.max(size.x, size.y, size.z) * .0031;
  const ink = new MeshBasicMaterial({ color: 0x82717f, side: BackSide, toneMapped: false });
  ink.name = 'Silver hair silhouette';
  ink.onBeforeCompile = shader => {
    shader.uniforms.hairInkWidth = { value: thickness };
    shader.vertexShader = 'uniform float hairInkWidth;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * hairInkWidth;');
  };
  ink.customProgramCacheKey = () => 'silver-hair-outline-v1';
  const outline = new Mesh(geometry, ink);
  outline.name = 'Hair contour';
  mesh.add(outline);
}

export function shadeChief(model) {
  const seen = new Set();
  const hair = [];
  model.traverse(mesh => {
    if (mesh.isMesh && surfaceGroup(mesh.material?.name ?? '') === 'hair' && !mesh.isSkinnedMesh
      && !mesh.morphTargetInfluences?.length && !mesh.material.transparent) hair.push(mesh);
    for (const material of [].concat(mesh.material ?? [])) {
      if (seen.has(material) || !material.isMeshStandardMaterial) continue;
      seen.add(material);
      const group = surfaceGroup(material.name);
      if (!group) continue;
      const band = bands[group];
      if (group !== 'fabric') material.toneMapped = false;
      material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec3 celKey = normalize(mat3(viewMatrix) * vec3(-0.45, 0.76, 0.56));
          float celAngle = dot(normal, celKey);
          float lit = smoothstep(-0.21, 0.06, celAngle);
          vec3 paper = diffuseColor.rgb * mix(vec3(${band.shade}), vec3(${band.level}), lit);
          float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
          paper += diffuseColor.rgb * rim * ${band.edge} * smoothstep(-0.45, 0.40, celAngle);
          outgoingLight = mix(outgoingLight, paper, ${band.mix}) + totalSpecular * 0.035;
          #include <opaque_fragment>`);
      };
      material.customProgramCacheKey = () => 'observatory-cel-v1-' + group;
    }
  });
  hair.forEach(outlineHair);
}
