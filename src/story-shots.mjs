// Screen direction for the numbered shots in the formal CHUXSA script.
// Campaign state owns when a shot runs. This module only describes its staging.

const rookie = (pose, look = 'console', action, mark = 'left') => ({ mark, pose, look, action });
const mentor = (pose, look = 'rookie', action, mark = 'center-left') => ({ mark, pose, look, action });
const tech = (pose, look = 'console', action, mark = 'center-right') => ({ mark, pose, look, action });
const chief = (pose, look = 'rookie', action, mark = 'right') => ({ mark, pose, look, action });
const radioVoice = pose => ({ mark: 'offscreen', pose, look: 'radio', visible: false });

function view(camera, focus, move, options = {}) {
  return { camera, focus, move, ...options };
}

function repair(modules, set, options = {}) {
  const beats = Object.fromEntries(modules.map(([focus, description]) => [
    focus,
    view('detail', focus, 'push', {
      description, highlight: [focus], actors: { rookie: rookie('resolve', focus, 'operate', 'console') },
    }),
  ]));
  return view('wide', 'console', 'pan-right', {
    set, description: '机位依次亮起，宇宙猫沿机台逐项检修。', highlight: modules.map(([id]) => id),
    actors: { rookie: rookie('resolve', 'console', 'operate', 'console') }, beats, ...options,
  });
}

function capture(index, options = {}) {
  return view('detail', 'spectrum', 'push', {
    description: '把指针稳在窄峰上，录音灯随进度点亮。',
    highlight: ['spectrum'], actors: { rookie: rookie('listen', 'spectrum', 'operate', 'console') },
    capture: index, ...options,
  });
}

