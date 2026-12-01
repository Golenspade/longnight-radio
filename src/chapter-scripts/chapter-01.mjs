import { line } from "./script-tools.mjs";

export default {
  stage: 1, id: "first-watch", name: "入职第一天：别变成一张皮",
  zone: "地球观测所", frequency: 137.5, targetMinutes: 4, pay: 108,
  submitRequired: true,
  settlement: "settled",
  art: ["counter"],
  repairScene: { scene: 1, highlight: ["power", "relay"] },
  repairs: [
    { bay: "power", name: "供电电流机", kind: "wire", prompt: "恢复供电电流机的两路接线。", steps: ["电源 → PWR", "回线 → GND"] },
    { bay: "relay", name: "信号中继机", kind: "screw", prompt: "从左上起手，再拧紧右下那颗对角螺丝。", steps: ["左上", "右下"] },
  ],
  carriers: [
    { title: "台内常规短音", position: 0.44, frequency: 137.5, text: "波波局常规短音。捕获后同步首播前的两条档案。", audioId: "station-pilot", archivesFrom: "first-watch.1" },
    { title: "首播尾声", position: 0.73, text: "羽啾聊到弹幕机等设备出了问题，随后谢过宇宙猫，也请观众去支持其他三位同期。", audioId: "chu2u-debut-apology", archivesFrom: "first-watch.2" },
  ],
  beats: [
    {
      id: "first-shift", trigger: "arrival", scene: 1, shot: 1,
      background: "hall-lit", bgm: "observatory-daily", cast: { rookie: "wet", mentor: "tie" },
      directions: [
        "【画面】：BG_波波局主厅_亮灯。羽啾刚带上门。惊人的老猫把椅子往后一推，把正式值班表推到你面前，上面只写着“9527”。",
        "【立绘】：左侧 一般路过宇宙猫｜wet，右侧 惊人的老猫｜tie。",
        "【交互触发：常规修机】：玩家依次修好本关故障机台（供电电流机 Power + 信号中继机 Relay）→ 【音效】：SFX_通电轻响。",
      ],
      lines: [
        line("rookie", "wet", "前辈，你怎么坐那么远？今天真就我一个人盯机子啊？"),
        line("mentor", "tie", "总得让你自己上手一回。别慌，我就在旁边看着，真冒烟了我再帮你按灭火器。"),
        line("rookie", "listen", "听你这么说我更慌了……"),
        line("mentor", "normal", "把水杯端到机台边上。顺便一提，档案库里刚塞进两条站长前两天的旧动态——初投稿和那个汽车故障灯。"),
        line("mentor", "note", "等会儿录完第一段信号，手机里就能点开看。先去把机子修好吧。"),
      ],
    },
    {
      id: "sync-early-archive", trigger: "capture:1", scene: 2, shot: 2,
      beat: "capture", carrier: 1, sfx: ["capture", "archive-sync"], beatEffect: "archive",
      directions: [
        "【指令】：调频面板开启，锁定第 1 路窄峰并完成 QTE 读条。",
        "【音效】：SFX_捕获成功叮一声 + 手机提示音“新档案已同步”。",
      ],
      lines: [],
    },
    {
      id: "listen-to-debut-tail", trigger: "capture:2", scene: 3, shot: 3,
      beat: "capture", carrier: 2, audioId: "chu2u-debut-apology", waitForAudio: true, bgm: "fade-to-low",
      directions: [
        "【指令】：调频面板出现第 2 路窄峰，玩家锁定并完成 QTE 读条。",
        "【原声播放】：播放 8 月 7 日首播尾声片段（羽啾提到弹幕机出故障，最后很真诚地请大家多多支持另外三位同期）。",
        "【演出】：人物对白暂停，让玩家完整听完原声。原声结束后恢复轻快 BGM。",
      ],
      lines: [
        line("rookie", "listen", "听着好认真啊……明明自己弹幕机都卡坏了，临走还不忘提醒大家去支持另外三位同期。", { bgm: "observatory-daily" }),
        line("mentor", "note", "站长就是这样。平时看着迷迷糊糊，心里其实惦记着所有人呢。"),
      ],
      choice: {
        id: "debut-tail", optional: true, prompt: null,
        options: [
          {
            id: "a", text: "那我把这段好好存进手机，交给你签收！",
            lines: [
              line("mentor", "pleased", "行，验收通过。干得挺利索，工钱已经划给你了。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "连弹幕机都能出故障，咱波波局的设备是不是全随站长啊？",
            lines: [
              line("mentor", "sigh", "咳……这话你自己心里明白就行，千万别当着她面说。", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "water-check", trigger: "submitted-all", scene: 4, shot: 4,
      sfx: ["door-light", "slippers"], beat: "water-check",
      directions: [
        "【音效】：SFX_轻推门声，拖鞋哒哒踩进来。",
        "【立绘】：羽啾｜smile 端着水杯探进半个脑袋。",
        "【动作】：羽啾把水杯往你爪子边推了推，轻轻碰了下杯壁。",
        "【结算指令】：羽啾退场；本关工作结算，发放虚拟币报酬（此时手机内已交录音清点完毕）。",
      ],
      lines: [
        line("chief", "smile", "ok 啊，听说 9527 号第一班挺顺利？我刚睡醒个小回笼觉，顺路过来瞅一眼。"),
        line("chief", "normal", "录音都交老猫了吧？（视线一扫停在你满杯的水上）……不是，你这水怎么一口没动啊？"),
        line("rookie", "wet", "哎呀，刚才一门心思拧机子听切片，彻底忘了……"),
        line("chief", "annoyed", "快点喝水！这是命令！……只是怕你第一天上班就变猫皮，没人替我盯台而已，别误会！", { beat: "push-water" }),
        line("rookie", "happy", "咕嘟咕嘟——喝了喝了！谢谢站长！", { beat: "drink-water" }),
        line("chief", "satisfied", "可以可以，非常的哇塞。明天我来的时候，还得看见一只圆滚滚的猫坐这儿哦，先撤啦！"),
      ],
    },
    {
      id: "shop-reveal", trigger: "settled", scene: 5, shot: 5,
      background: "warehouse-door", image: "counter", sfx: ["roller-door", "shelf-rattle"], beat: "shop-reveal",
      directions: [
        "【音效】：SFX_金属卷帘门哗啦拉起，伴随着叮叮当当的货架晃动声。",
        "【画面】：镜头转向右侧，切入 BG_侧仓卷帘门_半开。",
        "【立绘】：一只蓝色的宇宙猫从半开的卷帘门底下探出头来，蓝色技术猫｜sales。",
        "【过场指令】：解锁【技术猫商店】入口，淡出黑屏，切换至 第 02 关｜蓝色猫的百货摊。",
      ],
      lines: [
        line("rookie", "listen", "啥动静？咱波波局隔壁还有小卖部啊？"),
        line("mentor", "pleased", "不但有，还专挑你刚发工资的点开门。去看看吧，以后少不了找他。"),
        line("tech", "sales", "宇宙猫9527号，你在干什么？别急着走啊，来看看哥的新货！", { beat: "shopkeeper-enters" }),
        line("rookie", "wet", "你就是前辈说的技术猫？你这儿都卖些什么啊？"),
        line("tech", "smug", "那可多了去了！保命的电解质水、压惊的冰福，还有跟刚才站长视频里同款的汽车故障灯——装上直接帮你跳过修机！"),
        line("tech", "count", "不过先说好啊，你身上目前只有 3 个道具槽，最多同时揣 3 样东西，买之前自己盘算好怎么腾格子。"),
        line("rookie", "listen", "只有 3 个格子啊……那确实得精打细算着买。"),
        line("tech", "sales", "放心，都是十成甚至九成的划算！下班前先过来逛一圈，下一关我就在侧仓柜台等你！"),
      ],
    },
  ],
};
