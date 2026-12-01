import { line } from "./script-tools.mjs";

export default {
  stage: 6, id: "overload", name: "第二次查岗：快见底的备用电",
  zone: "散热走廊", frequency: 1420.75, targetMinutes: 4.5, pay: 133,
  review: { quota: 8, deadline: 174, round: 2, failWater: -29, passReward: "electrolyte" },
  entryEffects: { water: -3, stability: -20 },
  art: ["overload", "chief-review"],
  repairScene: { scene: 2, highlight: ["power", "relay"] },
  repairs: [
    { bay: "power", name: "过载散热架", kind: "screw", prompt: "热像先亮在右上角，先从右上拧往对角，再从左上拧往对角。", steps: ["右上", "左下", "左上", "右下"] },
    { bay: "relay", name: "连续采样板", kind: "choice", prompt: "输入 48 Hz，采样 64 Hz，手册要求采样必须超过输入的两倍。", steps: ["提高采样率", "降低采样率", "延长音频静音"] },
  ],
  carriers: [
    { title: "惯性风扇回鸣", position: 0.19, frequency: 1420.75, text: "风扇转速降下来之后，墙里响了一下。接线员发现这次和耳机里的沉默不是同一拍。", audioId: "official-overload" },
    { title: "三站热测确认", position: 0.42, frequency: 1420.801, text: "东岸记下接收器温度，内陆只看授时。两个记录都确认信号在降温后出现，排除了这台机器的自激。", audioId: "official-awoke" },
    { title: "散热仓拾音", position: 0.61, frequency: 1420.842, text: "检修盖刚打开时听见一段歌的末尾。关掉风扇，歌尾还在。主播有没有也在同一秒摘掉耳机？", audioId: "chu2u-2026-10-21-space-plan", san: 8 },
    { title: "候选带窄峰", position: 0.86, frequency: 1420.897, text: "候选带边缘有一极窄尖。你没留字面翻译，只抄下传输长度和发生时间，交给下一站核对。", audioId: "chu2u-2026-10-21-no-more-stocks" },
  ],
  beats: [
    {
      id: "smoking-console", trigger: "arrival", scene: 1, shot: 1,
      image: "overload", background: "hall-overload", sfx: ["overheat", "fan-roar"], cast: { rookie: "thirst", tech: "serious", chief: "normal" },
      directions: [
        "【画面】：切入 CG overload（机台散热口冒出阵阵白烟，墙上警示灯泛红）。",
        "【音效】：SFX_过载警报声（overheat） + 风扇轰鸣。",
        "【立绘】：左侧 一般路过宇宙猫｜thirst，中间 蓝色技术猫｜serious，右侧 羽啾｜normal。",
      ],
      lines: [
        line("tech", "serious", "糟了！昨晚那道怪波把滤波级烧过载了，机壳烫得都能煎生煎了！"),
        line("rookie", "thirst", "屋里好热……我手心都快干成猫饼了！"),
        line("chief", "normal", "（表情比平时紧绷，快步走过来）9527，我知道今天机子闹脾气，但这一轮查岗不能停——174 秒，8 条签收。"),
        line("mentor", "note", "进场已经烤掉一点水分和稳定度了。手里有汽车故障灯或者小黄油拿铁的，现在正是跳修机省时间的好时候。"),
        line("chief", "annoyed", "老猫在旁边随时签字。拜托了 9527，这一轮……一定得撑住啊。"),
      ],
    },
    {
      id: "second-review-clock", trigger: "work-ready", scene: 2, shot: 2,
      beat: "review-clock", sfx: "fan-slow", background: "hall-lit",
      directions: [
        "【音效】：SFX_风扇降速轻响，174 秒查岗倒计时正式推进。",
      ],
      lines: [],
    },
    {
      id: "fan-reverb", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1, audioId: "official-overload", waitForAudio: true,
      directions: [
        "【指令】：锁定第 1 路窄峰并完成 QTE 读条。",
        "【交互触发：短对话选项】：",
      ],
      lines: [
        line("rookie", "woozy", "机台冒着烟，耳机里还在一遍遍唱‘感觉要坏掉了’，这也太应景了吧！"),
      ],
      choice: {
        id: "fan-overtime", optional: true, prompt: "散热风扇累得直打哈欠，这笔账怎么算？",
        speaker: "tech", pose: "count",
        options: [
          {
            id: "a", text: "先把回执交给前辈，别耽误查岗！",
            lines: [
              line("mentor", "pleased", "稳重。记上一条，继续扫。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "给风扇开个加班费账户，算站长头上！",
            lines: [
              line("tech", "smug", "行，你每拧一颗螺丝它付你一颗螺丝，账单我记柜台了！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "thermal-check", trigger: "capture:2", scene: 4, shot: 4,
      beat: "capture", carrier: 2,
      lines: [
        line("mentor", "note", "第二路进手机了，赶紧交过来签收，盯紧倒计时。"),
      ],
    },
    {
      id: "vent-listening", trigger: "capture:3", scene: 4, shot: 4,
      beat: "capture", carrier: 3,
      lines: [
        line("rookie", "woozy", "咦……风扇停下来以后，耳机极远处好像飘来了一小截很亮的信号，跟之前的杂音完全不一样！"),
        line("mentor", "pleased", "那就是站长一直在找的深空主信号先兆。先留底交片，只剩最后一路了！"),
      ],
    },
    {
      id: "candidate-band", trigger: "capture:4", scene: 4, shot: 4,
      beat: "capture", carrier: 4,
      lines: [
        line("rookie", "wet", "第四路搞定！前辈，全部交给你签收！"),
      ],
    },
    {
      id: "second-review-pass", trigger: "review:pass", scene: 5, shot: 5,
      image: "chief-review", sfx: "review-bell", beat: "review", variant: "pass", cast: { chief: "satisfied", mentor: "pleased", rookie: "happy" },
      directions: [
        "【音效】：SFX_查岗电子铃响。",
        "【画面】：切入 CG chief-review。",
        "【立绘】：羽啾｜satisfied → soft、惊人的老猫｜pleased、一般路过宇宙猫｜happy。",
        "【动作】：羽啾递过一瓶冰凉的电解质水（偷来的），顺手靠在机台边喘了口气。",
        "【系统提示】：获得清单 01 号道具 电解质水（偷来的）× 1（满槽则当场饮用回水）。",
        "【演出】：BGM 转为柔和抒情。羽啾沉默了两秒，没再嘴硬，轻轻叹了口气。",
      ],
      lines: [
        line("chief", "satisfied", "呼……过载成这样还能交齐八条！9527，你现在真的太靠谱了！"),
        line("rookie", "listen", "站长，你今天怎么比上次紧张这么多啊？……等等，墙角那块地下备用电表，怎么只剩最后一格红灯了？！", { beat: "backup-power" }),
        line("chief", "soft", "被你看见了啊……那几排备用电，本来只够撑到磁暴之前。再找不到那道能给飞船指路的深空信号，我们就全得被困在这座荒站里了。", { bgm: "soft", beat: "confession", pauseBefore: 2 }),
        line("chief", "soft", "我平时老拿小本本吓唬你、催你交 KPI，其实不是嫌你慢……我是真的想带着大家一起飞出去，一只猫都不想落在门里。"),
        line("rookie", "happy", "站长，刚第三路我已经听见远方信号的苗头了！别自己扛着啦，我们肯定能一起出去！"),
        line("chief", "smile", "（吸了吸鼻子）……我只是风吹得泪失禁了而已，才没有感动呢！谢啦，9527。"),
      ],
    },
    {
      id: "second-review-fail", trigger: "review:fail", scene: 5, shot: 5,
      beat: "review", variant: "fail", cast: { chief: "angry", mentor: "sigh", rookie: "thirst" }, bgm: "BV12pHq6BEnc", sfx: ["review-bell", "impact", "writing"],
      directions: [
        "【立绘】：羽啾｜angry → annoyed、惊人的老猫｜sigh、一般路过宇宙猫｜thirst。",
        "【BGM / 演出】：切 BGM：BV12pHq6BEnc（羽啾暴力炸演出）+ 【音效】：SFX_敲头轻响（impact） + 小本本唰唰写字声。",
        "【系统提示】：水分大幅降低（-29）；仇恨之书进度 +1（若水分归零立刻触发中途死亡【脱水！】）。",
      ],
      lines: [
        line("chief", "angry", "啪！时间到，八条没交齐！名字我又记进仇恨之书一格了！", { sfx: "impact", beat: "impact" }),
        line("chief", "annoyed", "（语气沉下来，看了一眼墙角闪红灯的备用电表）……备用电都快见底了，我真怕靠不住你们，最后只能自己走了。"),
        line("mentor", "sigh", "给你贴个创可贴。听见了吧，站长不是无缘无故急的——下一轮是最后一次查岗，要是记满三格，她就真对你死心了。"),
      ],
    },
    {
      id: "storm-foreshadow", trigger: "close", scene: 6, shot: 6,
      beat: "briefing",
      directions: [
        "【过场指令】：淡出黑屏，切换至 第 07 关｜别听杂音，听我的声音。",
      ],
      lines: [
        line("tech", "serious", "刚收到外站预警，一股强磁暴马上压过来。明晚频段会被锁死在低频，满耳朵都是掉 San 的怪东西。"),
        line("tech", "sales", "对了 9527，柜台里那顶锡纸帽你留个心眼——戴上能挡杂音保稳定度，但真烧毁了会锁你一格槽位。买不买、用不用，你自己掂量。"),
        line("rookie", "wet", "明白，先补满水，明晚一起扛过去！"),
      ],
    },
  ],
};
