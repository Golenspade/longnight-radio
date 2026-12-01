import { line } from "./script-tools.mjs";

export default {
  stage: 9, id: "clearance", name: "最后一次点名，一只都不落",
  zone: "终播准备区", frequency: 2380, targetMinutes: 4, pay: 147,
  review: { quota: 8, deadline: 151, round: 3, failWater: -29 },
  lastShop: true,
  art: ["final-review"],
  repairScene: { scene: 2, highlight: ["power", "relay", "array"] },
  repairs: [
    { bay: "power", name: "发射旁路", kind: "choice", prompt: "暂停发射仍有回灌，维护旁路未断。", steps: ["断开维护旁路", "提高发射功率", "重启显示器"] },
    { bay: "relay", name: "输入保护", kind: "choice", prompt: "实测门限 4.2 V，高于手册上限 3.6 V。", steps: ["降低门限", "抬高门限", "拆掉保护"] },
    { bay: "array", name: "底片回读", kind: "screw", prompt: "左侧两角起手压紧对角。", steps: ["左下", "右上", "左上", "右下"] },
  ],
  carriers: [
    { title: "发射窗口回执", position: 0.12, frequency: 2380, text: "东岸准许一个很短的回传窗。报时来自三站，纸上每个时间码都保留了自己的原样。", audioId: "official-sirius" },
    { title: "上一次检查", position: 0.36, frequency: 2380.053, text: "这次没有附催办贴。带班签了全体观测员的姓名，下面多留了几个还没到岗的空格。", audioId: "official-pokemon" },
    { title: "住星路的邻居", position: 0.6, frequency: 2380.106, text: "只有一组短小的混响。它来自离这里更远的另一个窗口，像有人在不同的一天也把窗户推开。", audioId: "chu2u-radio-forgiveness" },
    { title: "旧台站最后的纸盘", position: 0.86, frequency: 2380.163, text: "旧机柜里有一卷纸，上次同一频段使用后再也没人动它。纸卷的末尾空着，今晚谁都可以写一点。", audioId: "official-dream" },
  ],
  beats: [
    {
      id: "final-roll-call", trigger: "arrival", scene: 1, shot: 1,
      image: "final-review", background: "hall-broadcast-prep", cast: { rookie: "wet", tech: "sales", chief: "normal" },
      directions: [
        "【画面】：切入 CG final-review（主厅堆着整理好的档案箱，发射架指示灯逐一亮起）。",
        "【立绘】：左侧 一般路过宇宙猫｜wet，中间 蓝色技术猫｜sales，右侧 羽啾｜normal。",
      ],
      lines: [
        line("chief", "normal", "ok 啊 9527，最后一轮查岗来了！151 秒，8 条签收。交齐了这把，明晚就能直接进主控室开终极广播！"),
        line("tech", "sales", "全员清仓大甩卖啦！水、冰福、汽车故障灯、还有那顶神秘的锡纸帽都在货架上——这可是启航前最后一次进店的机会，想带啥上船趁现在想清楚！"),
        line("mentor", "tie", "把维保旁路断开、三台机子整备好。前面查岗要是失手过的猫，这轮千万打起十二分精神，别让仇恨之书凑满三格。"),
        line("rookie", "happy", "最后一轮，冲就完了！"),
      ],
    },
    {
      id: "final-review-clock", trigger: "work-ready", scene: 2, shot: 2,
      sfx: "timer", beat: "review-clock",
      directions: [
        "【音效】：SFX_终播倒计时滴一声，151 秒查岗正式启动。",
      ],
      lines: [],
    },
    {
      id: "launch-window", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1,
      directions: [
        "【交互触发：短对话选项】：",
      ],
      lines: [],
      choice: {
        id: "clearance-sale", optional: true, prompt: "最后一次清仓啦，9527，兜里的币打算怎么花？",
        speaker: "tech", pose: "count",
        options: [
          {
            id: "a", text: "先备齐保命水和道具，稳稳过查岗！",
            lines: [
              line("tech", "cheer", "稳健！货架随时给你留着！", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "把你柜台买空能不能倒送我星币？",
            lines: [
              line("tech", "smug", "送你一口焊台余温！少贫嘴，赶紧抓下一路去！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "last-inspection", trigger: "capture:2", scene: 3, shot: 3,
      beat: "capture", carrier: 2,
      lines: [],
    },
    {
      id: "star-route-neighbor", trigger: "capture:3", scene: 3, shot: 3,
      beat: "capture", carrier: 3,
      lines: [],
    },
    {
      id: "last-paper-reel", trigger: "capture:4", scene: 3, shot: 3,
      beat: "capture", carrier: 4, audioId: "official-dream", waitForAudio: true,
      lines: [
        line("rookie", "happy", "四路全收齐！前辈，全递给你签收！"),
        line("chief", "soft", "（听着最后一首前奏轻声笑）把前面那些手忙脚乱的不开心，全都当成增加经验值的美梦吧——明晚咱们就出发！"),
      ],
    },
    {
      id: "final-review-pass", trigger: "review:pass", scene: 4, shot: 4,
      image: "final-review", sfx: "review-bell", beat: "review", variant: "pass", cast: { chief: "satisfied", mentor: "pleased", rookie: "happy" },
      directions: [
        "【音效】：SFX_查岗电子铃响。",
        "【画面】：切入 CG final-review。",
        "【立绘】：羽啾｜satisfied、惊人的老猫｜pleased、一般路过宇宙猫｜happy。",
        "【动作】：羽啾合上那本一直吓唬你的小本本，掏出一张崭新的飞船登舰名单，在最显眼的位置工工整整签上“宇宙猫 9527 号”。",
      ],
      lines: [
        line("chief", "satisfied", "八条全过！干得太漂亮啦 9527！"),
        line("chief", "soft", "好了，最后一次点名结束——全员到齐，一只都不落！明晚主控室见！", { beat: "sign-boarding-list" }),
      ],
    },
    {
      id: "final-review-fail", trigger: "review:fail", scene: 4, shot: 4,
      beat: "review", variant: "fail", cast: { chief: "angry", mentor: "sigh", rookie: "thirst" }, when: { warningsBelow: 3 }, bgm: "BV12pHq6BEnc", sfx: ["review-bell", "impact", "writing"],
      directions: [
        "【立绘】：羽啾｜angry、惊人的老猫｜sigh、一般路过宇宙猫｜thirst。",
        "【BGM / 演出】：切 BGM：BV12pHq6BEnc + 【音效】：SFX_敲头轻响（impact）+ 小本本合上的闷响。",
        "【系统提示】：水分大幅降低（-29）；仇恨之书进度 +1（若水分归零立刻触发中途死亡【脱水！】）。",
      ],
      lines: [
        line("chief", "annoyed", "啪！最后一把怎么还差点火候呀……算了，看在你前面两轮挺争气的份上，这次饶你一命！赶紧喝水，明晚终极广播不许再掉链子了！", { sfx: "impact" }),
      ],
    },
    {
      id: "final-review-fail-final", trigger: "review:fail-final", scene: 4, shot: 4,
      beat: "review", variant: "fail-final", when: { warningsAtLeast: 3 }, bgm: "BV12pHq6BEnc", bgmLeadIn: 0.75, sfx: ["review-bell", "impact", "writing"],
      directions: [
        "【演出】：BGM 骤停，房间一下子安静下来。羽啾低头看着画满三个叉的小本本，没有再发脾气，只是轻轻把它合上了。",
      ],
      lines: [
        line("chief", "normal", "……三轮全都没过啊。9527，我给过你三次机会了。", { bgm: "silence", sfx: "impact", beat: "close-hate-book" }),
        line("chief", "annoyed", "明晚把最后一次常规广播播完吧。至于飞船……看来只能我自己走了。", { bgm: "silence" }),
        line("mentor", "sigh", "（轻拍你的肩）……走吧，把最后一班值完。", { bgm: "silence" }),
      ],
    },
    {
      id: "final-supply-window", trigger: "review-prep", scene: 5, shot: 5,
      beat: "final-supply-window", highlight: "shop", shopOpen: true,
      lines: [],
    },
    {
      id: "pack-for-departure", trigger: "close", scene: 5, shot: 5,
      beat: "transition",
      directions: [
        "【过场指令】：全员收整行装，淡出黑屏，切换至终章 第 10 关｜致宇宙猫的回信。",
      ],
      lines: [],
    },
  ],
};
