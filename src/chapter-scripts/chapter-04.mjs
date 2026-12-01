import { line } from "./script-tools.mjs";

export default {
  stage: 4, id: "leak", name: "手忙脚乱的第一次兜底",
  zone: "冷却水路", frequency: 1420.405, targetMinutes: 4.5, pay: 123,
  alternateName: "西装前辈的旧笔记与漏水危机",
  leakChoices: { protect: { water: -12, stability: 12 }, drink: { water: 28, stability: -30 } },
  reward: "drive-30tb",
  art: ["leak"],
  repairScene: { scene: 3, highlight: ["power", "relay"] },
  repairs: [
    { bay: "power", name: "冷却支路", kind: "wire", prompt: "断开积水附近交换口，恢复冷却液进出两路。", steps: ["进水 → IN", "回水 → OUT"] },
    { bay: "relay", name: "参考频标", kind: "choice", prompt: "标准频率 10.0 MHz，两轮复测均偏低为 9.8 MHz。", steps: ["提高参考频率", "降低参考频率", "封死参考端口"] },
  ],
  carriers: [
    { title: "不可解", position: 0.22, frequency: 1420.405, text: "八月十三日《神秘的外星信号》歌杂回现场。切片上传者在简介写到，黑听时一度以为还在播原唱。", audioId: "chu2u-debut-fukakai", archivesFrom: "leak.1" },
    { title: "【chu2u】羽爱", position: 0.46, frequency: 1420.458, text: "漏水的滴答声里听见《羽爱》。", audioId: "official-yuai", aliases: ["失水开关测试"] },
    { title: "稳定度复测短波", position: 0.76, frequency: 1420.524, text: "复测短波带回羽啾教大家用笔敲桌的 Beatbox 片段。", audioId: "chu2u-2026-09-14-beatbox" },
  ],
  beats: [
    {
      id: "burst-pipe", trigger: "arrival", scene: 1, shot: 1,
      image: "leak", background: "hall-leak", sfx: ["water-burst", "alarm"], cast: { rookie: "thirst", mentor: "shock", tech: "repair" },
      directions: [
        "【画面】：切入 CG leak（地板漫开一片反光积水，冷却管滋滋冒水花）。",
        "【音效】：SFX_水管喷涌声 + 警报短鸣。",
        "【立绘】：左侧 一般路过宇宙猫｜thirst，中间 惊人的老猫｜shock，右侧 蓝色技术猫｜repair。",
      ],
      lines: [
        line("mentor", "shock", "抬脚！昨天站长说的冷却管彻底爆了，水正顺着桌脚往主接收机里漫！"),
        line("tech", "repair", "总闸我先拉下来了！上游阀门卡死在我这边，水一时半会儿退不下去！"),
        line("rookie", "thirst", "呜哇，这水也太急了吧……可我嗓子干得要冒烟了，旁边干台上还有一桶备用水……"),
        line("mentor", "sigh", "9527，现在你只有两只爪子，选一个——先帮我把机箱抬上干平台，你得耗点水分，但机子里的歌回录音能保住；先去喝水保命也行，我来硬扛，但机子进水稳定度肯定要掉一大截。"),
        line("rookie", "listen", "（咽口水）这题怎么一上来就这么极限啊……"),
      ],
    },
    {
      id: "leak-choice", trigger: "arrival", scene: 2, shot: 2,
      beat: "leak-choice",
      directions: [
        "【交互触发：实质抉择（直接影响数值与羽啾反馈）】：",
        "【合流】：双方合流，进入冷却水路与参考频标抢修。",
        "【指令】：高亮 POWER 与 RELAY 面板。",
      ],
      lines: [],
      choice: {
        id: "leak", optional: false, prompt: null,
        options: [
          {
            id: "protect", text: "先救机器", effects: { water: -12, stability: 12 },
            lines: [
              line("rookie", "thirst", "别管我渴不渴了，先把机箱抬起来！一、二、起——！", { variant: "machine" }),
              line("mentor", "pleased", "稳住！放上干台了！好小子，机箱滴水没进，不过你赶紧看看自己水分还够不够！", { variant: "machine" }),
              line("tech", "cheer", "够义气！省了我半卷修机线，欠你一个人情！", { variant: "machine" }),
            ],
          },
          {
            id: "drink", text: "先补水保命", effects: { water: 28, stability: -30 },
            lines: [
              line("rookie", "wet", "咕嘟咕嘟——抱歉前辈，猫命要紧！我喝完这口马上过来搭手！", { variant: "water" }),
              line("mentor", "sigh", "行吧，活着确实比机子重要。就是冷却支路进了点水，待会儿调频稳定度会掉一截，你得稳着点拧。", { variant: "water" }),
              line("tech", "serious", "水我给你拦住了，机箱湿了记得盯紧左下角稳定度条，别手滑。", { variant: "water" }),
            ],
          },
        ],
      },
    },
    {
      id: "leak-choice-followup", trigger: "arrival", scene: 3, shot: 3,
      beat: "repair", highlight: ["power", "relay"],
      lines: [
        line("tech", "repair", "干布放你手边了，先把水路接线和频标修回来，不然机器开不了工。"),
      ],
    },
    {
      id: "coolant-restored", trigger: "work-ready", scene: 3, shot: 3,
      background: "hall-lit", sfx: "clink", beat: "power-on",
      directions: [
        "【音效】：SFX_通电恢复轻响（clink），主机重新亮起。",
      ],
      lines: [],
    },
    {
      id: "fukakai-after-leak", trigger: "capture:1", scene: 4, shot: 4,
      beat: "capture", carrier: 1, audioId: "chu2u-debut-fukakai", waitForAudio: true,
      directions: [
        "【指令】：调频面板锁定第 1 路窄峰并完成 QTE 读条。",
        "【原声播放】：播放 8 月 13 日歌杂回《不可解》现场原声片段（人物对白暂停，完整聆听）。",
        "【音效】：SFX_轻推门声，羽啾穿着防滑拖鞋探头进来，看见满地水渍和正滴水的老猫领带，愣了一下。",
        "【交互触发：短对话选项】：",
      ],
      lines: [
        line("rookie", "listen", "哇……管子还在滴水呢，耳机里这歌声居然一点没被盖住，我都以为在播原唱了！"),
        line("mentor", "pleased", "八月十三号那场歌杂回。当年弹幕里也有人黑听以为原唱在放。站长平时看着迷糊，一开口唱歌可从来不含糊。"),
        line("chief", "normal", "哎哟我去，真爆管了啊？你们俩怎么淋得跟落汤猫似的！", { sfx: "door-light", beat: "entrance" }),
      ],
      choice: {
        id: "fukakai", optional: true, prompt: "9527，我西装领带还在滴水呢，帮我递块干布？",
        speaker: "mentor", pose: "sigh",
        options: [
          {
            id: "a", text: "马上拿！顺便给刚才录好的《不可解》套个防水袋！",
            lines: [
              line("chief", "soft", "（耳根微红，小声）……干嘛那么宝贝那段歌啊，不过谢谢你护着机子啦，9527。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "前辈，今天这是全员免费换湿身皮肤吗？",
            lines: [
              line("mentor", "sigh", "目前只有我这件西装免费换色，你要是想团购，旁边还有一桶水。", { variant: "b" }),
              line("chief", "smile", "哈哈哈行了行了，先把剩下两路录完交片，别真感冒了！", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "rain-love", trigger: "capture:2", scene: 5, shot: 5,
      beat: "capture", carrier: 2, audioId: "official-yuai", waitForAudio: true,
      lines: [
        line("rookie", "happy", "哈哈，地上漏水滴答滴答响，耳机里刚好放起《羽爱》——前辈，这算官方配乐吗？"),
      ],
    },
    {
      id: "stability-shortwave", trigger: "capture:3", scene: 5, shot: 5,
      beat: "capture", carrier: 3,
      lines: [
        line("mentor", "pleased", "三路全齐。水路稳住了，底片赶紧交我签收，今天这班你扛得不错。"),
      ],
    },
    {
      id: "drive-grant", trigger: "close", scene: 6, shot: 6,
      beat: "reward", cast: { chief: "satisfied", mentor: "pleased", rookie: "happy" },
      directions: [
        "【立绘】：羽啾｜satisfied、惊人的老猫｜pleased、一般路过宇宙猫｜happy。",
        "【动作】：羽啾把两块沉甸甸的企业级机械硬盘往桌上一放，推到你面前。",
        "【系统提示】：获得清单 12 号装备 30TB 硬盘（自动生效/行囊安装，道具槽永久 3 → 4 格，不占槽位）。",
        "【过场指令】：淡出黑屏，切换至 第 05 关｜串台了！287 的热闹夜晚。",
      ],
      lines: [
        line("chief", "normal", "地上的水都扫干净了吧？刚才听老猫说，漏水的时候你手脚挺利索，没把咱家机子泡报废。"),
        line("chief", "annoyed", "咳……别得意太早啊！后面活儿越来越重，你身上就 3 个道具槽肯定不够塞。"),
        line("chief", "soft", "喏，本站长特批的 30TB 硬盘，装上就能多出一个道具槽！以后多囤点保命水，不许干巴了，听到没？", { beat: "reward" }),
        line("rookie", "happy", "哇塞！四个格子了！谢谢站长，非常的哇塞！", { beat: "drive-installed" }),
        line("mentor", "pleased", "站长很少主动批装备，看来 9527 你已经通过试用期了。早点歇着，明晚频段会很热闹。"),
      ],
    },
  ],
};
