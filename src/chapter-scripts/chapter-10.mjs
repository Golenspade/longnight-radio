import { line } from "./script-tools.mjs";

export default {
  stage: 10, id: "resonance", name: "致宇宙猫的回信",
  zone: "终极广播室", frequency: 2380.031, targetMinutes: 5, pay: 154,
  broadcast: true,
  art: ["ready", "resonance"],
  repairScene: { scene: 2, highlight: ["power", "relay", "array"] },
  repairs: [
    { bay: "power", name: "末端保护栅", kind: "wire", prompt: "恢复三路独立输出。", steps: ["信号 → SIG", "屏蔽 → SH", "校时 → CLK"] },
    { bay: "relay", name: "收档机柜", kind: "choice", prompt: "数据块校验通过，但读回索引报错。", steps: ["重建档案索引", "清空数据块", "提高机柜供电"] },
    { bay: "array", name: "旁路电源", kind: "screw", prompt: "过热端在右下角，依次压紧两组对角。", steps: ["右下", "左上", "左下", "右上"] },
  ],
  carriers: [
    { title: "启门前的标准音", position: 0.13, frequency: 2380.031, text: "按这次要求，台里先把空拍完整发了一次。各站都没有回话，它们为接收预留了同样长的时间。", audioId: "station-standard" },
    { title: "光路上的第二根线", position: 0.36, frequency: 2380.082, text: "原本干净的空白里出现一颗细尖。它明显比主峰弱，跟上以后，就能看见它们并排。", audioId: "station-optical" },
    { title: "窗前最后一轮", position: 0.63, frequency: 2380.141, text: "望远镜仍然固定在同一处。机箱里每一条可靠的连线已经重新签过字。没有人准备提前离开。", audioId: "station-window" },
    { title: "给后来者的回信", position: 0.88, frequency: 2380.196, text: "羽啾九月二日确认，《界隈の動物園》是首播谜题的彩蛋，PV 背景来自宇宙猫投稿的风景照。", audioId: "chu2u-debut-bonus-pv", archivesFrom: "resonance.4" },
  ],
  beats: [
    {
      id: "last-shift-together", trigger: "arrival", scene: 1, shot: 1,
      image: "ready", background: "broadcast-room", cast: { rookie: "happy", mentor: "pleased", tech: "repair", chief: "soft" },
      directions: [
        "【画面】：切入 CG ready（终极广播室全景亮灯，四人站在一起，窗外星河清晰可见）。",
        "【立绘】：左侧 一般路过宇宙猫｜happy，中间 惊人的老猫｜pleased & 蓝色技术猫｜repair，右侧 羽啾｜soft。",
      ],
      lines: [
        line("chief", "soft", "全员戴好耳机。总闸归我，最后一轮调频交给你了，9527。"),
        line("mentor", "pleased", "你第一天上班拧得发涩的那颗螺丝，我刚才替你又紧了一遍，现在顺手得很。"),
        line("tech", "cheer", "所有线路都接在最佳状态！别忘了把最后四路信号录齐，咱们就正式按下总闸！"),
        line("rookie", "happy", "收到！把最后一班站稳，然后一起出发！"),
      ],
    },
    {
      id: "broadcast-lights-ready", trigger: "work-ready", scene: 2, shot: 2,
      sfx: "broadcast-lights", beat: "power-on",
      directions: [
        "【音效】：SFX_主控室全灯点亮。",
      ],
      lines: [],
    },
    {
      id: "last-standard-tone", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1,
      directions: [
        "【交互触发：短对话选项】：",
      ],
      lines: [],
      choice: {
        id: "first-broadcast-words", optional: true, prompt: "话筒递给你啦。终极广播发出去之前，你想先跟全宇宙说一句什么？",
        speaker: "chief", pose: "soft",
        options: [
          {
            id: "a", text: "这里是宇宙波波局 9527 号，准备好交班出发了！",
            lines: [
              line("chief", "smile", "收到！远方的大家肯定都听见啦！", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "那个……播完这把是不是终于能下班吃夜宵了？",
            lines: [
              line("chief", "satisfied", "哈哈哈可以！播完咱们就去宇宙里吃顿大的！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "second-light-path", trigger: "capture:2", scene: 3, shot: 3,
      beat: "capture", carrier: 2,
      lines: [],
    },
    {
      id: "last-window-round", trigger: "capture:3", scene: 3, shot: 3,
      beat: "capture", carrier: 3,
      lines: [],
    },
    {
      id: "photos-came-back", trigger: "capture:4", scene: 4, shot: 4,
      beat: "capture", carrier: 4, audioId: "chu2u-debut-bonus-pv", waitForAudio: true, beatEffect: "photo-reprise", variantFrom: "photo", photoVariants: { "night-sky": "窗外夜空", "station-lights": "站里刚亮的灯" },
      directions: [
        "【指令】：锁定第 4 路温暖明亮的窄峰并完成 QTE 读条。",
        "【原声播放】：播放 9 月 2 日官方彩蛋曲《界隈の動物園》前奏与副歌片段。",
        "【演出（呼应第 02 关风景照选择）】：主屏幕亮起一张张来自世界各地宇宙猫寄来的风景照，其中闪过你在第 02 关亲手拍下的那一张（窗外夜空 / 站里刚亮的灯）！",
      ],
      lines: [
        line("rookie", "happy", "站长你快看屏幕！！第 2 关咱们贴的那张风景照，还有大家寄来的照片，全都回来啦！", { beat: "photo-reprise", variantFrom: "photo" }),
        line("chief", "smile", "嗯！九月二号那首《界隈の動物園》，PV 背景一张张全都是宇宙猫拍的。你看，宇宙从来不是我们在对着空气喊话——大家都在回应我们呢。"),
        line("mentor", "pleased", "把这张回信也夹进档案袋最上面吧。以后有新路过的猫翻开，就知道这里曾经热闹过。"),
      ],
    },
    {
      id: "broadcast-briefing", trigger: "close", scene: 5, shot: 5,
      image: "resonance", beat: "broadcast-ready", highlight: "broadcast",
      directions: [
        "【画面】：切入 CG resonance（主控室金色星光铺满窗棂）。",
        "【触发】：四路录齐后点击「准备终极广播」。",
      ],
      lines: [
        line("chief", "soft", "外面天快亮了。9527，从第一天莫名其妙被拉来上班，到今天站在这里……谢谢你一直陪着我。"),
        line("tech", "cheer", "所有仪表归零就绪，总闸已经解锁！"),
        line("mentor", "tie", "按下按钮吧，9527。接下来，就看咱们这一路攒下的答案了。"),
      ],
    },
    {
      id: "broadcast-starts", trigger: "broadcast", scene: 5, shot: 5,
      beat: "broadcast",
      directions: [
        "【交互触发】：玩家点击【开始终极广播】→ 系统按唯一判定树分流：",
      ],
      lines: [],
    },
  ],
};
