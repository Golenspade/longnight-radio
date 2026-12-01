import { line } from "./script-tools.mjs";

export default {
  stage: 5, id: "airwaves", name: "串台了！287 的热闹夜晚",
  zone: "电离层监测窗", frequency: 1420.731, targetMinutes: 4, pay: 130,
  wideInterference: true,
  art: ["crosstalk"],
  repairScene: { scene: 2, highlight: ["power", "relay"] },
  repairs: [
    { bay: "power", name: "缓存盘", kind: "choice", prompt: "每秒写入 96 块，每秒只排空 72 块，缓存一满就丢数据", steps: ["提高排空速率", "降低排空速率", "保持速率"] },
    { bay: "relay", name: "接线槽", kind: "choice", prompt: "轻晃插头信号就断断续续，压紧锁扣就恢复正常", steps: ["重插并锁紧", "提高供电", "切断天线"] },
  ],
  carriers: [
    { title: "白白绿绿和好吧👏串台彩蛋", position: 0.14, frequency: 1420.731, text: "外送员对着扩音器喊请报重力场。收件方反问能不能把汤搁走廊，它说汤现在就在走廊的天花板。", audioId: "official-truce", aliases: ["宇宙外卖催单"], interference: "wide" },
    { title: "两路声音接上了", position: 0.37, frequency: 1420.782, text: "八月十六日 287 首次全员联动，羽啾和四时小路接唱同一首歌。用同场不同视角回对录音。", audioId: "chu2u-debut-fantastic-baby", archivesFrom: "airwaves.2" },
    { title: "深夜异常空拍", position: 0.82, frequency: 1420.881, text: "无线电里最亮的一小截没有波涛，像把所有沙沙声都按着带走了。紧接着，耳机里一个陌生的声音说出你的值班号。", audioId: "official-nicotine", san: 18, stability: -8, bandwidth: 0.55, legacyKeys: ["airwaves.4"] },
  ],
  beats: [
    {
      id: "crosstalk-intro", trigger: "arrival", scene: 1, shot: 1,
      image: "crosstalk", background: "hall-lit", sfx: ["crosstalk", "busy-radio"], cast: { rookie: "listen", tech: "smug", chief: "annoyed" },
      directions: [
        "【画面】：切入 CG crosstalk（频谱上大大小小的波峰挤成一团，扩音器里闹哄哄一片）。",
        "【音效】：SFX_电台串台杂音 + 欢快嘈杂的广播声。",
        "【立绘】：左侧 一般路过宇宙猫｜listen，中间 蓝色技术猫｜smug，右侧 羽啾｜annoyed。",
      ],
      lines: [
        line("tech", "smug", "哎哟，刚柜台收音机在喊今晚宇宙外卖半价！我按了三次退订，它居然给我发了三份淀粉肠菜单！"),
        line("rookie", "listen", "原来宇宙终极奥秘是免运费凑单啊……"),
        line("chief", "annoyed", "别光顾着看菜单啦！今天本来要跟 287 那几个同期一起联动，结果电离层全串台了！"),
        line("chief", "normal", "（小声嘟囔）我平时自己播卡顿就算了，第一次跟同期连麦，要是信号断成电音或者接不上歌，那也太社死了吧……"),
        line("mentor", "note", "别慌。9527，今晚你盯着宽峰别乱抓——声音最响、最胖的那种多半是串台广告，真正要录的是藏在中间的窄峰。"),
        line("rookie", "happy", "包在我身上站长！今晚绝不让你在同期面前掉链子！"),
      ],
    },
    {
      id: "crosstalk-repair-complete", trigger: "work-ready", scene: 2, shot: 2,
      beat: "power-on", sfx: "clink",
      directions: [
        "【音效】：SFX_检修完成轻响（clink）。",
      ],
      lines: [],
    },
    {
      id: "delivery-crossover", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1, audioId: "delivery-crossfeed", waitForAudio: true,
      directions: [
        "【指令】：避开宽峰干扰，锁定第 1 路窄峰并完成 QTE 读条。",
        "【原声播放】：播放 11-08 官方联合投稿《白白绿绿和好吧👏》原声，同时扩音器里飘出宇宙外卖员问“汤搁走廊天花板行不行”的搞笑串台声。",
        "【交互触发：短对话选项】：",
      ],
      lines: [],
      choice: {
        id: "delivery", optional: true, prompt: "这怎么连白白绿绿和好吧和宇宙外卖一块串进来了，外卖台还在问地址呢，说汤快飘到天花板上了，这单咱接不接？",
        speaker: "rookie", pose: "listen",
        options: [
          {
            id: "a", text: "不接，记下波形继续给站长扫联动频道！",
            lines: [
              line("mentor", "pleased", "定力不错，没被夜宵带偏，下一路就是联动信号了。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "把这单挂站长账上，让她请全站吃夜宵！",
            lines: [
              line("chief", "angry", "哎哟我去！敢填我名字，回头我就让你吃着夜宵加双倍班哦！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "first-287-collab", trigger: "capture:2", scene: 4, shot: 4,
      beat: "capture", carrier: 2, audioId: "chu2u-debut-fantastic-baby", waitForAudio: true,
      directions: [
        "【指令】：锁定第 2 路清晰窄峰并完成 QTE 读条。",
        "【原声播放】：播放 8 月 16 日 287 首次会晤接唱片段（羽啾与四时小路无缝接唱），手机档案同步解锁小松绿残局高光。",
        "【演出】：原声播完，现场响起轻快掌声。",
      ],
      lines: [
        line("rookie", "happy", "哇！羽啾刚起个头，小路立马就接上了！两路声音严丝合缝，一点没卡！", { sfx: "applause" }),
        line("chief", "satisfied", "嘿嘿，那当然！八月十六号那场可热闹了，旁边绿打残局还有人劝弹幕别笑呢！"),
        line("chief", "smile", "（拍了拍你的圆脑袋）不过今天能接这么稳，9527 你立大功啦！比我想的还要靠谱嘛。", { beat: "praise" }),
        line("tech", "cheer", "行啊 9527，现在都能帮站长控场了！不过别高兴太早，角落里还有一道很细的杂波在闪。"),
      ],
    },
    {
      id: "abnormal-dead-air", trigger: "capture:3", scene: 5, shot: 5,
      beat: "capture", carrier: 3, beatEffect: "distortion",
      directions: [
        "【指令】：锁定第 3 路极细窄峰并完成 QTE 读条 → 【音效】：SFX_电流骤停 + 画面轻微扭曲。",
        "【系统提示】：理智与稳定度下降（San -18，稳定度 -8）。",
      ],
      lines: [
        line("rookie", "woozy", "嘶……刚才这波好怪，所有沙沙声突然全没了，好像有人贴着我耳机喊了一声‘9527’……", { sfx: "power-cut" }),
        line("mentor", "shock", "站里刚才没人碰话筒。先别回放了，记好 San 值，去技术猫那儿备点冰福。"),
        line("tech", "serious", "机壳温度也在往上飙。我先把高负载线路检一遍，明天那班恐怕不好扛。"),
      ],
    },
    {
      id: "overload-foreshadow", trigger: "close", scene: 6, shot: 6,
      beat: "briefing",
      directions: [
        "【过场指令】：淡出黑屏，切换至 第 06 关｜第二次查岗：快见底的备用电。",
      ],
      lines: [
        line("chief", "soft", "（收起玩笑，稍微有点担心）9527，刚那段掉 San 挺狠的，没事吧？不舒服别硬撑，记得补状态。"),
        line("rookie", "wet", "没事没事，我还能扛！"),
        line("mentor", "tie", "先交片领钱吧。下一班就是第二次站长查岗，而且机房散热灯已经开始闪黄了——趁现在四格背包空着，多备点补给。"),
      ],
    },
  ],
};
