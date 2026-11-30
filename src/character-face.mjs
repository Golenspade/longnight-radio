import { bindCatFace } from './cat-face.mjs';
import { bindChiefFace } from './chief-face.mjs';

export function bindCharacterFace(model, role) {
  return role === 'chief' ? bindChiefFace(model) : bindCatFace(model, role);
}