const chapters = [
  {
    id: 'tutorial', set: 'hall-dim', shots: [
      ['arrival', view('wide', 'desk-lamp', 'fade-in', {
        description: '门开，宇宙猫从左侧进来。小台灯点亮桌角，三台机器屏幕保持熄灭。',
        props: ['desk-lamp', 'name-badge'],
        actors: { rookie: rookie('wet', 'room', 'enter'), mentor: mentor('normal', 'rookie', undefined, 'right') },
        beats: {
          badge: view('detail', 'name-badge', 'cut', { actors: { mentor: mentor('note', 'rookie', 'offer', 'right') } }),
        },
        lines: {
          'mentor:tie': { actors: { mentor: mentor('tie', 'rookie', 'lean', 'right') } },
          'mentor:note': { camera: 'medium', focus: 'name-badge', actors: { mentor: mentor('note', 'rookie', 'offer', 'right') } },
        },
      })],
      ['status-tutorial', view('medium', 'status-bars', 'push', {
        description: '镜头微推，左下角三项 HUD 逐个高亮。',
        highlight: ['water', 'san', 'stability'],
        actors: { rookie: rookie('listen', 'status-bars', 'listen'), mentor: mentor('sigh', 'status-bars', 'point', 'right') },
        beats: {
          water: { focus: 'water', highlight: ['water'] },
          san: { focus: 'san', highlight: ['san'] },
          stability: { focus: 'stability', highlight: ['stability'] },
        },
      })],
      ['repair', repair([
        ['power', '接上左机供电线并合闸。'],
        ['relay', '拧紧中间中继机并校正抖动。'],
        ['array', '校准右侧天线，绿色波形接通。'],
      ], 'hall-dim', {
        props: ['desk-lamp'],
        actors: { rookie: rookie('listen', 'console'), mentor: mentor('tie', 'console', 'point', 'right') },
      })],
      ['first-signal', capture(1, {
        set: 'hall', props: ['phone', 'receipt'],
        actors: { rookie: rookie('listen', 'spectrum', 'operate', 'console'), mentor: mentor('pleased', 'rookie', undefined, 'right') },
        beats: {
          playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends', actors: { rookie: rookie('listen', 'radio', 'listen') } }),
          phone: view('detail', 'phone', 'tilt-down', { highlight: ['phone'], actors: { rookie: rookie('curious', 'phone', 'operate') } }),
          'turn-in': view('two-shot', 'receipt', 'rack', { actors: { rookie: rookie('happy', 'mentor', 'offer'), mentor: mentor('pleased', 'receipt', 'write', 'right') } }),
        },
      })],
      ['first-meeting', view('two-shot', 'hate-book', 'push', {
        set: 'hall', description: '老猫提醒查岗规则；羽啾推门钻进主厅，靠近打量宇宙猫。',
        props: ['hate-book', 'duty-sheet'], actors: { rookie: rookie('listen', 'mentor'), mentor: mentor('sigh', 'rookie', undefined, 'right') },
        beats: {
          entrance: view('medium', 'door', 'pan-right', { actors: { chief: chief('normal', 'rookie', 'enter', 'door') } }),
          inspection: view('two-shot', 'rookie', 'push', {
            cg: 'develop-check', description: '羽啾俯身轻戳宇宙猫的圆脑袋，宇宙猫受惊轻轻一弹。',
            actors: { chief: chief('smile', 'rookie', 'tap', 'center-right'), rookie: rookie('startled', 'chief', 'flinch', 'center-left'), mentor: { visible: false } },
          }),
          choice: view('two-shot', 'chief', 'hold', { actors: { chief: chief('annoyed') } }),
          exit: view('detail', 'duty-sheet', 'fade-out', {
            actors: { chief: chief('smile', 'door', 'exit', 'door'), mentor: mentor('note', 'rookie', 'offer', 'right') },
          }),
        },
        variants: {
          a: { actors: { chief: chief('smile', 'rookie', 'wave') } },
          b: { focus: 'hate-book', actors: { chief: chief('annoyed', 'rookie', 'close-book') } },
        },
        lines: {
          'chief:normal': { camera: 'medium', focus: 'door', move: 'pan-right', actors: { chief: chief('normal', 'rookie', 'enter', 'door') } },
          'chief:smile': { camera: 'two-shot', focus: 'rookie', move: 'push', cg: 'develop-check', actors: { chief: chief('smile', 'rookie', 'tap', 'center-right') } },
          'chief:satisfied': { camera: 'close', focus: 'chief', move: 'hold', actors: { chief: chief('satisfied', 'rookie', 'inspect', 'center-right') } },
          'chief:annoyed': { camera: 'medium', focus: 'chief', actors: { chief: chief('annoyed', 'rookie', 'point') } },
        },
      })],
    ],
  },
  {
    id: 'first-watch', set: 'hall', shots: [
      ['first-shift', view('two-shot', 'duty-sheet', 'rack', {
        description: '羽啾在门外合门。老猫把椅子往后推，将印有 9527 的值班表推过来。',
        props: ['duty-sheet', 'water-cup'],
        actors: { rookie: rookie('wet', 'mentor'), mentor: mentor('tie', 'rookie', 'sit-back', 'right') },
        beats: {
          'duty-sheet': view('detail', 'duty-sheet', 'tilt-down', { actors: { mentor: mentor('note', 'rookie', 'offer', 'right') } }),
          repair: repair([['power', '恢复供电电流机。'], ['relay', '恢复信号中继机。']], 'hall'),
        },
      })],
      ['archive-signal', capture(1, {
        props: ['phone'],
        beats: {
          archive: view('detail', 'phone', 'rack', { description: '首条录音落袋，手机亮屏提示初投稿和故障灯档案。', highlight: ['phone'] }),
        },
      })],
      ['debut-farewell', capture(2, {
        props: ['phone', 'receipt'],
        actors: { rookie: rookie('listen', 'radio', 'listen'), mentor: mentor('note', 'rookie', undefined, 'right') },
        beats: {
          playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends' }),
          choice: view('two-shot', 'rookie', 'hold'),
        },
        variants: {
          a: { focus: 'receipt', actors: { mentor: mentor('pleased', 'receipt', 'write', 'right') } },
          b: { camera: 'medium', focus: 'mentor', actors: { mentor: mentor('sigh', 'rookie', 'lean', 'right') } },
        },
      })],
      ['water-check', view('two-shot', 'door', 'pan-right', {
        description: '羽啾端杯探头，视线落到满杯水；她碰一下杯壁并把水推到宇宙猫爪边。',
        props: ['water-cup'], actors: { rookie: rookie('wet', 'chief'), chief: chief('smile', 'rookie', 'peek', 'door') },
        lines: {
          'chief:normal': { focus: 'water-cup', actors: { chief: chief('normal', 'water-cup', 'look-down') } },
          'chief:annoyed': { camera: 'detail', focus: 'water-cup', move: 'rack', actors: { chief: chief('annoyed', 'water-cup', 'offer', 'center-right') } },
          'rookie:happy': { camera: 'close', focus: 'rookie', move: 'hold', actors: { rookie: rookie('happy', 'water-cup', 'drink') } },
          'chief:satisfied': { focus: 'door', actors: { chief: chief('satisfied', 'rookie', 'wave', 'door') } },
        },
        beats: { exit: { move: 'pan-right', actors: { chief: chief('satisfied', 'door', 'exit', 'door') } } },
      })],
      ['shutter-reveal', view('wide', 'shop-shutter', 'pan-right', {
        set: 'shop-shutter', cg: 'counter',
        description: '镜头转向右侧半开的卷帘门，技术猫从下沿探头，门后货架随卷帘晃一下。',
        props: ['electrolyte', 'ice-fu', 'fault-lamp'],
        actors: { rookie: rookie('listen', 'shop-shutter'), mentor: mentor('pleased', 'shop-shutter'), tech: tech('sales', 'rookie', 'peek', 'door') },
        lines: {
          'tech:smug': { camera: 'medium', focus: 'tech', actors: { tech: tech('smug', 'counter', 'point', 'door') } },
          'tech:count': { focus: 'bag', actors: { tech: tech('count', 'rookie', 'point', 'door') } },
        },
        beats: { exit: { move: 'fade-out' } },
      })],
    ],
  },
  {
    id: 'blue-counter', set: 'hall', shots: [
      ['counter', view('group', 'counter', 'push', {
        set: 'shop', description: '侧仓二号柜台开张。新人、老猫、技术猫从左到右分站，成排商品带价签。',
        props: ['electrolyte', 'ice-fu', 'lotus-sticks', 'fault-lamp'],
        actors: { rookie: rookie('wet', 'counter'), mentor: mentor('note', 'rookie', undefined, 'center'), tech: tech('sales', 'rookie', 'wave', 'counter') },
        beats: {
          gift: view('detail', 'electrolyte', 'rack', { actors: { tech: tech('smug', 'rookie', 'offer', 'counter'), rookie: rookie('happy', 'electrolyte', 'reach') } }),
          shop: { camera: 'wide', focus: 'counter', move: 'hold' },
          clock: view('detail', 'time-clock', 'cut', { set: 'hall', props: ['time-clock'], actors: { rookie: rookie('resolve', 'time-clock', 'operate', 'console'), mentor: mentor('normal', 'time-clock'), tech: { visible: false } } }),
        },
        lines: { 'tech:smug': { focus: 'electrolyte', actors: { tech: tech('smug', 'rookie', 'offer', 'counter') } } },
      })],
      ['landscape-request', capture(1, {
        description: '第一路窄峰带回观测地投稿，老猫提议留一张本地照片。',
        props: ['phone', 'receipt'],
        actors: { rookie: rookie('happy', 'phone'), mentor: mentor('pleased', 'window', 'point') },
        beats: {
          playback: view('medium', 'phone', 'rack'),
          choice: view('two-shot', 'rookie', 'hold'),
        },
        variants: {
          'photo-night': view('over-shoulder', 'window', 'pan-right', {
            description: '宇宙猫举起手机拍下窗外的夜空，将照片夹进回执。',
            props: ['phone', 'receipt', 'photo-night'], actors: { rookie: rookie('happy', 'window', 'operate', 'window') },
          }),
          'photo-light': view('over-shoulder', 'station-lights', 'pan-left', {
            description: '宇宙猫举起手机拍下站里刚亮的灯，将照片夹进回执。',
            props: ['phone', 'receipt', 'photo-light', 'station-lights'], actors: { rookie: rookie('happy', 'station-lights', 'operate') },
          }),
        },
      })],
      ['u-dream-power', capture(2, {
        props: ['phone'], actors: { rookie: rookie('happy', 'radio', 'listen'), tech: tech('count', 'rookie', undefined, 'counter'), mentor: mentor('sigh') },
        beats: {
          playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends' }),
          reaction: view('close', 'rookie', 'cut', { holdMs: 500, fx: 'reaction-hold', actors: { rookie: rookie('happy', 'radio', 'flinch') } }),
          choice: view('two-shot', 'tech', 'hold'),
        },
        variants: {
          a: { focus: 'tech', actors: { tech: tech('count', 'rookie', 'inspect', 'counter') } },
          b: { focus: 'tech', actors: { tech: tech('sales', 'rookie', 'wave', 'counter') } },
        },
      })],
      ['review-warning', view('two-shot', 'receipt', 'tilt-down', {
        description: '宇宙猫递交录音并领取工钱，老猫提醒下一班查岗。',
        props: ['phone', 'receipt', 'water-cup'],
        actors: { rookie: rookie('wet', 'mentor', 'offer'), mentor: mentor('tie', 'receipt', 'write', 'right'), tech: tech('sales', 'rookie', 'peek', 'door') },
        beats: { exit: { move: 'fade-out' } },
      })],
    ],
  },
  {
    id: 'first-review', set: 'south-console', shots: [
      ['review-arrival', view('group', 'desk', 'cut', {
        cg: 'first-review', description: '羽啾抱本子站在工位边，把电子计时器拍上桌。宇宙猫已有一点恍惚。',
        props: ['hate-book', 'timer', 'ice-fu'],
        actors: { rookie: rookie('woozy', 'mentor', 'stagger'), mentor: mentor('normal', 'rookie', undefined, 'center'), chief: chief('normal', 'timer', 'tap') },
        beats: { timer: view('detail', 'timer', 'tilt-down'), exit: { actors: { chief: chief('smile', 'door', 'exit', 'door') } } },
        lines: { 'chief:smile': { focus: 'door', actors: { chief: chief('smile', 'door', 'exit', 'door') } } },
      })],
      ['repair', repair([['power', '掀开馈源罩，清去积霜。'], ['relay', '复测削顶并降低输出增益。']], 'south-console', {
        props: ['timer'],
        actors: { rookie: rookie('resolve', 'console', 'operate', 'console'), mentor: mentor('normal', 'console', 'point') },
      })],
      ['mother-planet', capture(1, {
        description: '本音录完，档案叠上观众文字回声；羽啾从门口探出，技术猫随后从侧仓探头。',
        props: ['phone', 'transcript', 'timer', 'ice-fu'], fx: 'slight-double',
        actors: { rookie: rookie('happy', 'phone'), mentor: mentor('note', 'phone'), chief: chief('annoyed', 'rookie', 'peek', 'door'), tech: tech('serious', 'rookie', 'peek', 'counter') },
        beats: {
          playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends', actors: { chief: { visible: false }, tech: { visible: false } } }),
          transcript: view('detail', 'phone', 'rack', { highlight: ['phone'] }),
          choice: view('two-shot', 'chief', 'hold'),
          exit: { actors: { chief: chief('normal', 'door', 'exit', 'door') } },
        },
        variants: {
          a: view('close', 'chief', 'push', { fx: 'dim', actors: { chief: chief('angry', 'rookie', 'lean'), mentor: mentor('sigh', 'rookie', 'lean') } }),
          b: view('two-shot', 'chief', 'pull', { actors: { chief: chief('satisfied', 'rookie', 'wave'), mentor: mentor('pleased', 'receipt', 'reach') } }),
        },
      })],
      ['short-wave', capture(2, {
        props: ['phone', 'receipt', 'timer'],
        actors: { rookie: rookie('wet', 'spectrum', 'operate', 'console'), mentor: mentor('note', 'receipt', 'write') },
        beats: { 'turn-in': view('detail', 'receipt', 'rack') },
      })],
      ['solar-quiet', capture(3, {
        props: ['phone', 'receipt', 'timer'], fx: 'slight-double',
        actors: { rookie: rookie('happy', 'radio', 'listen'), mentor: mentor('pleased', 'receipt', 'write') },
        beats: { playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends' }) },
      })],
      ['review-result', view('group', 'receipt', 'push', {
        description: '铃响，羽啾回到工位，核对前辈手里的签收回执。',
        props: ['timer', 'hate-book', 'receipt'],
        actors: { rookie: rookie('listen', 'chief'), mentor: mentor('normal', 'receipt', 'offer'), chief: chief('normal', 'receipt', 'inspect') },
        variants: {
          pass: view('two-shot', 'electrolyte', 'rack', {
            cg: 'first-review', props: ['receipt', 'electrolyte', 'bottle-note'],
            actors: { chief: chief('satisfied', 'rookie', 'offer'), mentor: mentor('pleased', 'receipt', 'write'), rookie: rookie('happy', 'electrolyte', 'reach') },
            beats: {
              reward: { actors: { chief: chief('soft', 'rookie', 'offer') } },
              'drink-now': { focus: 'rookie', actors: { rookie: rookie('happy', 'electrolyte', 'drink') } },
              note: view('detail', 'bottle-note', 'tilt-down', { actors: { rookie: rookie('happy', 'bottle-note', 'unfold') } }),
            },
          }),
          fail: view('detail', 'hate-book', 'cut', {
            fx: 'impact', props: ['hate-book', 'bandage'],
            actors: { chief: chief('angry', 'hate-book', 'write'), mentor: mentor('sigh', 'rookie', 'offer'), rookie: rookie('thirst', 'chief', 'flinch') },
            beats: { impact: view('two-shot', 'rookie', 'shake', { actors: { chief: chief('angry', 'rookie', 'tap') } }) },
          }),
        },
      })],
      ['leak-warning', view('group', 'door', 'pan-right', {
        description: '羽啾指向走廊里的水影；老猫看向压在机柜边的旧纸笔记。',
        props: ['old-notebook'],
        actors: { chief: chief('normal', 'door', 'point', 'door'), mentor: mentor('note', 'old-notebook', 'look-down'), rookie: rookie('happy', 'chief') },
        beats: { exit: { move: 'fade-out', actors: { chief: chief('annoyed', 'door', 'exit', 'door') } } },
      })],
    ],
  },
  {
    id: 'leak', set: 'hall', shots: [
      ['leak-arrival', view('low', 'floor', 'tilt-up', {
        set: 'coolant-leak', cg: 'leak', fx: 'spray',
        description: '地面积水沿桌脚爬向机箱，镜头顺着水花抬起。技术猫抓住总闸，老猫拦住新人。',
        props: ['power-cell', 'water-cup', 'dry-cloth'],
        actors: { rookie: rookie('thirst', 'water-cup', 'flinch'), mentor: mentor('shock', 'floor', 'brace', 'center'), tech: tech('repair', 'console', 'operate', 'right') },
      })],
      ['leak-choice', view('wide', 'console', 'rack', {
        set: 'coolant-leak', description: '在湿机箱与干台上的备用水之间切换焦点。',
        props: ['water-cup', 'sandbags', 'power-cell'],
        actors: { rookie: rookie('thirst', 'console'), mentor: mentor('sigh', 'console', 'brace'), tech: tech('repair', 'floor', 'operate', 'right') },
        variants: {
          machine: view('two-shot', 'power-cell', 'track', {
            description: '宇宙猫和老猫合力抬机箱到干台，技术猫稳住水路。',
            actors: { rookie: rookie('thirst', 'power-cell', 'lift', 'console'), mentor: mentor('pleased', 'power-cell', 'lift', 'center'), tech: tech('cheer', 'rookie', 'wave', 'right') },
          }),
          water: view('two-shot', 'water-cup', 'rack', {
            description: '宇宙猫先喝水，老猫独自抬机箱，技术猫拦住积水。',
            actors: { rookie: rookie('wet', 'water-cup', 'drink'), mentor: mentor('sigh', 'power-cell', 'lift', 'console'), tech: tech('serious', 'floor', 'brace', 'right') },
          }),
        },
      })],
      ['repair', repair([['power', '干布在手边，断开积水附近交换口，恢复进水、回水。'], ['relay', '回查两次复测，抬升偏低的参考频标。']], 'coolant-leak', {
        props: ['dry-cloth', 'sandbags'],
        actors: { rookie: rookie('resolve', 'console', 'operate', 'console'), tech: tech('repair', 'rookie', 'offer') },
      })],
      ['fukakai', capture(1, {
        description: '机台亮起，残水还在滴。留完整听歌时间，原声结束后羽啾穿防滑拖鞋从门口探头。',
        props: ['headphones', 'dry-cloth', 'phone'],
        actors: { rookie: rookie('listen', 'radio', 'listen'), mentor: mentor('pleased', 'rookie') },
        beats: {
          playback: view('medium', 'rookie', 'hold', { timing: 'until-audio-ends' }),
          entrance: view('medium', 'door', 'pan-right', { actors: { chief: chief('normal', 'floor', 'peek', 'door'), mentor: mentor('sigh', 'dry-cloth', 'look-down') } }),
          choice: view('two-shot', 'dry-cloth', 'rack', { actors: { chief: chief('normal', 'mentor', undefined, 'door') } }),
        },
        variants: {
          a: { focus: 'dry-cloth', actors: { rookie: rookie('listen', 'mentor', 'offer'), chief: chief('soft', 'rookie', 'lean') } },
          b: { focus: 'mentor', actors: { mentor: mentor('sigh', 'dry-cloth', 'look-down'), chief: chief('smile', 'mentor', 'lean') } },
        },
        lines: { 'chief:normal': { focus: 'door', move: 'pan-right', actors: { chief: chief('normal', 'floor', 'peek', 'door') } } },
      })],
      ['leak-followups', capture(2, {
        props: ['phone', 'receipt', 'dry-cloth'],
        actors: { rookie: rookie('happy', 'radio', 'listen'), mentor: mentor('pleased', 'receipt', 'write') },
        beats: {
          'capture-2': { description: '残水滴答和《羽爱》交叠，宇宙猫侧耳。' },
          'capture-3': capture(3, { description: '用指尖桌面节奏过渡至复测，老猫准备签收。' }),
          'turn-in': view('detail', 'receipt', 'rack'),
        },
      })],
      ['drive-reward', view('group', 'desk', 'push', {
        description: '积水清掉后，羽啾把两块企业级硬盘放上桌，推到宇宙猫面前。',
        props: ['drive-30tb'],
        actors: { rookie: rookie('happy', 'drive-30tb', 'reach'), mentor: mentor('pleased'), chief: chief('satisfied', 'rookie') },
        beats: {
          reward: view('detail', 'drive-30tb', 'tilt-down', { actors: { chief: chief('soft', 'rookie', 'offer') } }),
          exit: { move: 'fade-out' },
        },
        lines: { 'chief:soft': { camera: 'detail', focus: 'drive-30tb', actors: { chief: chief('soft', 'rookie', 'offer') } } },
      })],
    ],
  },
  {
    id: 'airwaves', set: 'crosstalk', shots: [
      ['crosstalk-arrival', view('wide', 'spectrum', 'cut', {
        cg: 'crosstalk', description: '多道波峰挤在频谱上。技术猫展示外卖菜单，羽啾盯着同期联动的声道。',
        props: ['food-order'], fx: 'crossed-waves',
        actors: { rookie: rookie('listen', 'tech'), tech: tech('smug', 'food-order', 'offer', 'center'), chief: chief('annoyed', 'spectrum', 'point'), mentor: mentor('note', 'spectrum', 'point') },
      })],
      ['repair', repair([['power', '缓存盘排空跟不上写入；维修时盯住累积块。'], ['relay', '重新插入接线槽，压紧锁扣。']], 'crosstalk')],
      ['delivery-interference', capture(1, {
        description: '宽峰广告盖过窄峰，转向可用窄峰后，台内仍能听见外卖串台。',
        props: ['food-order', 'phone'], fx: 'crossed-waves',
        actors: { rookie: rookie('listen', 'radio', 'listen'), mentor: mentor('note', 'spectrum'), chief: chief('annoyed', 'radio') },
        beats: { choice: view('two-shot', 'rookie', 'hold') },
        variants: {
          a: { focus: 'spectrum', actors: { rookie: rookie('resolve', 'spectrum', 'operate', 'console'), mentor: mentor('pleased') } },
          b: view('medium', 'chief', 'push', { actors: { chief: chief('angry', 'rookie', 'point') } }),
        },
      })],
      ['first-collab', capture(2, {
        description: '双声道先后接上。录音结束响起掌声，羽啾拍拍宇宙猫的脑袋。',
        props: ['phone'], fx: 'joined-waves',
        actors: { rookie: rookie('happy', 'radio', 'listen'), chief: chief('satisfied', 'radio', 'applaud'), tech: tech('cheer', 'rookie', 'applaud') },
        beats: {
          playback: view('two-shot', 'screen', 'hold', { timing: 'until-audio-ends' }),
          praise: view('two-shot', 'rookie', 'push', { actors: { chief: chief('smile', 'rookie', 'tap', 'center-right') } }),
        },
        lines: { 'chief:smile': { camera: 'two-shot', focus: 'rookie', actors: { chief: chief('smile', 'rookie', 'tap', 'center-right') } } },
      })],
      ['anomaly', capture(3, {
        description: '最细的峰被锁住后电流骤停，画面短暂扭曲。老猫侧眼确认话筒无人碰过。',
        fx: 'distortion', props: ['microphone', 'headphones'],
        actors: { rookie: rookie('woozy', 'radio', 'flinch'), mentor: mentor('shock', 'microphone'), tech: tech('serious', 'console', 'inspect') },
        beats: { playback: view('close', 'rookie', 'rack', { timing: 'until-audio-ends' }) },
      })],
      ['overload-warning', view('two-shot', 'rookie', 'push', {
        description: '羽啾收起玩笑确认宇宙猫状态，机房散热灯闪黄。',
        fx: 'amber-warning', props: ['receipt', 'ice-fu'],
        actors: { rookie: rookie('wet', 'chief'), chief: chief('soft', 'rookie', 'lean', 'center-right'), mentor: mentor('tie', 'console', 'point') },
        beats: { exit: { move: 'fade-out' } },
      })],
    ],
  },
  {
    id: 'overload', set: 'hall', shots: [
      ['overload-arrival', view('wide', 'heat-vent', 'cut', {
        set: 'overload', cg: 'overload', fx: 'smoke',
        description: '排风口涌出白烟，墙上灯光泛红；羽啾快步过来设下第二轮查岗。',
        props: ['timer', 'fault-lamp', 'butter-latte'],
        actors: { rookie: rookie('thirst', 'console', 'brace'), tech: tech('serious', 'console', 'inspect', 'center'), chief: chief('normal', 'rookie', 'enter'), mentor: mentor('note', 'rookie') },
      })],
      ['repair', repair([['power', '从热像最亮的右上角开始收紧散热架。'], ['relay', '升高连续采样板的采样率。']], 'overload', {
        props: ['timer'],
        variants: {
          skip: view('detail', 'fault-lamp', 'cut', { set: 'hall', props: ['fault-lamp', 'butter-latte'], highlight: [] }),
        },
      })],
      ['fan-rebound', capture(1, {
        props: ['phone', 'timer'], actors: { rookie: rookie('woozy', 'radio', 'listen'), tech: tech('count', 'rookie'), mentor: mentor('note', 'receipt') },
        beats: { choice: view('two-shot', 'tech', 'hold') },
        variants: {
          a: { focus: 'receipt', actors: { rookie: rookie('wet', 'mentor', 'offer'), mentor: mentor('pleased', 'receipt', 'write') } },
          b: { focus: 'tech', actors: { tech: tech('smug', 'console', 'point') } },
        },
      })],
      ['distant-signal', capture(2, {
        props: ['phone', 'receipt', 'timer'],
        actors: { rookie: rookie('wet', 'spectrum', 'operate', 'console'), mentor: mentor('note', 'receipt', 'write') },
        beats: {
          'capture-3': capture(3, {
            description: '风扇短暂停转，远处亮窄峰冒出，宇宙猫贴近耳机细听。',
            camera: 'medium', focus: 'rookie', fx: 'slight-double', actors: { rookie: rookie('woozy', 'radio', 'listen'), mentor: mentor('pleased', 'spectrum', 'point') },
          }),
          'capture-4': capture(4, { focus: 'receipt', actors: { rookie: rookie('wet', 'mentor', 'offer') } }),
        },
      })],
      ['review-result', view('group', 'receipt', 'push', {
        description: '第二轮电子铃响，羽啾来到机台边核对回执，墙角只剩一格备用电。',
        props: ['timer', 'receipt', 'hate-book', 'backup-meter'],
        actors: { rookie: rookie('listen', 'chief'), mentor: mentor('normal', 'receipt', 'offer'), chief: chief('normal', 'receipt', 'inspect') },
        variants: {
          pass: view('two-shot', 'electrolyte', 'rack', {
            cg: 'chief-review', props: ['electrolyte', 'backup-meter'],
            actors: { chief: chief('satisfied', 'rookie', 'offer'), mentor: mentor('pleased', 'receipt'), rookie: rookie('happy', 'electrolyte', 'reach') },
            beats: {
              'drink-now': { focus: 'rookie', actors: { rookie: rookie('happy', 'electrolyte', 'drink') } },
              'backup-power': view('detail', 'backup-meter', 'rack', { actors: { rookie: rookie('listen', 'backup-meter'), chief: chief('soft', 'backup-meter', 'lean') } }),
              confession: view('two-shot', 'chief', 'push', { holdMs: 2000, actors: { chief: chief('soft', 'rookie', 'lean', 'center-right'), rookie: rookie('listen', 'chief') } }),
            },
            lines: {
              'rookie:listen': { camera: 'detail', focus: 'backup-meter', move: 'rack', actors: { rookie: rookie('listen', 'backup-meter') } },
              'chief:soft': { camera: 'two-shot', focus: 'chief', move: 'push', actors: { chief: chief('soft', 'rookie', 'lean', 'center-right') } },
              'chief:smile': { camera: 'two-shot', focus: 'chief', actors: { chief: chief('smile', 'rookie', 'look-down') } },
            },
          }),
          fail: view('detail', 'hate-book', 'cut', {
            fx: 'impact', props: ['hate-book', 'backup-meter', 'bandage'],
            actors: { chief: chief('angry', 'hate-book', 'write'), mentor: mentor('sigh', 'rookie', 'offer'), rookie: rookie('thirst', 'chief', 'flinch') },
            beats: {
              impact: view('two-shot', 'rookie', 'shake', { actors: { chief: chief('angry', 'rookie', 'tap') } }),
              'backup-power': view('detail', 'backup-meter', 'rack', { actors: { chief: chief('annoyed', 'backup-meter', 'look-down') } }),
            },
            lines: { 'chief:annoyed': { focus: 'backup-meter', move: 'rack', actors: { chief: chief('annoyed', 'backup-meter', 'look-down') } } },
          }),
        },
      })],
      ['storm-warning', view('two-shot', 'tech', 'push', {
        description: '收到磁暴预警。技术猫把话题转到柜台上的锡纸帽，宇宙猫先拿水杯。',
        props: ['foil-hat', 'water-cup'],
        actors: { tech: tech('serious', 'rookie'), rookie: rookie('wet', 'water-cup', 'reach') },
        beats: {
          hat: view('detail', 'foil-hat', 'rack', { actors: { tech: tech('sales', 'foil-hat', 'point') } }),
          exit: { move: 'fade-out' },
        },
        lines: { 'tech:sales': { camera: 'detail', focus: 'foil-hat', actors: { tech: tech('sales', 'foil-hat', 'point') } } },
      })],
    ],
  },
  {
    id: 'whispers', set: 'magnetic-storm', shots: [
      ['storm-arrival', view('wide', 'window', 'shake', {
        cg: 'magnetic-storm', fx: 'storm',
        description: '窗外闪电冲亮红色主厅，指针失控。窗台的水杯和墙上的猫皮来自宇宙猫幻觉。',
        props: ['ghost-cup', 'dust-cloth', 'ice-fu'],
        actors: { rookie: rookie('woozy', 'ghost-cup', 'stagger'), mentor: mentor('shock', 'rookie', 'brace', 'center'), chief: chief('annoyed', 'rookie'), tech: tech('serious', 'rookie', 'peek', 'door') },
        beats: {
          illusion: view('detail', 'ghost-cup', 'rack', { fx: 'slight-double' }),
          reassurance: view('two-shot', 'rookie', 'push', { actors: { chief: chief('soft', 'rookie', 'reach', 'center-right') } }),
        },
        lines: { 'chief:soft': { camera: 'two-shot', focus: 'rookie', actors: { chief: chief('soft', 'rookie', 'reach', 'center-right') } } },
      })],
      ['repair', repair([['power', '接通屏蔽与回传，避开测试端。'], ['relay', '清洁低频继电器触点并复测。'], ['array', '收窄低频馈线带宽，解除互锁。']], 'magnetic-storm')],
      ['hallucination', capture(1, {
        cg: 'hallucination', fx: 'hallucination', props: ['headphones', 'ghost-cup'],
        description: '红光晃动，耳边低语重叠。老猫敲桌两下，羽啾靠近把宇宙猫注意力拉回现实。',
        actors: { rookie: rookie('woozy', 'radio', 'stagger'), mentor: mentor('sigh', 'desk', 'knock'), chief: chief('angry', 'rookie', 'reach', 'center-right') },
        beats: {
          playback: view('close', 'rookie', 'hold', { timing: 'until-audio-ends' }),
          grounding: view('detail', 'desk', 'cut', { actors: { mentor: mentor('sigh', 'desk', 'knock') } }),
          choice: view('two-shot', 'rookie', 'hold', { fx: 'storm' }),
        },
        variants: {
          a: view('two-shot', 'rookie', 'pull', { actors: { chief: chief('soft', 'rookie', 'reach', 'center-right'), rookie: rookie('resolve', 'chief') } }),
          b: view('two-shot', 'mentor', 'rack', { actors: { mentor: mentor('sigh', 'rookie', 'lean'), chief: chief('smile', 'rookie') } }),
        },
      })],
      ['foil-meaning', capture(2, {
        description: '红光退去，假水杯消失，窗外泛蓝。技术猫展示锡纸帽，羽啾伸手摸自己的口袋。',
        props: ['foil-hat', 'receipt'], actors: { rookie: rookie('listen', 'window'), mentor: mentor('pleased', 'window') },
        beats: {
          'capture-3': capture(3, { set: 'deep-space', camera: 'profile', focus: 'window', fx: 'storm-clears', actors: { rookie: rookie('wet', 'window', 'look-down', 'window') } }),
          hat: view('detail', 'foil-hat', 'cut', { set: 'deep-space', actors: { tech: tech('sales', 'foil-hat', 'point') } }),
          pocket: view('close', 'chief', 'push', { set: 'deep-space', actors: { chief: chief('soft', 'rookie', 'reach') } }),
          exit: { set: 'deep-space', move: 'fade-out' },
        },
        lines: {
          'tech:sales': { set: 'deep-space', camera: 'detail', focus: 'foil-hat', actors: { tech: tech('sales', 'foil-hat', 'point') } },
          'chief:soft': { set: 'deep-space', camera: 'close', focus: 'chief', move: 'push', actors: { chief: chief('soft', 'rookie', 'reach') } },
        },
      })],
    ],
  },
  {
    id: 'strange', set: 'deep-space', shots: [
      ['main-signal-arrival', view('wide', 'window', 'rack', {
        cg: 'contact', description: '风暴散去，深空窗外透亮，频谱最右边出现缓慢漂移的细尖峰。',
        props: ['station-signal'], fx: 'drift',
        actors: { rookie: rookie('listen', 'spectrum'), mentor: mentor('note', 'spectrum', 'point', 'center'), chief: chief('soft', 'rookie'), tech: tech('repair', 'spectrum', 'point') },
        beats: { signal: view('detail', 'spectrum', 'pan-right', { highlight: ['spectrum'] }) },
      })],
      ['repair', repair([['power', '把本站与外站测线接到独立端口。'], ['relay', '校正两站授时偏差。'], ['array', '下调末级增益，让削平的峰顶恢复。']], 'deep-space')],
      ['supporting-frequencies', capture(1, {
        props: ['phone', 'receipt'],
        actors: { rookie: rookie('listen', 'spectrum', 'operate', 'console'), mentor: mentor('pleased', 'spectrum'), chief: chief('soft', 'rookie'), tech: tech('serious', 'spectrum') },
        beats: {
          choice: view('two-shot', 'receipt', 'hold', { actors: { mentor: mentor('note', 'rookie', 'offer') } }),
          'capture-2': capture(2),
          'capture-3': capture(3, { actors: { tech: tech('serious', 'spectrum', 'point') } }),
        },
        variants: {
          a: { focus: 'chief', actors: { chief: chief('soft', 'rookie', 'lean') } },
          b: { focus: 'tech', actors: { tech: tech('smug', 'rookie', 'lean') } },
        },
      })],
      ['main-signal', capture(4, {
        description: '宇宙猫跟住漂移主峰，波形化作航迹。先听完整原声，再摘耳机、沉默两秒、相互回应。',
        fx: 'drift', props: ['station-signal', 'headphones', 'guidebook', 'ice-fu'],
        actors: { rookie: rookie('resolve', 'spectrum', 'operate', 'console'), chief: chief('soft', 'rookie'), mentor: mentor('pleased', 'spectrum'), tech: tech('serious', 'spectrum') },
        beats: {
          lock: view('detail', 'spectrum', 'track'),
          decode: view('wide', 'window', 'rack', { cg: 'decode', fx: 'warm-route' }),
          playback: view('profile', 'window', 'hold', {
            cg: 'decode', fx: 'warm-route', timing: 'until-audio-ends', suppressInterruptions: true,
            actors: { rookie: rookie('listen', 'window', 'listen', 'window'), chief: chief('soft', 'window') },
          }),
          silence: view('close', 'rookie', 'hold', { holdMs: 2000, actors: { rookie: rookie('listen', 'chief', 'remove-headphones') } }),
          confession: view('two-shot', 'chief', 'push', { actors: { chief: chief('soft', 'rookie', 'look-down', 'center-right'), rookie: rookie('listen', 'chief') } }),
          'rub-head': view('two-shot', 'rookie', 'push', { actors: { chief: chief('smile', 'rookie', 'rub-head', 'center-right'), rookie: rookie('happy', 'chief') } }),
          promise: view('two-shot', 'rookie', 'hold', { actors: { chief: chief('smile', 'rookie', 'pinky-promise', 'center-right'), rookie: rookie('happy', 'chief', 'reach', 'center-left') } }),
          exit: { move: 'fade-out' },
        },
        lines: {
          'rookie:listen': { camera: 'close', focus: 'rookie', move: 'hold', holdMs: 2000, actors: { rookie: rookie('listen', 'chief', 'remove-headphones') } },
          'chief:soft': { camera: 'two-shot', focus: 'chief', move: 'push', actors: { chief: chief('soft', 'rookie', 'look-down', 'center-right'), rookie: rookie('listen', 'chief') } },
          'chief:smile': { camera: 'two-shot', focus: 'rookie', move: 'push', actors: { chief: chief('smile', 'rookie', 'pinky-promise', 'center-right'), rookie: rookie('happy', 'chief', 'reach', 'center-left') } },
          'mentor:pleased': { camera: 'group', focus: 'receipt', move: 'pull', actors: { mentor: mentor('pleased', 'receipt', 'write') } },
        },
      })],
    ],
  },
  {
    id: 'clearance', set: 'launch-prep', shots: [
      ['final-roll-call', view('group', 'archive-crates', 'cut', {
        cg: 'final-review', description: '档案箱收齐，发射架灯逐一亮起。宣布末轮查岗，也给最后一次逛店留出位置。',
        props: ['archive-crates', 'timer', 'hate-book'],
        actors: { rookie: rookie('wet', 'chief'), tech: tech('sales', 'rookie', 'wave', 'center'), chief: chief('normal', 'timer', 'point'), mentor: mentor('tie', 'console') },
        beats: {
          shop: view('group', 'counter', 'cut', {
            set: 'shop', props: ['electrolyte', 'ice-fu', 'fault-lamp', 'foil-hat'],
            actors: { rookie: rookie('wet', 'counter'), tech: tech('sales', 'rookie', 'offer', 'counter'), chief: { visible: false }, mentor: { visible: false } },
          }),
          'wear-hat': view('close', 'rookie', 'push', { props: ['foil-hat'], actors: { rookie: rookie('resolve', 'foil-hat', 'reach') } }),
          'burn-hat': view('detail', 'foil-hat-burnt', 'cut', { props: ['foil-hat-burnt'], actors: { rookie: rookie('startled', 'foil-hat-burnt', 'flinch') } }),
        },
      })],
      ['repair', repair([['power', '切断持续回灌的维护旁路。'], ['relay', '下调过高的输入保护门限。'], ['array', '从左下角开始交叉压紧底片回读板。']], 'launch-prep', {
        props: ['timer'],
        variants: { skip: view('detail', 'fault-lamp', 'cut', { props: ['fault-lamp', 'butter-latte'], highlight: [] }) },
      })],
      ['final-captures', capture(1, {
        props: ['phone', 'timer', 'archive-crates', 'receipt'],
        actors: { rookie: rookie('happy', 'spectrum', 'operate', 'console'), tech: tech('count', 'rookie'), mentor: mentor('note', 'receipt'), chief: chief('soft', 'radio') },
        beats: {
          choice: view('two-shot', 'tech', 'hold'),
          'capture-2': capture(2),
          'capture-3': capture(3),
          'capture-4': capture(4, {
            camera: 'two-shot', focus: 'radio', move: 'rack',
            description: '最后一路全部递交，羽啾听着录音前奏轻声笑。',
            actors: { rookie: rookie('happy', 'mentor', 'offer'), mentor: mentor('pleased', 'receipt', 'write'), chief: chief('soft', 'radio', 'listen') },
          }),
        },
        variants: {
          a: { focus: 'tech', actors: { tech: tech('cheer', 'rookie', 'wave') } },
          b: { focus: 'tech', actors: { tech: tech('smug', 'rookie', 'lean') } },
        },
      })],
      ['review-result', view('group', 'receipt', 'push', {
        description: '终轮铃响，羽啾核对签收数量。',
        props: ['timer', 'hate-book', 'receipt'],
        actors: { rookie: rookie('listen', 'chief'), mentor: mentor('note', 'receipt', 'offer'), chief: chief('normal', 'receipt', 'inspect') },
        variants: {
          pass: view('detail', 'boarding-list', 'tilt-down', {
            cg: 'final-review', props: ['hate-book', 'boarding-list'],
            description: '羽啾合上仇恨之书，换上新的登舰名单，在最显眼的位置签下 9527。',
            actors: { chief: chief('satisfied', 'boarding-list', 'write'), mentor: mentor('pleased', 'rookie'), rookie: rookie('happy', 'boarding-list') },
            beats: {
              'close-book': view('detail', 'hate-book', 'cut', { actors: { chief: chief('satisfied', 'hate-book', 'close-book') } }),
              rollcall: view('group', 'chief', 'pull', { actors: { chief: chief('soft', 'rookie', 'offer') } }),
            },
            lines: { 'chief:soft': { camera: 'group', focus: 'chief', move: 'pull', actors: { chief: chief('soft', 'rookie', 'offer') } } },
          }),
          fail: view('two-shot', 'hate-book', 'cut', {
            fx: 'impact', actors: { chief: chief('angry', 'hate-book', 'close-book'), mentor: mentor('sigh'), rookie: rookie('thirst', 'chief', 'flinch') },
            beats: { impact: view('two-shot', 'rookie', 'shake', { actors: { chief: chief('angry', 'rookie', 'tap') } }) },
          }),
          'fail-partial': view('two-shot', 'rookie', 'pull', {
            description: '羽啾合上未记满的仇恨之书，叮嘱宇宙猫补水。',
            props: ['hate-book', 'water-cup'], fx: 'impact',
            actors: { chief: chief('annoyed', 'rookie', 'close-book'), mentor: mentor('sigh'), rookie: rookie('thirst', 'water-cup', 'reach') },
          }),
          'fail-total': view('close', 'chief', 'push', {
            description: '看到本子上三个叉，羽啾压低目光，轻轻合上本子。老猫拍宇宙猫的肩。',
            props: ['hate-book'], fx: 'silence',
            actors: { chief: chief('normal', 'hate-book', 'close-book'), mentor: mentor('sigh', 'rookie', 'tap', 'center-left'), rookie: rookie('thirst', 'floor', 'look-down') },
            beats: {
              silence: view('detail', 'hate-book', 'hold', { holdMs: 1000 }),
              shoulder: view('two-shot', 'rookie', 'pull'),
            },
            lines: {
              'mentor:sigh': { camera: 'two-shot', focus: 'rookie', move: 'pull' },
            },
          }),
        },
      })],
      ['pack', view('wide', 'archive-crates', 'fade-out', {
        description: '全员收整行装，发射架在背景中保持亮起。',
        props: ['archive-crates', 'bag'],
        actors: { rookie: rookie('wet', 'bag', 'pack'), mentor: mentor('tie', 'archive-crates', 'pack'), tech: tech('count', 'archive-crates', 'pack'), chief: chief('normal', 'door', 'exit') },
      })],
    ],
  },
  {
    id: 'resonance', set: 'broadcast', shots: [
      ['broadcast-arrival', view('wide', 'window', 'cut', {
        cg: 'ready', description: '终极广播室全景亮起，四人列在窗前戴好耳机；羽啾守着总闸。',
        props: ['headphones', 'master-switch', 'microphone'],
        actors: { rookie: rookie('happy', 'chief'), mentor: mentor('pleased', 'rookie'), tech: tech('repair', 'console', 'inspect'), chief: chief('soft', 'master-switch', 'reach') },
      })],
      ['repair', repair([['power', '恢复末端保护栅三路独立输出。'], ['relay', '重建收档机柜索引。'], ['array', '从右下过热端起交叉收紧旁路电源。']], 'broadcast')],
      ['broadcast-frequencies', capture(1, {
        props: ['microphone', 'phone'],
        actors: { rookie: rookie('happy', 'microphone', 'reach', 'console'), chief: chief('soft', 'rookie', 'offer'), mentor: mentor('pleased', 'console'), tech: tech('repair', 'console') },
        beats: {
          choice: view('two-shot', 'microphone', 'rack'),
          'capture-2': capture(2),
          'capture-3': capture(3, { actors: { rookie: rookie('listen', 'window', 'listen', 'console') } }),
        },
        variants: {
          a: { focus: 'rookie', actors: { chief: chief('smile', 'rookie', 'wave') } },
          b: { focus: 'chief', actors: { chief: chief('satisfied', 'rookie', 'lean') } },
        },
      })],
      ['landscape-return', capture(4, {
        description: '彩蛋曲响起，全球宇宙猫的投稿依次照亮主屏，其中出现第 02 关留下的照片。',
        props: ['photo-wall', 'receipt', 'phone'],
        actors: { rookie: rookie('happy', 'photo-wall', 'point'), chief: chief('smile', 'photo-wall'), mentor: mentor('pleased', 'photo-wall') },
        beats: {
          playback: view('over-shoulder', 'photo-wall', 'push', { timing: 'until-audio-ends' }),
          montage: view('wide', 'photo-wall', 'pan-right', { fx: 'photo-montage' }),
          recognition: view('close', 'photo-wall', 'rack', { fx: 'photo-montage' }),
          archive: view('detail', 'receipt', 'rack', { actors: { mentor: mentor('pleased', 'receipt', 'offer') } }),
        },
        variants: {
          'photo-night': { props: ['photo-wall', 'photo-night', 'receipt'], photo: 'photo-night' },
          'photo-light': { props: ['photo-wall', 'photo-light', 'receipt'], photo: 'photo-light' },
        },
      })],
      ['final-broadcast', view('group', 'window', 'push', {
        cg: 'resonance', description: '金色星光铺满窗棂。羽啾道谢，所有仪表归零，最后交给宇宙猫按总闸。',
        props: ['master-switch', 'microphone'], fx: 'gold-resonance',
        actors: { rookie: rookie('happy', 'chief'), chief: chief('soft', 'rookie'), tech: tech('cheer', 'master-switch', 'point'), mentor: mentor('tie', 'master-switch', 'point') },
        beats: {
          broadcast: view('detail', 'master-switch', 'push', { highlight: ['master-switch'], actors: { rookie: rookie('resolve', 'master-switch', 'operate', 'console') } }),
        },
      })],
    ],
  },
];

const endings = {
  dehydrated: {
    'pv-1': view('low', 'floor', 'tilt-down', {
      set: 'desiccated', fx: 'power-cut', description: '仪表急停，宇宙猫失去支撑倒地。',
      props: ['water-cup'], actors: { rookie: rookie('dry', 'floor', 'collapse', 'floor') },
    }),
    cg: view('detail', 'floor', 'push', {
      set: 'desiccated', cg: 'dehydrated', description: '空水杯挨着摊开的薄猫皮。老猫拿干布，羽啾红着眼小声抱怨。',
      props: ['water-cup', 'dry-cloth'],
      actors: { rookie: rookie('dry', 'floor', 'collapse', 'floor'), mentor: mentor('sigh', 'floor', 'look-down'), chief: chief('annoyed', 'floor', 'look-down') },
    }),
  },
  bad: {
    'pv-1': view('wide', 'room', 'pull', {
      set: 'empty-station', description: '空观测站沉入冷光；羽啾只从广播留下平静的尾音。',
      props: [], actors: { chief: radioVoice('normal') },
    }),
    'pv-2': view('low', 'hatch', 'push', {
      set: 'airlock', description: '舱门缓缓锁闭，宇宙猫跑到门口敲门。',
      props: [], actors: { chief: radioVoice('normal'), rookie: rookie('dry', 'hatch', 'knock', 'hatch') },
    }),
    'pv-3': view('wide', 'ship', 'track', {
      set: 'ship-exterior', fx: 'blue-exhaust', description: '蓝色尾焰越过大气层，听感逐步退成白噪。',
      props: ['ship'], actors: {},
    }),
    cg: view('profile', 'window', 'pull', {
      set: 'empty-station', cg: 'unknown', fx: 'blue-exhaust', description: '冷色窗前只剩宇宙猫；它看着越来越小的飞船光点。',
      props: ['ship'], actors: { rookie: rookie('dry', 'window', 'stagger', 'window'), chief: radioVoice('normal') },
      lines: { 'mentor:sigh': { actors: { mentor: mentor('sigh', 'window', undefined, 'center-left') } } },
    }),
  },
  normal: {
    'pv-1': view('wide', 'door', 'pan-right', {
      set: 'hangar', fx: 'warning-lights', description: '警报灯闪烁，羽啾领宇宙猫压低身子溜向停机坪。',
      props: ['ship'], actors: { chief: chief('smile', 'ship', 'sneak', 'center-right'), rookie: rookie('happy', 'chief', 'sneak', 'center-left') },
    }),
    'pv-2': view('low', 'ship', 'push', {
      set: 'hangar', fx: 'ignition', description: '两人登船，机棚里响起点火，羽啾招呼宇宙猫系好安全带。',
      props: ['ship'], actors: { chief: chief('satisfied', 'rookie', 'wave', 'hatch'), rookie: rookie('happy', 'chief', 'sneak', 'center-left') },
    }),
    'pv-3': view('wide', 'ship', 'track', {
      set: 'ship-exterior', fx: 'ignition', description: '飞船冲破大气层划进星海。老猫和技术猫从无线电送行。',
      props: ['ship'], actors: { mentor: radioVoice('pleased'), tech: radioVoice('cheer') },
    }),
    cg: view('two-shot', 'window', 'push', {
      set: 'ship-cabin', cg: 'fleet', description: '暖色舷窗外铺开繁星，羽啾笑着朝宇宙猫伸手。',
      props: ['electrolyte'], actors: { chief: chief('soft', 'rookie', 'reach', 'center-right'), rookie: rookie('happy', 'chief', 'reach', 'center-left'), mentor: radioVoice('pleased'), tech: radioVoice('cheer') },
    }),
  },
  true: {
    'pv-1': view('wide', 'ship', 'track', {
      set: 'ship-exterior', fx: 'ignition', description: '飞船起飞冲入无人深空。',
      props: ['ship'], actors: {},
    }),
    'pv-2': view('two-shot', 'burnt-hats', 'rack', {
      set: 'ship-galley', description: '新人和羽啾分别从锁死的背包、外套口袋取出烧皱的锡纸帽，推向中间。',
      props: ['bag', 'foil-hat-burnt', 'burnt-hats'],
      actors: { chief: chief('soft', 'burnt-hats', 'unfold', 'center-right'), rookie: rookie('happy', 'burnt-hats', 'offer', 'center-left') },
    }),
    'pv-3': view('detail', 'noodle-pot', 'push', {
      set: 'ship-galley', fx: 'stove-steam', description: '两顶烧毁的锡纸帽合成一口锅，炉火转暖，花甲粉汤底冒泡。',
      props: ['burnt-hats', 'noodle-pot', 'clam-noodles', 'bowls', 'stove'],
      actors: { rookie: rookie('happy', 'noodle-pot', 'reach', 'center-left'), chief: chief('soft', 'noodle-pot', 'stir', 'center-right') },
    }),
    cg: view('group', 'stove', 'orbit', {
      set: 'ship-galley', cg: 'departure', fx: 'stove-steam',
      description: '舷窗外星海明亮，舱内围炉分食。老猫递碗筷、技术猫欢呼，羽啾靠窗看向大家。',
      props: ['clam-noodles', 'noodle-pot', 'bowls', 'stove'],
      actors: { rookie: rookie('happy', 'noodle-pot', 'eat', 'left'), chief: chief('smile', 'rookie', 'lean', 'window'), mentor: mentor('pleased', 'rookie', 'offer', 'center-left'), tech: tech('cheer', 'stove', 'wave', 'right') },
    }),
  },
};

const sceneAliases = [
  { intro: 1, 'power-on': 3, capture: 4, banter: 5, outro: 5, 'develop-check': 5 },
  { intro: 1, repair: 1, outro: 5, 'shop-reveal': 5 },
  { intro: 1, shop: 1, repair: 1, photo: 2, outro: 4 },
  { intro: 1, review: 6, pass: 6, fail: 6, outro: 7 },
  { intro: 1, choice: 2, protect: 2, drink: 2, outro: 6 },
  { intro: 1, outro: 6 },
  { intro: 1, review: 5, pass: 5, fail: 5, outro: 6 },
  { intro: 1, outro: 4 },
  { intro: 1, decode: 4, outro: 4 },
  { intro: 1, review: 4, pass: 4, fail: 4, 'fail-final': 4, clearout: 5, outro: 5 },
  { intro: 1, photo: 4, broadcast: 5, outro: 5 },
];

const captureScenes = [
  [4], [2, 3], [2, 3], [3, 4, 5], [4, 5, 5], [3, 4, 5],
  [3, 4, 4, 4], [3, 4, 4], [3, 3, 3, 4], [3, 3, 3, 3], [3, 3, 3, 4],
];

const carrierAliases = [
  {},
  { 'sync-early-archive': 1, 'listen-to-debut-tail': 2 },
  {},
  {},
  { 'rain-love': 2, 'stability-shortwave': 3 },
  {},
  { 'thermal-check': 2, 'vent-listening': 3, 'candidate-band': 4 },
  { 'window-short-pulse': 2, 'third-alarm-pause': 3 },
  { 'standard-line-and-name': 1, 'vacuum-return': 2, 'auxiliary-resonance': 3, 'deep-space-peak': 4 },
  { 'launch-window': 1, 'last-inspection': 2, 'star-route-neighbor': 3, 'last-paper-reel': 4 },
  { 'last-standard-tone': 1, 'second-light-path': 2, 'last-window-round': 3, 'photos-came-back': 4 },
];

const variantAliases = {
  loyal: 'a', 'ask-book': 'b', 'home-marker': 'a', 'water-boiling': 'b',
  'night-sky': 'photo-night', 'station-lights': 'photo-light',
  protect: 'machine', drink: 'water', 'fail-final': 'fail-total',
};

const endingAliases = { good: 'normal', cold: 'bad', fly: 'normal', noodles: 'true', dehydration: 'dehydrated' };

const commonBeats = {
  submit: 'turn-in', transition: 'exit',
  'power-repaired': 'power', 'relay-repaired': 'relay', 'array-repaired': 'array',
  'chief-enters': 'entrance', 'development-check': 'inspection', 'develop-check': 'inspection', 'head-pat': 'praise',
  'low-reserve-meter': 'backup-power', 'give-electrolyte': 'reward', 'read-bottle-note': 'note',
  'pinky-promise': 'promise', 'grant-drive': 'reward',
  'touch-foil-hat': 'pocket', 'foil-hat-purchase': 'hat',
};

const repairComplete = [
  view('wide', 'console', 'rack', { set: 'hall', cg: 'opening', fx: 'warm-route', actors: { rookie: rookie('happy', 'screen') } }),
  undefined, undefined,
  view('detail', 'timer', 'cut', { highlight: ['timer'] }),
  view('wide', 'console', 'rack', { set: 'hall', fx: 'drips' }),
  view('medium', 'screen', 'rack'),
  view('detail', 'timer', 'cut', { set: 'hall', highlight: ['timer'] }),
  view('medium', 'screen', 'rack', { set: 'magnetic-storm' }),
  view('wide', 'window', 'rack'),
  view('detail', 'timer', 'cut', { highlight: ['timer'] }),
  view('wide', 'window', 'rack', { fx: 'warm-route' }),
];

const cueOverrides = {
  '0.5': {
    handover: view('detail', 'duty-sheet', 'tilt-down', { actors: { chief: chief('smile', 'door', 'exit', 'door'), mentor: mentor('note', 'rookie', 'offer', 'right') } }),
  },
  '1.2': { capture: view('detail', 'phone', 'rack', { highlight: ['phone'] }) },
  '2.1': { repair: 'clock', 'clock-ready': 'clock', 'starter-water': 'gift' },
  '2.3': { 'reaction-hold': 'reaction' },
  '3.3': {
    'chief-peeks-in': view('medium', 'door', 'pan-right', { actors: { chief: chief('annoyed', 'rookie', 'peek', 'door') } }),
  },
  '4.6': { 'drive-installed': view('close', 'rookie', 'rack', { actors: { rookie: rookie('happy', 'drive-30tb', 'reach') } }) },
  '7.4': { submit: view('two-shot', 'receipt', 'rack', { actors: { mentor: mentor('pleased', 'receipt', 'write') } }), 'foil-hat-theme': 'hat' },
  '8.4': {
    capture: 'decode',
    'post-playback': 'silence',
  },
  '9.4': { 'sign-boarding-list': 'rollcall', 'close-hate-book': 'silence' },
  '9.5': {
    'final-supply-window': view('group', 'counter', 'cut', {
      set: 'shop', props: ['electrolyte', 'ice-fu', 'fault-lamp', 'foil-hat'], highlight: ['shop'],
      actors: { rookie: rookie('wet', 'counter'), tech: tech('sales', 'rookie', 'offer', 'counter'), chief: { visible: false }, mentor: { visible: false } },
    }),
  },
  '10.4': { capture: 'montage', 'photo-return': 'recognition', 'photo-reprise': 'recognition' },
};

const photoFrames = {
  'photo-night': view('wide', 'window', 'hold', {
    description: '从观测窗看出去，窗棂框住夜空星群。',
    props: [], actors: { rookie: { visible: false }, mentor: { visible: false } },
  }),
  'photo-light': view('close', 'station-lights', 'hold', {
    description: '暖光台灯和机台刚点亮的边缘构成站内风景。',
    props: ['station-lights'], actors: { rookie: { visible: false }, mentor: { visible: false } },
  }),
};

const cgSubshots = {
  dehydrated: {
    1: view('medium', 'rookie', 'hold', { set: 'hall', props: ['water-cup'], actors: { rookie: rookie('dry', 'water-cup', 'stagger'), mentor: { visible: false }, chief: { visible: false } } }),
    2: { actors: { mentor: { visible: false }, chief: { visible: false } } },
    3: { focus: 'dry-cloth', actors: { mentor: mentor('sigh', 'floor', 'reach'), chief: { visible: false } } },
    4: view('close', 'chief', 'hold'),
  },
  bad: {
    1: { focus: 'radio' },
    2: { focus: 'radio' },
    3: view('two-shot', 'hatch', 'hold', { set: 'airlock', props: [], actors: { rookie: rookie('dry', 'hatch', 'knock', 'hatch') } }),
    4: view('two-shot', 'window', 'hold', { actors: { mentor: mentor('sigh', 'window', 'point') } }),
  },
  normal: {
    1: view('two-shot', 'chief', 'hold', { actors: { chief: chief('smile', 'rookie', 'lean', 'center-right'), rookie: rookie('happy', 'chief', undefined, 'center-left') } }),
    2: view('medium', 'rookie', 'hold', { actors: { rookie: rookie('happy', 'chief', 'flinch', 'center-left') } }),
    3: view('two-shot', 'chief', 'hold', { actors: { chief: chief('satisfied', 'rookie', 'point', 'center-right') } }),
    4: { actors: { chief: chief('satisfied', 'radio', 'listen', 'center-right'), rookie: rookie('happy', 'radio', 'listen', 'center-left') } },
    5: { actors: { chief: chief('satisfied', 'radio', 'listen', 'center-right'), rookie: rookie('happy', 'radio', 'listen', 'center-left') } },
  },
  true: {
    1: view('two-shot', 'bag', 'hold', { props: ['bag', 'foil-hat-burnt'], actors: { rookie: rookie('happy', 'bag', 'unfold', 'center-left'), chief: chief('normal', 'bag', 'look-down', 'center-right'), mentor: { visible: false }, tech: { visible: false } } }),
    2: view('two-shot', 'chief', 'hold', { props: ['bag', 'foil-hat-burnt'], actors: { rookie: rookie('happy', 'chief', 'point', 'center-left'), chief: chief('normal', 'rookie', 'reach', 'center-right'), mentor: { visible: false }, tech: { visible: false } } }),
    3: view('two-shot', 'burnt-hats', 'hold', { props: ['burnt-hats', 'foil-hat-burnt'], actors: { rookie: rookie('happy', 'burnt-hats', 'offer', 'center-left'), chief: chief('soft', 'burnt-hats', 'unfold', 'center-right'), mentor: { visible: false }, tech: { visible: false } } }),
    4: view('group', 'stove', 'hold', { actors: { rookie: rookie('happy', 'noodle-pot', 'reach'), chief: chief('soft', 'noodle-pot', 'stir', 'center-right') } }),
  },
};

function layerShot(result, layer) {
  if (!layer) return result;
  const { actors, beats: _beats, lines: _lines, variants: _variants, ...fields } = layer;
  const cast = { ...result.actors };
  for (const [role, settings] of Object.entries(actors ?? {})) cast[role] = { ...cast[role], ...settings };
  return { ...result, ...fields, actors: cast };
}

function finalize(result, key, actor, pose) {
  const actors = Object.fromEntries(Object.entries(result.actors).map(([role, settings]) => [
    role, role === actor && pose ? { ...settings, pose } : { ...settings },
  ]));
  return {
    ...result, key, props: [...result.props], actors,
    ...(result.highlight && { highlight: [...result.highlight] }),
  };
}

function endingShot(ending, direction, actor, pose) {
  if (!Object.hasOwn(endings, ending)) return null;
  const sequence = endings[ending];
  const requestedBeat = direction.beat === 'ending-cg' ? 'cg' : direction.beat;
  const beat = Object.hasOwn(sequence, requestedBeat) ? requestedBeat : 'cg';
  const shot = sequence[beat];
  const subshot = direction.subshot ?? (Number(direction.cue) || undefined);
  const frame = beat === 'cg' ? cgSubshots[ending]?.[subshot] : undefined;
  const line = frame ? undefined : shot.lines?.[`${actor}:${pose}`];
  const result = layerShot(layerShot(layerShot({ props: [], actors: {} }, shot), line), frame);
  return finalize(result, ['ending', ending, beat, frame && subshot, line && actor].filter(Boolean).join('.'), actor, pose);
}

/** Resolve a numbered script shot. carrier is the optional 1-based capture index. */
export function getStoryShot(direction, actor, pose) {
  if (!direction) return null;
  const requestedEnding = direction.ending ?? (
    ['ending', 1, '1', undefined].includes(direction.scene) ? direction.variant : undefined
  );
  const ending = Object.hasOwn(endingAliases, requestedEnding) ? endingAliases[requestedEnding] : requestedEnding;
  if (direction.ending || Object.hasOwn(endings, ending)) return endingShot(ending, direction, actor, pose);

  const chapter = /^\d{1,2}$/.test(String(direction.chapter))
    ? Number(direction.chapter)
    : chapters.findIndex(entry => entry.id === direction.chapter);
  const script = chapters[chapter];
  if (!script) return null;
  const sceneId = String(direction.scene ?? '');
  const cue = String(direction.cue ?? '');
  const beat = String(direction.beat ?? '');
  const explicitCarrier = /^(?:capture[:-])(\d+)$/.exec(beat)?.[1] ?? /^(?:capture[:-])(\d+)$/.exec(sceneId)?.[1];
  const carrier = Number(direction.carrier ?? explicitCarrier ?? carrierAliases[chapter][cue] ?? carrierAliases[chapter][beat]);
  const scene = /^\d{1,2}$/.test(sceneId) ? Number(sceneId)
    : (Object.hasOwn(sceneAliases[chapter], sceneId) ? sceneAliases[chapter][sceneId] : undefined)
      ?? (script.shots.findIndex(([id]) => id === sceneId) + 1 || captureScenes[chapter][carrier - 1]);
  const entry = script.shots[scene - 1];
  if (!entry) return null;
  const [id, shot] = entry;
  const shotId = `${chapter}.${scene}`;
  const requestedVariant = direction.variant ?? sceneId;
  const variantId = shotId === '9.4' && requestedVariant === 'fail' ? 'fail-partial'
    : (Object.hasOwn(variantAliases, requestedVariant) ? variantAliases[requestedVariant] : requestedVariant);
  const variant = shot.variants?.[variantId];
  const carrierBeat = Number.isInteger(carrier) ? shot.beats?.[`capture-${carrier}`] : undefined;
  const lineKey = `${actor}:${pose}`;
  const line = shot.lines?.[lineKey];
  const variantLine = variant?.lines?.[lineKey];
  const overrides = cueOverrides[shotId];
  const cueId = cue || beat || (sceneId === 'power-on' ? sceneId : '');
  const mapped = overrides?.[cueId] ?? (Object.hasOwn(commonBeats, cueId) ? commonBeats[cueId] : cueId);
  const photoFrame = shotId === '2.2' && ['photo-frame', 'photo-selected'].includes(cueId) ? photoFrames[variantId] : undefined;
  const namedBeat = photoFrame ?? (typeof mapped === 'string' ? variant?.beats?.[mapped] ?? shot.beats?.[mapped] : mapped);
  const repaired = id === 'repair' && ['power-on', 'review-clock', 'repair-complete'].includes(cueId)
    ? { ...repairComplete[chapter], highlight: repairComplete[chapter]?.highlight ?? [] } : undefined;
  // The playback page has priority over the dialogue pose. Photo selection
  // and the chosen evaluation result remain in effect across the whole scene.
  const playback = cueId === 'playback' && !namedBeat ? view('medium', 'rookie', 'hold', { timing: 'until-audio-ends' }) : undefined;
  const result = [shot, carrierBeat, cueId === 'capture' && namedBeat, line, variant, variantLine,
    (cueId !== 'capture' && namedBeat) || repaired || playback].reduce(layerShot, {
    set: script.set, props: [], actors: {},
  });
  return finalize(result, [`ch${String(chapter).padStart(2, '0')}`, id, carrierBeat && carrier, variant && variantId,
    (namedBeat || repaired || playback) ? cueId : (variantLine || line) && lineKey].filter(Boolean).join('.'), actor, pose);
}

export const storyShotCoverage = {
  chapters: chapters.map(({ id, shots }) => ({ id, scenes: shots.map(([scene]) => scene) })),
  endings: Object.fromEntries(Object.entries(endings).map(([id, sequence]) => [id, Object.keys(sequence)])),
};
