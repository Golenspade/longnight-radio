import { line } from "./script-tools.mjs";

export default {
  stage: 7, id: "whispers", name: "别听杂音，听我的声音",
  zone: "磁暴警报层", frequency: 213.8, targetMinutes: 4.5, pay: 136,
  storm: true,
  entryEffects: { san: -10, stability: -12 },
  signBeforeRecording: { "3": 2 },
  art: ["magnetic-storm", "hallucination"],
  repairScene: { scene: 2, highlight: ["power", "relay", "array"] },
  repairs: [
    { bay: "power", name: "磁暴滤波件", kind: "wire", prompt: "连通屏蔽与回传口，避开高压测试端。", steps: ["屏蔽 → SH", "回传 → RX"] },
    { bay: "relay", name: "低频继电器", kind: "choice", prompt: "线圈有电，但闭合时触点阻值超标。", steps: ["清洁并复测触点", "提高线圈电压", "连续合闸"] },
    { bay: "array", name: "低频馈线", kind: "choice", prompt: "实测带宽 52 kHz，超出手册上限 30 kHz。", steps: ["降低馈线带宽", "提高馈线带宽", "保持馈线带宽"] },
  ],
  carriers: [
    { title: "错误方向的站长", position: 0.14, frequency: 213.8, text: "广播念出你从未填过的住址。原始记录里留了四个安静的气口，那声音每次都在第三处才进来。", audioId: "official-internet", san: 13, aliases: ["磁暴幻听"] },
    { title: "窗框测距短音", position: 0.35, frequency: 213.846, text: "四只窗框应变计在同一秒回落。就像暴雨里有人把玻璃往远处掰了一下，还记得松手。", audioId: "official-lover" },
    { title: "第三条警报空拍", position: 0.62, frequency: 213.906, text: "巡检声音在第三次警报停了半拍。你不需要说它是什么，只要记清从几点几分起。", audioId: "chu2u-2026-09-16-smoky-voice", san: 8 },
  ],
  beats: [
    {
      id: "magnetic-storm-intro", trigger: "arrival", scene: 1, shot: 1,
      image: "magnetic-storm", background: "hall-storm", sfx: ["storm", "static"], cast: { rookie: "woozy", mentor: "shock", chief: "annoyed" },
      directions: [
        "【画面】：切入 CG magnetic-storm（窗外电闪雷鸣，主厅泛起红光，示波器指针剧烈抖动）。",
        "【音效】：SFX_强磁暴低鸣 + 间歇电流滋滋声（static）。",
        "【立绘】：左侧 一般路过宇宙猫｜woozy，中间 惊人的老猫｜shock，右侧 羽啾｜annoyed。",
      ],
      lines: [
        line("rookie", "woozy", "前辈……我怎么看见墙上挂着一张写了我名字的干猫皮啊？窗台上刚才明明没有水杯，红灯一闪它又冒出来了……"),
        line("mentor", "shock", "9527，站稳别动！那是备用防尘布！强磁暴把接收机压死在低频，你的 San 值正在往下掉！"),
        line("tech", "serious", "（从侧仓探头）先别管窗台了！把滤波件、继电器和低频馈线三样修好，不然咱们连正常频段都切不回去！"),
        line("chief", "annoyed", "通道我已经锁好了，今晚谁都不许一个人乱跑！耳机里要是冒出冒充我催表、说你干不好的怪声——千万别信，那全是磁暴杂音！"),
        line("chief", "soft", "真正的我就在你旁边。真晕了就赶紧吃块冰福，或者喊我一声，听见没？"),
      ],
    },
    {
      id: "low-band-ready", trigger: "work-ready", scene: 2, shot: 2,
      sfx: "three-bays-ready", beat: "power-on",
      directions: [
        "【音效】：SFX_三机解锁齐鸣，低频互锁解除。",
      ],
      lines: [],
    },
    {
      id: "magnetic-hallucination", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1, audioId: "official-internet", waitForAudio: true, image: "hallucination", beatEffect: "hallucination",
      directions: [
        "【画面】：切入 CG hallucination（红光晃动，耳边飘过重叠的低语）。",
        "【交互触发：短对话选项】：",
      ],
      lines: [
        line("rookie", "woozy", "嘶……刚才耳机里有个很像站长的声音，一直在说‘这么慢根本带不走你’、‘干脆别录了’……前辈，你头上怎么像顶着一滴往天上飞的水啊？"),
        line("mentor", "sigh", "那是球壳反光。听我敲桌子两下（笃、笃）——认住这张台面，别被幻觉牵着走。", { sfx: "knock-twice", beat: "grounding" }),
        line("chief", "angry", "气死我了，这破磁暴还敢冒充本公主吓唬我家猫！9527，别听那些乱七八糟的杂音，听我本人说话！"),
      ],
      choice: {
        id: "hallucination", optional: true, prompt: "头还晕吗？我敲桌两下，你分得清我是真前辈还是大水滴了吗？",
        speaker: "mentor", pose: "note",
        options: [
          {
            id: "a", text: "分得清！有你和站长在旁边，这波我稳得住！",
            lines: [
              line("chief", "soft", "这就对了嘛！咱们一只猫都别被它吓跑。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "前辈，你头上那滴反光的水能拿来解渴报销吗？",
            lines: [
              line("mentor", "sigh", "想喝水去翻你自己的四格背包，我这球头不提供免费续杯。", { variant: "b" }),
              line("chief", "smile", "哈哈哈还有心情贫嘴，看来 San 值还够用！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "window-short-pulse", trigger: "capture:2", scene: 4, shot: 4,
      beat: "capture", carrier: 2,
      lines: [],
    },
    {
      id: "window-pulse-signed", trigger: "submit:2", scene: 4, shot: 4,
      beat: "submit",
      lines: [
        line("mentor", "pleased", "外头风暴开始退了，第二路已签收，稳住最后一路。"),
      ],
    },
    {
      id: "third-alarm-pause", trigger: "capture:3", scene: 4, shot: 4,
      beat: "capture", carrier: 3, beatEffect: "capture-3",
      lines: [
        line("rookie", "wet", "呼……终于录完了！红灯退下去以后，窗台那个假水杯也跟着消失了。"),
      ],
    },
    {
      id: "foil-hat-purchase", trigger: "purchase:foil-hat", scene: 4, shot: 4,
      beat: "hat", highlight: "bag", prop: "foil-hat",
      lines: [],
    },
    {
      id: "foil-hat-theme", trigger: "close", scene: 4, shot: 4,
      background: "hall-storm-cleared", beat: "foil-hat-theme",
      directions: [
        "【关末点题：锡纸帽的秘密】（触发：点击「收起本关频段」后）",
        "【画面】：磁暴散去，窗外透出一丝深蓝色的微光。",
        "【过场指令】：淡出黑屏，切换至 第 08 关｜想做对得起大家的节目。",
      ],
      lines: [
        line("tech", "sales", "9527，刚才扛磁暴挺凶险的吧？柜台里那顶锡纸帽现在真可以考虑一下——戴上能帮你无视下一关的稳定度损耗；不过嘛，它用第二次会烧毁，直接锁死你一格槽位。", { beat: "hat" }),
        line("rookie", "listen", "烧毁了还占着格子……那干嘛要把它烧掉啊？"),
        line("chief", "soft", "（轻轻摩挲了一下自己的口袋，嘴角翘起一点神秘的弧度）谁知道呢……有些猫戴着壳子是为了躲杂音，可真到想跟重要的人听同一首歌的时候，说不定反而愿意把壳子烧了，空着手也要陪对方走到最后吧。", { beat: "pocket" }),
        line("mentor", "pleased", "天快亮了。风暴一退，那道真正的深空主信号马上就要露头了——准备迎接下一班吧。"),
      ],
    },
  ],
};
