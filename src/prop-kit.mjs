import { props } from './prop-catalog.mjs';

export const propPrices = {
  electrolyte: 30, 'virtual-b': 30, 'ice-fu': 50, 'verdict-chart': 30, 'lotus-sticks': 35,
  'friends-chu': 40, 'fault-lamp': 65, 'summer-spirit': 45, guidebook: 40, 'butter-latte': 45, 'foil-hat': 60,
};
const states = {
  'foil-hat-worn': ['foil-hat', '锡纸帽 · 已戴好', '烧毁锡纸帽', 'foil-hat-burnt'],
  'foil-hat-burnt': ['foil-hat-burnt', '锡纸帽 · 已烧毁', '等待结局合锅', null],
  'clam-noodles': ['clam-noodles', '锡纸花甲粉', '吃花甲粉', 'eat-clam-noodles'],
};
export function carriedProp(id) {
  if (Object.hasOwn(states, id)) {
    const [icon, name, label, action] = states[id];
    return { icon, name, label, action };
  }
  const prop = props.find(prop => prop.id === id);
  if (!prop) return null;
  const label = id === 'foil-hat' ? '戴上锡纸帽' : id === 'drive-30tb' ? '安装硬盘' : '使用' + prop.name;
  return { icon: id, name: prop.name, label, action: id };
}
export const kitCapacity = kit => kit.expanded ? 4 : 3;
export const wornHat = kit => kit.slots.includes('foil-hat-burnt') ? 'foil-hat-burnt' : kit.slots.includes('foil-hat-worn') ? 'foil-hat' : null;
const isHat = id => id.startsWith('foil-hat') || id === 'clam-noodles';
export function restoreKit(saved) {
  if (!saved || !Array.isArray(saved.slots)) return { expanded: false, slots: ['electrolyte', 'virtual-b'] };
  const kit = { expanded: saved.expanded === true, slots: [] };
  for (const id of saved.slots) {
    if (kit.slots.length >= kitCapacity(kit)) break;
    if (typeof id !== 'string' || (!Object.hasOwn(propPrices, id) && !Object.hasOwn(states, id))) continue;
    if (isHat(id) && kit.slots.some(isHat)) continue;
    kit.slots.push(id);
  }
  if (saved.cookPending === true && kit.slots.includes('clam-noodles')) kit.cookPending = true;
  if (Number.isInteger(saved.latteStage) && saved.latteStage >= 1 && saved.latteStage <= 9 && Number.isInteger(saved.latteModule) && saved.latteModule >= 0) {
    kit.latteStage = saved.latteStage;
    kit.latteModule = saved.latteModule;
  }
  if (Number.isInteger(saved.guardStage) && saved.guardStage >= 1 && saved.guardStage <= 9 && wornHat(kit) === 'foil-hat') kit.guardStage = saved.guardStage;
  return kit;
}
export function purchaseIssue(state, id) {
  if (!Object.hasOwn(propPrices, id) || state.stage < 1 || state.phase === 'end' || state.queue.length) return '暂不可购买';
  if (state.kit.slots.length >= kitCapacity(state.kit)) return '道具槽已满';
  if (id === 'foil-hat' && state.kit.slots.some(isHat)) return '已持有';
  return state.coins < propPrices[id] ? '星币不足' : '';
}
export function buyProp(state, id) {
  if (purchaseIssue(state, id)) return false;
  state.coins -= propPrices[id];
  state.kit.slots.push(id);
  return true;
}
export function canUseProp(state, id) {
  if (state.queue.length || state.phase === 'arrival') return false;
  if (id === 'drive-30tb') return state.stage >= 1 && !state.kit.expanded && state.phase !== 'end';
  if (!state.kit.slots.includes(id) || !carriedProp(id)?.action) return false;
  if (id === 'clam-noodles') return state.phase === 'end' && ['normal', 'true'].includes(state.result);
  if (id === 'fault-lamp' && state.phase !== 'repair') return false;
  return state.phase !== 'end';
}
