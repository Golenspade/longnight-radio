import { line } from "./script-tools.mjs";

export default {
  stage: 8, id: "strange", name: "想做对得起大家的节目",
  zone: "深空观测窗", frequency: 1667.359, targetMinutes: 5, pay: 139,
  driftingPeak: 4,
  art: ["contact", "decode"],
  repairScene: { scene: 2, highlight: ["power", "relay", "array"] },
  repairs: [
    { bay: "power", name: "联合测线", kind: "wire", prompt: "保持本站与外站线路独立。", steps: ["本站 → A", "外站 → B"] },
    { bay: "relay", name: "授时参考", kind: "choice", prompt: "本站记录早于外站 2 ms。", steps: ["增加授时延迟", "减少授时延迟", "重置外站时钟"] },
    { bay: "array", name: "末级放大器", kind: "choice", prompt: "输出比安全范围高 6 dB 导致削平。", steps: ["降低末级增益", "提高末级增益", "增大滤波带宽"] },
  ],
  carriers: [
    { title: "恢复后的标准线", position: 0.18, frequency: 1667.359, text: "外站送回的标准线终于和原始信号分开了。你在两份记录之间夹了一张空白纸，方便明天对读。", audioId: "chu2u-debut" },
    { title: "真空返场脉冲", position: 0.44, frequency: 1667.416, text: "停顿两端做了两次独立采样。现在不需要每个人都信你，只需要他们能在自己的记录里听到同一件事。", audioId: "official-kami" },
    { title: "回响辅助频率", position: 0.67, frequency: 1667.467, text: "在更好的频率显微镜下面，回响从单一的尖峰分成两个不完全对称的波。", audioId: "station-echo" },
    { title: "深空主信号原件", titleChoice: "peak-name", position: 0.87, text: "跟随漂移窄峰锁下的主信号原件。收录羽啾十月二十一日的真心话。", audioId: "chu2u-2026-10-21-make-a-good-show", drift: true, bandwidth: 0.62, legacyKeys: ["strange.original"] },
  ],
  beats: [
    {
      id: "deep-space-intro", trigger: "arrival", scene: 1, shot: 1,
      image: "contact", background: "hall-deep-space", bgm: "deep-space-piano", cast: { rookie: "listen", mentor: "note", chief: "soft" },
      directions: [
        "【画面】：切入 CG contact（深空观测窗外星海清澈，频谱仪右侧亮起一道极细却明亮的漂移尖峰）。",
        "【初始 BGM】：BGM_深空宁静_微带钢琴旋律。",
        "【立绘】：左侧 一般路过宇宙猫｜listen，中间 惊人的老猫｜note，右侧 羽啾｜soft。",
      ],
      lines: [
        line("tech", "repair", "磁暴彻底退干净了！快看频谱最右边——咱们找了这么多天的深空主信号，终于露头了！"),
        line("mentor", "note", "不过这道主峰一直在左右漂，得先把三台机子全部校准，录齐前面三路辅助信号，才能稳稳把主峰锁下来。"),
        line("chief", "soft", "9527，别太有压力。如果你状态不好、或者觉得太晃，先把状态补满再拧，我就在你旁边看着。"),
        line("rookie", "happy", "放心吧站长，我都走到第八关了，这次肯定帮你把它稳稳抓回来！"),
      ],
    },
    {
      id: "auxiliary-lines-ready", trigger: "work-ready", scene: 2, shot: 2,
      sfx: "calibration-chord", beat: "power-on",
      directions: [
        "【音效】：SFX_校准完成清脆和弦。",
      ],
      lines: [],
    },
    {
      id: "standard-line-and-name", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1,
      directions: [
        "【交互触发：短对话选项】：",
      ],
      lines: [
        line("mentor", "pleased", "外站标准线对上了，跟咱们第一天收到的首播信号正好连成一条线。"),
      ],
      choice: {
        id: "peak-name", optional: true, prompt: "这道新主峰还没正式命名，你打算在档案封面上给它写个啥名字？",
        speaker: "mentor", pose: "note",
        options: [
          {
            id: "home-marker", archiveTitle: "回家的路标", text: "就写‘回家的路标’吧。",
            lines: [
              line("chief", "soft", "（轻轻一笑）这个名字真好听，就这么写。", { variant: "a" }),
            ],
          },
          {
            id: "water-boiling", archiveTitle: "天外的烧开水声", text: "叫它‘天外的烧开水声’怎么样？",
            lines: [
              line("tech", "smug", "名字不收费，不过真录出开水声记得先去泡碗面。", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "vacuum-return", trigger: "capture:2", scene: 3, shot: 3,
      beat: "capture", carrier: 2,
      lines: [],
    },
    {
      id: "auxiliary-resonance", trigger: "capture:3", scene: 3, shot: 3,
      beat: "capture", carrier: 3,
      lines: [
        line("tech", "serious", "三条辅线全齐了！主峰正在右侧漂移，深呼吸，跟着它慢慢推旋钮！"),
      ],
    },
    {
      id: "deep-space-peak", trigger: "capture:4", scene: 4, shot: 4,
      beat: "capture", carrier: 4, audioId: "chu2u-2026-10-21-make-a-good-show", waitForAudio: true,
      pauseAfterAudio: 2, image: "decode", bgm: "fade-to-low", beatEffect: "deep-peak",
      directions: [
        "【指令】：玩家跟随漂移窄峰保持锁定至进度条满格 → 【画面】：切入 CG decode（主控台绽开温暖星光，波形化作清晰航迹）。",
        "【演出】：全场 BGM 淡出至极轻，完整播放 10 月 21 日原声片段《想做对得起大家的节目》（不插任何干扰弹窗，把完整空间留给羽啾的声音）。",
      ],
      lines: [
        line("rookie", "listen", "（摘下耳机，安静了两秒）……站长，刚才录下来的，原来是你自己藏在最里面的真心话啊。"),
        line("chief", "soft", "……哎呀，本来不想让你听见这么煽情的部分的。平时老摆出一副站长架子催你交片、拿小本本吓唬你，其实我心里一直特别怕……"),
        line("chief", "soft", "怕我不够好、怕节目做砸了对不起大家、也怕哪天醒过来，波波局里又只剩我一个人了。"),
        line("rookie", "happy", "怎么会只剩你一个呢！我、老猫、技术猫，还有那么多宇宙猫，不都在这儿陪你守着机台嘛！"),
        line("chief", "smile", "（眼眶微红，伸手揉了揉你的圆脑袋）……嗯！谢谢你一直没变成猫皮、一直陪我扛到这里。明晚就是最后一轮点名了——等启航那天，我们谁都不许掉队，拉钩！", { beat: "pinky-promise" }),
        line("mentor", "pleased", "主信号原件已封存。9527，去歇口气吧，明晚就是启航前夜了。"),
      ],
    },
    {
      id: "deep-peak-transition", trigger: "close", scene: 4, shot: 4,
      beat: "transition",
      directions: [
        "【过场指令】：淡出黑屏，切换至 第 09 关｜最后一次点名，一只都不落。",
      ],
      lines: [],
    },
  ],
};
