import { props } from './prop-catalog.mjs';
import { chapters } from './campaign-data.mjs';

export const propPrices = {
  electrolyte: 30, 'virtual-b': 20, 'ice-fu': 50, 'verdict-chart': 30, 'lotus-sticks': 35,
  'friends-chu': 40, 'fault-lamp': 65, 'summer-spirit': 45, guidebook: 40, 'butter-latte': 45, 'foil-hat': 60,
};
export const clearanceStage = 9;
export const clearanceDiscount = 5;
export function propPrice(stage, id) {
  if (!Object.hasOwn(propPrices, id)) return null;
  return propPrices[id] - (stage === clearanceStage && id !== 'virtual-b' ? clearanceDiscount : 0);
}

const states = {
  'foil-hat-worn': ['foil-hat', '锡纸帽 · 已戴好', '烧毁锡纸帽', 'foil-hat-burnt'],
  'foil-hat-burnt': ['foil-hat-burnt', '锡纸帽 · 已烧毁', '槽位已锁定', null],
  'clam-noodles': ['clam-noodles', '锡纸花甲粉', '吃花甲粉', 'eat-clam-noodles'],
};
export function carriedProp(id) {
  if (Object.hasOwn(states, id)) {
    const [icon, name, label, action] = states[id];
    return { icon, name, label, action };
  }
  const prop = props.find(prop => prop.id === id);
  if (!prop) return null;
  const label = id === 'foil-hat' ? '戴上锡纸帽'
    : id === 'virtual-b' ? '捏碎虚拟B'
      : id === 'drive-30tb' ? '关末自动安装' : '使用' + prop.name;
  return { icon: id, name: prop.name, label, action: id === 'drive-30tb' ? null : id };
}

export const kitCapacity = kit => kit.expanded ? 4 : 3;
export const wornHat = kit => kit.slots.includes('foil-hat-worn') ? 'foil-hat' : null;
const isHat = id => id.startsWith('foil-hat') || id === 'clam-noodles';

export function restoreKit(saved) {
  const kit = { expanded: saved?.expanded === true, slots: [] };
  if (!Array.isArray(saved?.slots)) return kit;
  for (const id of saved.slots) {
    if (kit.slots.length >= kitCapacity(kit)) break;
    if (typeof id !== 'string' || (!Object.hasOwn(propPrices, id) && !Object.hasOwn(states, id))) continue;
    if (isHat(id) && kit.slots.some(isHat)) continue;
    kit.slots.push(id);
  }
  if (saved.cookPending === true && kit.slots.includes('clam-noodles')) kit.cookPending = true;
  if (Number.isInteger(saved.latteStage) && saved.latteStage >= 3 && saved.latteStage <= 10
      && Array.isArray(saved.latteModules)) {
    const all = new Set(saved.latteModules.filter(index => Number.isInteger(index) && index >= 0 && index < 3));
    if (all.size) {
      kit.latteStage = saved.latteStage;
      kit.latteModules = [...all];
    }
  }
  if (Number.isInteger(saved.guardStage) && saved.guardStage >= 3 && saved.guardStage <= 10 && wornHat(kit)) kit.guardStage = saved.guardStage;
  if (Number.isInteger(saved.virtualBPurchasedStage) && saved.virtualBPurchasedStage >= 2 && saved.virtualBPurchasedStage <= 9) {
    kit.virtualBPurchasedStage = saved.virtualBPurchasedStage;
  }
  return kit;
}

const kitAvailable = state => state.stage >= 2 && !['arrival', 'end'].includes(state.phase) && !state.queue.length;
export const shopAvailable = state => state.stage >= 2 && state.stage <= 9
  && !['arrival', 'end'].includes(state.phase) && !state.queue.length;

export function purchaseIssue(state, id) {
  const price = propPrice(state.stage, id);
  if (price == null || !shopAvailable(state)) return '暂不可购买';
  if (id === 'virtual-b' && state.kit.virtualBPurchasedStage === state.stage) return '本关已购';
  if (id === 'foil-hat' && state.kit.slots.some(isHat)) return '已持有';
  if (state.kit.slots.length >= kitCapacity(state.kit)) return '道具槽已满';
  return state.coins < price ? '星币不足' : '';
}

export function buyProp(state, id) {
  if (purchaseIssue(state, id)) return false;
  state.coins -= propPrice(state.stage, id);
  state.kit.slots.push(id);
  if (id === 'virtual-b') state.kit.virtualBPurchasedStage = state.stage;
  return true;
}

export function canDiscardProp(state, index) {
  const id = state.kit.slots[index];
  return Number.isInteger(index) && kitAvailable(state)
    && (Object.hasOwn(propPrices, id) || id === 'foil-hat-worn');
}

export const chapterLabel = stage => `第 ${String(stage).padStart(2, '0')} 关`;
export function hatProtectionLabel(state) {
  const stage = state.kit.guardStage;
  if (stage > state.stage) return `防护将在${chapterLabel(stage)}开始时生效，关末结束。`;
  if (stage === state.stage) return `${chapterLabel(stage)}防护中，关末结束。`;
  return '防护已过期。';
}

export function lattePlan(state) {
  const stage = state.stage + 1;
  const selected = state.kit.latteStage === stage ? state.kit.latteModules : [];
  const remaining = (chapters[stage]?.repairs ?? []).map((_, index) => index).filter(index => !selected.includes(index));
  return { stage, selected, remaining };
}

export function canUseProp(state, id) {
  if (state.queue.length || !state.kit.slots.includes(id) || !carriedProp(id)?.action) return false;
  if (id === 'clam-noodles') return state.phase === 'end' && state.result === 'true';
  if (!kitAvailable(state)) return false;
  if (id === 'fault-lamp') return state.phase === 'repair';
  if (id === 'foil-hat' || id === 'foil-hat-worn') return state.stage < 10;
  if (id === 'butter-latte') return state.water < 100 || lattePlan(state).remaining.length > 0;
  return true;
}
