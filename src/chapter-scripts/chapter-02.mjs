import { line } from "./script-tools.mjs";

export default {
  stage: 2, id: "blue-counter", name: "蓝色猫的百货摊",
  zone: "侧仓二号柜台", frequency: 432.1, targetMinutes: 4, pay: 114,
  submitRequired: true,
  starterItem: "electrolyte",
  shopInterlude: true,
  art: ["counter"],
  repairScene: { scene: 1, highlight: ["power"] },
  repairs: [
    { bay: "power", name: "授时钟", kind: "choice", prompt: "本站授时钟比标准钟跑快了三格。", steps: ["降慢授时钟", "加快授时钟", "保持走速"] },
  ],
  carriers: [
    { title: "以上，是从n次观测地发送回来的。", position: 0.31, frequency: 432.1, text: "八月七日晚发布的《以上，是从n次观测地发送回来的。》。次日，羽啾确认首播谜题被观众解开，并征集风景照。", audioId: "chu2u-debut-observation-site", archivesFrom: "blue-counter.1" },
    { title: "U咩哇帕瓦", position: 0.58, text: "八月九日午台的七秒切片。片主在简介里标出了对应的午台回放。", audioId: "chu2u-debut-u-dream-power", archivesFrom: "blue-counter.2" },
  ],
  beats: [
    {
      id: "counter-opens", trigger: "arrival", scene: 1, shot: 1,
      background: "shop-counter", bgm: "tech-shop", beat: "shop", cast: { rookie: "wet", mentor: "note", tech: "sales" },
      directions: [
        "【画面】：切至 BG_侧仓二号柜台（货架上摆着电解质水、冰福、百奇盒子、故障灯等商品）。",
        "【立绘】：左侧 一般路过宇宙猫｜wet，中间 惊人的老猫｜note，右侧 蓝色技术猫｜sales。",
        "【系统提示】：获得道具 电解质水（偷来的）× 1，自动放入 1 号道具槽（当前占用 1 / 3）。",
        "【交互触发：自由逛店 + 修机/校钟】：开放技术猫商店界面（玩家可自由买货或直接返回主厅）；回到主厅后完成 授时钟校准（选择：降慢授时钟）并修好机台。",
      ],
      lines: [
        line("mentor", "note", "9527，以后补给全在这儿买。先说清楚，柜台贴价签的东西别往主机里乱插。"),
        line("tech", "sales", "欢迎光临！别听老猫瞎吓唬，我这儿全是宇宙科技——保命的、回 San 的、跳修机的，要啥有啥！"),
        line("rookie", "listen", "你这柜台摆这么满，怎么连个免费饮水机都不装？"),
        line("tech", "smug", "免费饮水机影响我做生意。不过看你刚入职，先送你一瓶偷来的电解质水试喝——算见面礼！", { beat: "gift" }),
        line("tech", "count", "记住啊，你现在只有 3 个道具槽，满了就揣不下新货。用完腾格子再买，别囤着发霉。"),
        line("mentor", "normal", "逛完记得回机台。今天那套旧授时钟跑快了三格，先校完再抓信号。"),
      ],
    },
    {
      id: "return-to-hall", trigger: "shop-return", scene: 1, shot: 1,
      background: "hall-lit", bgm: "observatory-daily", beat: "clock", highlight: "power",
      directions: [
        "【交互触发：自由逛店 + 修机/校钟】：开放技术猫商店界面（玩家可自由买货或直接返回主厅）；回到主厅后完成 授时钟校准（选择：降慢授时钟）并修好机台。",
      ],
      lines: [],
    },
    {
      id: "clock-ready", trigger: "work-ready", scene: 1, shot: 1,
      beat: "clock-ready", sfx: "clink",
      directions: [
        "【交互触发：自由逛店 + 修机/校钟】：开放技术猫商店界面（玩家可自由买货或直接返回主厅）；回到主厅后完成 授时钟校准（选择：降慢授时钟）并修好机台。",
      ],
      lines: [],
    },
    {
      id: "observation-and-photo", trigger: "capture:1", scene: 2, shot: 2,
      beat: "capture", carrier: 1, audioId: "chu2u-debut-observation-site", waitForAudio: true,
      directions: [
        "【指令】：调频面板开启，锁定第 1 路窄峰并完成 QTE 读条。",
        "【原声/档案触发】：捕获 观测地投稿 与 8 月 8 日羽啾本人动态（确认宇宙猫们解出了首播解谜，并向大家征集世界各地的风景照来做特典曲 PV）。",
        "【交互触发：风景照选择（第 10 关《界隈の動物園》温柔伏笔）】：",
        "【系统记录】：记下玩家选择的照片标记（供第 10 关《界隈の動物園》呼应）。",
      ],
      lines: [
        line("rookie", "happy", "哇，大家这么快就把首播解谜破开了？站长还在征集风景照做 PV 啊！"),
        line("mentor", "pleased", "咱们波波局也算半个外景地。9527，拍一张夹进回执里吧，说不定以后真能派上用场。"),
      ],
      choice: {
        id: "photo", optional: false, prompt: null,
        options: [
          {
            id: "night-sky", text: "拍一张窗外的夜空。",
            lines: [
              line(null, null, "", { variant: "photo-night", beat: "photo-selected" }),
            ],
          },
          {
            id: "station-lights", text: "拍一张站里刚亮起来的灯。",
            lines: [
              line(null, null, "", { variant: "photo-light", beat: "photo-selected" }),
            ],
          },
        ],
      },
    },
    {
      id: "dream-power-and-banter", trigger: "capture:2", scene: 3, shot: 3,
      beat: "capture", carrier: 2, audioId: "chu2u-debut-u-dream-power", waitForAudio: true, pauseAfterAudio: 0.5,
      directions: [
        "【指令】：调频面板出现第 2 路窄峰，玩家锁定并完成 QTE 读条。",
        "【原声播放】：播放 8 月 9 日午台「U咩哇帕瓦」 原声片段；手机档案同步解锁同场彩蛋入口（小众宝藏直播间、FGO 辩论）。",
        "【演出】：原声播完，现场安静半秒。",
      ],
      lines: [],
      choice: {
        id: "dream-power", optional: true, prompt: null, image: "dream-power-meme",
        options: [
          {
            id: "a", text: "先算一下下一关买道具的预算。",
            lines: [
              line("tech", "count", "会算账的猫活得久！下关查岗前记得来备一瓶冰福。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "技术猫，这句‘U咩哇帕瓦’能拿来当店内促销口号吗？",
            lines: [
              line("tech", "sales", "好主意！回头我就挂门口——买满一百送一句站长祝福！", { variant: "b" }),
              line("mentor", "sigh", "站长听见了，第一个先把你柜台封了。", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "first-review-warning", trigger: "close", scene: 4, shot: 4,
      beat: "briefing",
      directions: [
        "【演出】：玩家将本关录音交给惊人的老猫签收，发放本关虚拟币报酬。",
        "【过场指令】：本关结算完毕，淡出黑屏，切换至 第 03 关｜第一次站长查岗。",
      ],
      lines: [
        line("mentor", "tie", "9527，热身到此为止。下一关就是第一次站长查岗。"),
        line("mentor", "normal", "查岗只认签收过的录音数。没达标就会上她的仇恨之书，记满三轮可就真没退路了。"),
        line("tech", "sales", "压力大的时候记得来找我！水、冰福、故障灯随时管够，相信宇宙科技！"),
        line("rookie", "wet", "行吧……先把水喝满，下一关绝不能被站长抓包！"),
      ],
    },
  ],
};
