import chiefPresets from './chief-expression-presets.json' with { type: 'json' };

// Stable script IDs shared by dialogue, portraits and the model inspector.
export const expressionLabels = {
  chief: Object.fromEntries(Object.entries(chiefPresets).map(([id, preset]) => [id, preset.label])),
  rookie: {
    wet: '精神饱满', thirst: '口渴', dry: '脱水', woozy: '恍惚', listen: '倾听', happy: '开心',
    curious: '好奇', startled: '受惊', resolve: '下定决心', relief: '松了口气', doubt: '疑惑', panic: '惊慌',
  },
  mentor: {
    normal: '平静', tie: '整装', note: '叮嘱', sigh: '叹息', shock: '错愕', pleased: '欣慰',
    scrutinize: '审视', warn: '警戒', recall: '回忆', concern: '关切', proud: '引以为傲', farewell: '道别',
  },
  tech: {
    sales: '招揽', smug: '得意', count: '盘点', repair: '检修', serious: '正色', cheer: '欢呼',
    appraise: '估价', bargain: '讨价还价', diagnose: '查故障', idea: '灵机一动', overload: '应接不暇', victory: '大功告成',
  },
};
