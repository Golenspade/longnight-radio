import { line } from "./script-tools.mjs";

export default {
  stage: 0, id: "tutorial", name: "初见",
  zone: "地球观测所", frequency: 137.5, targetMinutes: 3.75, pay: 54,
  submitRequired: true,
  art: ["opening"],
  repairScene: { scene: 3, highlight: ["power", "relay", "array"] },
  repairs: [
    { bay: "power", name: "供电电流机", kind: "wire", prompt: "接通电源并合闸。", steps: ["电源 → PWR", "回线 → GND"], completionAction: "合闸", sfx: "clink" },
    { bay: "relay", name: "信号中继机", kind: "screw", prompt: "拧紧对角螺丝，让频谱仪停止乱抖。", steps: ["左上", "右下"] },
    { bay: "array", name: "天线接收阵", kind: "choice", prompt: "校准天线，让示波器亮起绿色波形。", steps: ["对准信号方向", "偏离信号方向", "保持原方向"] },
  ],
  carriers: [
    { title: "首播信号接通", position: 0.44, frequency: 137.5, text: "很高兴接收到大家的电波……", audioId: "chu2u-debut", duration: 22.37, legacyKeys: ["first-watch.1"] },
  ],
  beats: [
    {
      id: "dragged-to-work", trigger: "arrival", scene: 1, shot: 1,
      background: "hall-dim", bgm: "observatory-current", sfx: ["door", "static"], beat: "entrance", cast: { rookie: "wet", mentor: "normal" },
      directions: [
        "【画面】：黑屏渐入 → 切至 BG_波波局主厅_微暗（桌角亮着一盏小台灯，三台机器黑着屏）。",
        "【音效】：SFX_推门声 + 轻微电流滋滋声。",
        "【立绘】：左侧进场 一般路过宇宙猫｜wet；右侧站着穿西装顶着球头的 惊人的老猫｜normal。",
      ],
      lines: [
        line("rookie", "wet", "这给我干哪来了，这还是地球吗？"),
        line("mentor", "normal", "别东张西望了，过来签个到。从今天起你就在宇宙波波局上班了。"),
        line("rookie", "wet", "不是……我就是一只路过的猫啊，怎么莫名其妙就入职了？"),
        line("mentor", "tie", "站长说缺人手。活儿不复杂——跟着站长抓宇宙电波，等攒够了，咱们一起去外星。"),
        line("mentor", "note", "胸牌拿好，你是宇宙猫 9527 号。叫我老猫或者前辈都行。"),
        line("mentor", "normal", "先别发懵，我只教一遍，听清楚了。"),
      ],
    },
    {
      id: "read-status-bars", trigger: "arrival", scene: 2, shot: 2,
      beat: "tutorial-stats",
      directions: [
        "【指令】：镜头微推，依次高亮左下角 UI【水分】、【San 值】、【稳定度】。",
      ],
      lines: [
        line("mentor", "sigh", "左下角第一条是水分。咱们猫水一干就得变猫皮，掉光了直接当场下线。", { highlight: "water", beat: "water" }),
        line("mentor", "note", "第二条是San 值。深空里经常飘过来一些不该听的鬼东西，别被拖走了。", { highlight: "san", beat: "san" }),
        line("mentor", "tie", "真听见了就稳住，要看就看完。实在头晕，回头找技术猫买瓶饮料压一压。", { highlight: "san", beat: "san" }),
        line("mentor", "normal", "第三条是稳定度，管的是你抓信号累不累。", { highlight: "stability", beat: "stability" }),
        line("mentor", "note", "85以上不会产生任何抖动，但是50以下....，你就得追着波峰跑了", { highlight: "stability", beat: "stability" }),
        line("rookie", "listen", "我明白了", { highlight: "stability", beat: "stability" }),
      ],
    },
    {
      id: "repair-training", trigger: "arrival", scene: 3, shot: 3,
      beat: "repair", highlight: ["power", "relay", "array"],
      directions: [
        "【指令】：解除 UI 高亮，场景依次高亮左侧、中间、右侧三台机器（供电电流机 Power / 信号中继机 Relay / 天线接收阵 Array）。",
      ],
      lines: [
        line("mentor", "tie", "你看场上这三台机子：左边供电电流机管通电，中间信号中继机管稳频，右边天线接收阵管收波。", { highlight: ["power", "relay", "array"] }),
        line("mentor", "normal", "现在全趴窝了，按提示挨个上手修一遍。", { highlight: "power" }),
      ],
    },
    {
      id: "power-closed", trigger: "repair:1", scene: 3, shot: 3,
      sfx: "clink", highlight: "relay", beat: "power-repaired",
      directions: [
        "【交互触发 1：维修供电电流机（Power）】：弹出接线小交互，玩家接通电源并合闸 → 【音效】：SFX_合闸清脆声（clink）。",
      ],
      lines: [],
    },
    {
      id: "relay-stable", trigger: "repair:2", scene: 3, shot: 3,
      highlight: "array", beat: "relay-repaired",
      directions: [
        "【交互触发 2：维修信号中继机（Relay）】：弹出拧螺丝/稳频小交互，玩家修完 → 频谱仪停止乱抖。",
      ],
      lines: [],
    },
    {
      id: "array-calibrated", trigger: "repair:3", scene: 3, shot: 3,
      beat: "array-repaired",
      directions: [
        "【交互触发 3：维修天线接收阵（Array）】：弹出校准天线交互，玩家对准方向 → 示波器亮起绿色波形。",
      ],
      lines: [],
    },
    {
      id: "power-on", trigger: "work-ready", scene: 3, shot: 3,
      image: "opening", background: "hall-lit", beat: "power-on",
      directions: [
        "【CG 触发】：播放 CG_01_opening（接收机暖黄色背光全亮），主厅背景切换为 BG_波波局主厅_亮灯。",
      ],
      lines: [
        line("rookie", "happy", "哇哦！亮了！我还以为这破屋子连灯都要跟我一起摆烂呢。"),
      ],
    },
    {
      id: "hold-tutorial", trigger: "work-ready", scene: 4, shot: 4,
      highlight: "capture", beat: "tutorial-capture",
      directions: [
        "【指令】：打开调频面板，高亮【首播窄峰】。",
      ],
      lines: [
        line("mentor", "pleased", "手挺稳。来，试试抓第一段电波——把指针拧到峰顶，按住 QTE 读条别松手。", { highlight: "capture" }),
      ],
    },
    {
      id: "first-recording", trigger: "capture:1", scene: 4, shot: 4,
      beat: "capture", carrier: 1, audioId: "chu2u-debut", waitForAudio: true, sfx: "capture", highlight: "phone",
      directions: [
        "【交互触发：捕获 QTE】：玩家调频并按住 QTE 读条满格 → 【音效】：SFX_捕获成功叮一声。",
        "【原声播放】：播放 01｜首播信号接通（羽啾首播原声：“很高兴接收到大家的电波……”）。",
      ],
      lines: [
        line("rookie", "listen", "哎哟，这声音还挺好听！刚录好的音频存哪儿了？"),
        line("mentor", "note", "全在你手机里。点开手机就能随时回听，听完直接交给我签收。", { highlight: "phone", beat: "phone" }),
      ],
    },
    {
      id: "first-handoff", trigger: "submit:1", scene: 4, shot: 4,
      beat: "turn-in", sfx: "signature",
      lines: [
        line("mentor", "pleased", "签收完毕，工钱算上了。记住，每关能抓的次数有限，但都有最低指标。"),
        line("mentor", "tie", "过完下一班，隔壁蓝色技术猫会给你看他的货，相信宇宙科技吧"),
      ],
    },
    {
      id: "hate-book-and-meeting", trigger: "submit:1", scene: 5, shot: 5,
      beat: "first-meeting",
      directions: [
        "【音效】：SFX_猛推门声（砰！），轻快急促的脚步声踩进来。",
        "【立绘】：羽啾｜normal 从门侧切入画面。",
        "【CG 触发】：播放 CG_02_发育检查（羽啾凑近打量圆滚滚、水润润的新人宇宙猫，伸手戳了戳圆球脑袋）。",
      ],
      lines: [
        line("mentor", "sigh", "哦对了，还有件事最重要——站长每隔一阵子会来查岗。"),
        line("mentor", "sigh", "要是交上来的音频不够数，她就会把你名字写进「仇恨之书」。"),
        line("mentor", "shock", "记满三轮……站长就会彻底对你死心，自己开飞船去深空，把你留在这儿吹冷风。"),
        line("chief", "normal", "呦呦呦，这就是新拉来上班的宇宙猫吧？", { sfx: "door-slam", beat: "entrance", cast: { chief: "normal" } }),
        line("chief", "smile", "来来来别乱动，本站长先检查检查你发育正不正常！"),
        line("chief", "satisfied", "嗯……水分挺足，捏起来也挺Q弹，发育非常正常嘛！", { cg: "develop-check", beat: "inspection", image: "development-check" }),
        line("chief", "annoyed", "ok 啊，那你可别被我逮到了。查岗要是交不够数，我小本本可不跟你客气哦！"),
      ],
      choice: {
        id: "first-meeting", optional: false, prompt: null,
        options: [
          {
            id: "loyal", text: "忠！诚！",
            lines: [
              line("chief", "smile", "态度不错！好好干（顺手摆摆手准备开溜）", { variant: "a" }),
            ],
          },
          {
            id: "ask-book", text: "站长，你这仇恨之书上现在记了几只猫了？",
            lines: [
              line("chief", "annoyed", "哎哟我去，第一天上班就打听站长机密？想当下一行是吧！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "hate-book-and-meeting-followup", trigger: "submit:1", scene: 5, shot: 5,
      beat: "handover",
      lines: [
        line("mentor", "sigh", "新人，建议先多喝两口电解质水，以后有的是机会逗她。"),
      ],
    },
    {
      id: "tutorial-transition", trigger: "close", scene: 5, shot: 5,
      beat: "exit",
      directions: [
        "【过场指令】：羽啾 退场，惊人的老猫 递出正式值班表 → 淡出黑屏，切换至 第 01 关｜入职第一天：别变成一张皮（通关后蓝色技术猫正式登场介绍商店道具）。",
      ],
      lines: [],
    },
  ],
};
