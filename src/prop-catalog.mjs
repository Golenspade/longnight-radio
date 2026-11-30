// Order and names follow the 12 entries in the CHUXSA script's 道具清单.
// The burnt hat and the noodles are stages of one story item.
export const props = [
  { id: 'electrolyte', name: '电解质水（偷来的）', detail: '瓶身印着萌版羽啾。饮用后补充水分，当理智和稳定度都低于一半时，也能少量恢复这两项数值。' },
  { id: 'virtual-b', name: '虚拟B', detail: '正面铸着 chu2u，背面是星空中的羽啾。用触手抛起，翻过一圈后化作星币。' },
  { id: 'ice-fu', name: '冰福（和谐版）', detail: '一枚实体的「福」字封在冰块里。使用后立刻恢复大量理智。' },
  { id: 'verdict-chart', name: '出轨判定表', detail: '三栏判定已经被圈画了许多次，最左一栏留下的笔迹最深。' },
  { id: 'lotus-sticks', name: '一包荷花', detail: '宇宙标志印在烟盒式包装上。掀开翻盖，里面装的是巧克力饼干棒。' },
  { id: 'friends-chu', name: '朋友的啾', detail: '印着羽啾标志的青柠饮品。喝完立刻补满水分，也会降低理智和稳定度。' },
  { id: 'fault-lamp', name: '汽车故障灯', detail: '来自地球的仪表信号灯。使用后跳过本回合的修机流程。' },
  { id: 'summer-spirit', name: '夏风精灵', detail: '撬开的生蚝壳里装着一枚红白相间的北极贝。' },
  { id: 'guidebook', name: '引导书', detail: '一本再普通不过的书。翻开后，得到的引导既可能扩大波峰预读范围，也可能让它变窄。' },
  { id: 'butter-latte', name: '小黄油拿铁', detail: '咖啡杯上的羽啾把天线换成了鹿角，取「不停的鹿」之意。' },
  { id: 'foil-hat', name: '锡纸帽', detail: '用锡纸折成的防护帽。在特定结局中，两顶烧损的锡纸帽会合成一口炖花甲粉的锅。',
    forms: [
      { id: 'foil-hat', name: '完好' },
      { id: 'foil-hat-burnt', name: '烧毁' },
      { id: 'clam-noodles', name: '锡纸花甲粉', listed: true,
        detail: '两顶烧损的锡纸帽合成一口锅，细粉丝和带壳花甲在汤里炖熟。飞船升空后，羽啾和宇宙猫围坐炉边，分食这锅花甲粉。' },
    ] },
  { id: 'drive-30tb', name: '30TB 硬盘', detail: '站长交给你的两块企业级机械硬盘，用于把三个道具槽永久扩充到四个。' },
];

export const catalogEntries = props.flatMap(prop => [prop, ...(prop.forms ?? []).filter(form => form.listed)]);

export function propFromId(id) {
  return props.find(prop => prop.id === id || prop.forms?.some(form => form.id === id));
}
