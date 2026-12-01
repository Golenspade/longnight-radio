import { line } from "./script-tools.mjs";

export const outcomes = {
  dehydrated: {
    name: "脱水！", kind: "GAME OVER", art: ["dehydrated"], sfx: ["instrument-stop", "collapse"],
    directions: [
      "【音效】：SFX_仪表现场急停 + 一声软绵绵的“扑通”。",
      "【画面】：切入 CG dehydrated（地板上摊着一只薄薄的宇宙猫皮，旁边放着一只空水杯）。",
      "【结算指令】：弹出 Game Over 界面（支持重开本关或返回标题）。",
    ],
    lines: [
      line("rookie", "dry", "哎呦，我肚肚好疼哟！", { scene: 1, beat: "cg", subshot: 1, sfx: "instrument-stop" }),
      line(null, null, "说完，宇宙猫倒在地上，脱水，死了。", { scene: 1, beat: "cg", subshot: 2, speakerLabel: "旁白", sfx: "collapse" }),
      line("mentor", "sigh", "……早就提醒过别硬扛着不喝水。停机吧，我拿块干布把它叠好。", { scene: 1, beat: "cg", subshot: 3 }),
      line("chief", "annoyed", "（小声嘟囔，眼眶发红）笨蛋猫……下次上班，我亲自盯着你先把水喝满。", { scene: 1, beat: "cg", subshot: 4 }),
    ],
    actions: ["retry", "title"],
  },
  bad: {
    name: "宇宙冷漠", kind: "BAD END", art: ["unknown"], sfx: ["hatch-lock", "engine-recede", "static"],
    pv: [
      { scene: 1, beat: "pv-1", ending: "bad", action: "empty-station", text: "无人的空站" },
      { scene: 1, beat: "pv-2", ending: "bad", action: "locked-hatch", text: "缓慢合上的舱门", sfx: "hatch-lock" },
      { scene: 1, beat: "pv-3", ending: "bad", action: "blue-exhaust", text: "远去的蓝色尾焰", sfx: "engine-recede" },
    ],
    directions: [
      "【表现流程】：短片 PV（无人的空站、缓慢合上的舱门、远去的蓝色尾焰） → 结局专属 CG（冷色调观测站窗前，9527 号独自看着渐行渐远的飞船光点） → 结算画面。",
      "【音效】：SFX_飞船舱门锁闭声 + 渐远的推进器低鸣 → 只剩单调的电流白噪。",
      "【结算指令】：解锁 Bad End《宇宙冷漠》图鉴，弹出结算画面。",
    ],
    lines: [
      line("chief", "normal", "（广播尾音，平静得听不出情绪）常规回执播完了。9527，三轮点名你一次都没赶上。", { scene: 1, beat: "cg", subshot: 1, sfx: "static", loopSfx: true }),
      line("chief", "normal", "飞船不能再等了。……剩下的班，你自己看着值吧。", { scene: 1, beat: "cg", subshot: 2 }),
      line("rookie", "dry", "站长？……站长，门怎么锁上了？我、我这次把片子都交齐了啊……", { scene: 1, beat: "cg", subshot: 3 }),
      line("mentor", "sigh", "别敲了。尾焰已经出大气层了。", { scene: 1, beat: "cg", subshot: 4 }),
      line(null, null, "窗外的星海很大，也很安静。频道里再也没有人催你喝水、拿小本本吓唬你，也没有人半夜哼着跑调的歌路过走廊。整个宇宙，彻底冷了下来。", { scene: 1, beat: "cg", subshot: 5, speakerLabel: "旁白" }),
    ],
  },
  normal: {
    name: "Fly Me to the Star", kind: "NORMAL END", art: ["fleet"], sfx: ["sneaking", "engine-ignition"],
    pv: [
      // The 3D sequence shows the approach and ignition a cut earlier than the scripted film.
      { scene: 1, beat: "pv-1", ending: "normal", action: "warning-lights", text: "警报灯闪烁", fallbackSfx: "sneaking" },
      { scene: 1, beat: "pv-2", ending: "normal", action: "sneak-to-launchpad", text: "两人偷偷溜进停机坪", sfx: "sneaking", fallbackSfx: "engine-ignition" },
      { scene: 1, beat: "pv-3", ending: "normal", action: "leave-atmosphere", text: "飞船冲破大气层划过星海", sfx: "engine-ignition", fallbackSfx: null },
    ],
    directions: [
      "【表现流程】：短片 PV（警报灯闪烁、两人偷偷溜进停机坪、飞船冲破大气层划过星海） → 结局专属 CG（舷窗外繁星铺满，羽啾笑着朝 9527 号伸出手） → 结算画面。",
      "【音效】：SFX_偷偷摸摸的脚步声 + 飞船引擎轰然点火！",
      "【结算指令】：解锁 Normal End《Fly Me to the Star》图鉴，弹出结算画面。",
    ],
    lines: [
      line("chief", "smile", "ok 啊 9527！繁星的坐标已经锁死了——趁老猫还没反应过来，咱们把飞船偷走吧！", { scene: 1, beat: "cg", subshot: 1 }),
      line("rookie", "happy", "哎？！真偷啊站长？！那咱波波局的房租谁结啊！", { scene: 1, beat: "cg", subshot: 2 }),
      line("chief", "satisfied", "管他呢！管什么 KPI 有效天，今天全员逃班，飞向无人深空！系好安全带，坐稳咯！", { scene: 1, beat: "cg", subshot: 3 }),
      line("mentor", "pleased", "（无线电里传来无奈的笑声）行了，航线我早就给你们批好离港了。路上记得督促那只猫喝水。", { scene: 1, beat: "cg", subshot: 4 }),
      line("tech", "cheer", "（无线电）水箱我给你们塞满了一整排电解质水！一路顺风啊！", { scene: 1, beat: "cg", subshot: 5 }),
      line("chief", "soft", "（看着窗外流淌的星河，轻声笑道）Fly me to the star——走吧 9527，去看看更远的星星！", { scene: 1, beat: "cg", subshot: 6 }),
    ],
  },
  true: {
    name: "深空炉边花甲粉", kind: "TRUE END", art: ["departure"], sfx: ["cruise", "foil-fold", "simmer"],
    pv: [
      { scene: 1, beat: "pv-1", ending: "true", action: "deep-space-launch", text: "飞船起飞冲入深空", sfx: "cruise" },
      { scene: 1, beat: "pv-2", ending: "true", action: "join-hats", text: "两人同时掏出烧毁的锡纸帽合锅", sfx: "foil-fold" },
      { scene: 1, beat: "pv-3", ending: "true", action: "stove-lit", text: "炉火亮起、花甲粉咕嘟冒泡", sfx: "simmer" },
    ],
    directions: [
      "【表现流程】：短片 PV（飞船起飞冲入深空 → 两人同时掏出烧毁的锡纸帽合锅 → 炉火亮起、花甲粉咕嘟冒泡） → 结局专属 CG（飞船舷窗外星海璀璨，一堆圆滚滚的宇宙猫和羽啾围在炉边分吃热腾腾的花甲粉，亲密温暖） → 结算画面。",
      "【音效】：SFX_飞船平稳巡航声 + 锡纸折成小锅的清脆声 + 汤底咕嘟咕嘟冒泡声。",
      "【动作】：羽啾得意地从外套口袋里掏出一模一样、早就烧得皱巴巴的另一顶损毁锡纸帽。",
      "【系统演出】：两顶损毁的《锡纸帽》在空中合体成一口冒着热气的锡纸花甲粉，飞船小炉子点起暖黄色的火光！",
      "【结算指令】：解锁 True End《深空炉边花甲粉》图鉴，弹出结算画面（画面中还可点击花甲粉互动吃掉）。",
    ],
    lines: [
      line("chief", "normal", "（飞船冲出大气层后，突然盯着你锁死的那格背包笑出声）喂 9527，你这一路少一格槽位，还真把那顶烧坏的锡纸帽揣到终点了啊？", { scene: 1, beat: "cg", subshot: 1 }),
      line("rookie", "happy", "嘿嘿，反正戴着它也听不清你说话，烧就烧了呗！……等等，站长，你口袋里鼓鼓囊囊的是啥？", { scene: 1, beat: "cg", subshot: 2 }),
      line("chief", "soft", "巧了嘛这不是！本公主早就偷偷留着一顶啦！两顶破锡纸帽一扣——不就是现成的锡纸锅嘛！", { scene: 1, beat: "cg", subshot: 3 }),
      line("mentor", "pleased", "我就知道你们俩憋着大招呢。碗筷我带齐了，别光顾着笑，趁热分吧。", { scene: 1, beat: "cg", subshot: 4, action: "stove-lit" }),
      line("tech", "cheer", "哇塞，深空头一锅现炖花甲粉！这波十成甚至九成的划算！", { scene: 1, beat: "cg", subshot: 5 }),
      line("rookie", "happy", "（捧着碗吸溜一口）呜呜呜太香了！在太空里吃花甲粉也太幸福了吧！", { scene: 1, beat: "cg", subshot: 6 }),
      line("chief", "smile", "（脸颊被热气熏得暖红红的，靠在舷窗边看着围成一圈的圆滚滚宇宙猫们）都多吃点啊！不管前面是哪片未知深空，只要我们还在同一个频率上、还能围着同一口锅吃花甲粉——那就一直量子纠缠下去吧！", { scene: 1, beat: "cg", subshot: 7 }),
    ],
    interaction: "clam-noodles",
  },
};
