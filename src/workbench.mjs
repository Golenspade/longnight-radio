import { stages } from './story.mjs';

const correction = (report, subject, answer, rejection) => ({
  report, answer, rejection,
  options: [['lower', `降低${subject}`], ['hold', `维持${subject}`], ['raise', `提高${subject}`]],
});

const exercises = [
  [
    correction('检修表实测 7 V，供电闸工作范围为 10–12 V。', '供电电压', 'raise', '供电仍低于工作范围。'),
  ],
  [
    correction('两只钟同时启动。每格 1 秒，授时钟比参考钟多走了 3 格。', '时钟走速', 'lower', '授时钟仍快于参考钟。'),
  ],
  [
    {
      report: '保护罩内有积霜。线路自检通过，罩内温度低于冰点。',
      options: [['reset', '重启馈源'], ['defrost', '清除积霜'], ['boost', '提高接收增益']],
      answer: 'defrost', rejection: '罩内的霜仍在遮挡馈源。',
    },
    correction('馈源恢复后读数为 18 dB。目标范围 9–11 dB，过高会削平峰顶。', '增益', 'lower', '峰顶仍有削平，读数高于目标范围。'),
  ],
  [
    correction('参考源方位为 42°。轴编码器读数为 46°，回差已消除。', '方位角', 'lower', '方位读数仍大于参考值。'),
    correction('标准频标是 10 MHz。低档和高档两次复测均为 9.8 MHz。', '参考频率', 'raise', '复测频率仍低于标准频标。'),
  ],
  [
    correction('每秒写入 96 块，缓存每秒排空 72 块。丢帧只出现在缓存满时。', '排空速率', 'raise', '写入仍快于排空，缓存会再次装满。'),
    {
      report: '轻晃插头时信号断续，压紧锁扣后立即恢复。两侧电压正常。',
      options: [['reseat', '重插并锁紧'], ['boost', '提高供电'], ['reset', '重启采样']],
      answer: 'reseat', rejection: '插头一松动，信号还是会中断。',
    },
  ],
  [
    correction('东西极化的参考夹角为 90°。复测 106°，两路信号同时变弱。', '极化角', 'lower', '夹角仍超过参考值。'),
    correction('输入 48 Hz，实测采样 64 Hz。记录卡要求采样至少是输入频率的两倍。', '采样率', 'raise', '采样不足 96 Hz，波形仍会混叠。'),
  ],
  [
    {
      report: '继电器合闸命令已送达，线圈有电。触点闭合时接触电阻仍异常偏高。',
      options: [['reset', '重复合闸'], ['boost', '提高线圈电压'], ['contacts', '清洁并复测触点']],
      answer: 'contacts', rejection: '触点的接触电阻仍异常偏高。',
    },
    correction('回波中心在 +4°。参考镜和编码器一致，要求将偏差归零。', '反射面仰角', 'lower', '回波中心仍高于参考方向。'),
    correction('试验带宽 24 kHz，已覆盖双载波。手册上限为 30 kHz，实测开到了 52 kHz。', '馈线带宽', 'lower', '宽带底噪仍压住弱峰。'),
  ],
  [
    correction('回录轮盘显示 26 格，独立时间码已走到 29 格。另两站时间码一致。', '回录速度', 'raise', '纸带仍落后于独立时间码。'),
    correction('本站记录比三站共同参考早 2 ms，线路两次往返测试均正常。', '授时延迟', 'raise', '本站记录的时间仍偏早。'),
    {
      report: '收端能看见信号，回读校验只有最后一个端口失败。拔下测试线后，本端回声消失。',
      options: [['power', '增加发射功率'], ['loop', '解除测试环回'], ['clock', '重置全站时钟']],
      answer: 'loop', rejection: '该端口仍接在自己的测试回路上。',
    },
  ],
  [
    correction('目标角为 206°。参考盘为 206°，编码器读回 203°。', '编码器补偿', 'raise', '读回角仍落后于参考盘。'),
    correction('保护门限为 4.2 V，手册上限 3.6 V。小信号 1.1 V，可保持通过。', '保护门限', 'lower', '保护门限仍高于手册上限。'),
    {
      report: '发射线与收信线隔离正常，但维护旁路仍接通，暂停发射时仍有回灌。',
      options: [['cut', '断开发射旁路'], ['boost', '提高发射功率'], ['reset', '重启显示器']],
      answer: 'cut', rejection: '维护旁路仍在回灌。',
    },
  ],
  [
    correction('原始光度与备用探头一致。触发值为 18，暗场噪抗要求至少为 25。', '触发门限', 'raise', '触发线仍低于暗场噪声。'),
    {
      report: '两份存档都已落盘。读回发现索引校验报错，逐条核对的数据块都通过了。',
      options: [['erase', '清空数据块'], ['reindex', '重建档案索引'], ['power', '提高机柜供电']],
      answer: 'reindex', rejection: '数据块完好，读回仍卡在索引。',
    },
    correction('主路断开时，备路从 12 V 升到 14 V。记录机工作范围为 10–12 V。', '备路电压', 'lower', '切换到备路时电压仍然偏高。'),
  ],
];

export function repairExercise(stage, module) {
  return exercises[stage]?.[module] ?? null;
}

const secondary = {
  6: [.68],
  7: [.31],
  8: [.65],
  9: [.23, .57],
};
const interference = { 4: .68, 5: .32, 6: .46, 7: .56, 8: .39, 9: .38 };

export function lockWidth(stage) {
  return Math.max(.022, .112 - stage * .0105);
}

const spectra = stages.map((stage, index) => {
  const width = lockWidth(index);
  return [
    ...[stage.target, ...(secondary[index] ?? [])].map((position, i) => ({
      position, width, amplitude: i ? .72 - (i - 1) * .12 : .94, kind: 'carrier', index: i,
    })),
    ...(interference[index] == null ? [] : [
      { position: interference[index], width: .081, amplitude: .96, kind: 'noise' },
    ]),
  ];
});

export function spectrumFor(stage) {
  return spectra[stage];
}

export function spectrumReading(stage, tuning) {
  return spectrumFor(stage).reduce((strongest, peak) => {
    const difference = Math.abs(tuning - peak.position);
    const strength = peak.amplitude * Math.exp(-.24 * (difference / peak.width) ** 2);
    return strength > strongest.strength ? { peak, difference, strength } : strongest;
  }, { peak: null, difference: Infinity, strength: 0 });
}
