import { line } from "./script-tools.mjs";

export default {
  stage: 3, id: "first-review", name: "第一次站长查岗",
  zone: "南侧控制台", frequency: 327, targetMinutes: 4, pay: 120,
  review: { quota: 6, deadline: 160, round: 1, failWater: -29, passReward: "electrolyte", hurryAt: 30 },
  art: ["first-review"],
  repairScene: { scene: 2, highlight: ["power", "relay"] },
  repairs: [
    { bay: "power", name: "馈源罩", kind: "choice", prompt: "罩内结了一层霜，供电和线路自检都正常", steps: ["清掉积霜", "提高供电电压", "重启转台"] },
    { bay: "relay", name: "增益级", kind: "choice", prompt: "输入波形正常，但输出拉到 18 dB 全爆音削平了（合格范围 9–11 dB）", steps: ["降低输出增益", "调高输出增益", "升高罩内气压"] },
  ],
  carriers: [
    { title: "主播能不能用本音唱首歌", position: 0.26, frequency: 327, text: "八月十日午台，本音段的观众弹幕：「羽啾chu2u，你在地球的潜伏任务失败了，请速速返回母星！」", audioId: "chu2u-debut-natural-voice", san: 9, archivesFrom: "first-review.1", danmaku: { count: 27, text: "羽啾chu2u，你在地球的潜伏任务失败了，请速速返回母星！" } },
    { title: "短波监测回执", position: 0.53, frequency: 327.059, text: "覆盖范围很大，台北的钟与观测所相差不到一毫秒。记录员没有找到一个可解释停顿的地面发射源。", audioId: "station-receipt" },
    { title: "太阳风后的静场", position: 0.81, frequency: 327.121, text: "噪声恢复到基准后，停顿的两端还保留着完整的插入点。你给前辈的那张纸上写了：先不要裁。", audioId: "chu2u-marshmallows", san: 4 },
  ],
  beats: [
    {
      id: "first-review-intro", trigger: "arrival", scene: 1, shot: 1,
      image: "first-review", background: "hall-lit", bgm: "observatory-daily", sfx: ["timer", "static"], cast: { rookie: "woozy", mentor: "normal", chief: "normal" },
      directions: [
        "【画面】：切入 CG first-review → 落回 BG_波波局主厅_亮灯（南侧控制台）。羽啾抱着小本本站在工位边，顺手把电子计时器拍在桌上。",
        "【音效】：SFX_计时器滴一声 + 轻微电流底噪 static。",
        "【立绘】：左侧 一般路过宇宙猫｜woozy，中间 惊人的老猫｜normal，右侧 羽啾｜normal。",
      ],
      lines: [
        line("rookie", "woozy", "哎，前辈，我左耳听着像有人在哼歌，右耳怎么还有回声啊？我只开了一路机子呀。"),
        line("mentor", "note", "这班频段混了点掉 San 的杂波，指针发飘很正常。头晕就拿冰福或者夏风精灵压一压，别硬扛。"),
        line("chief", "normal", "ok 啊 9527，热身结束！今天是第一轮正式查岗，160 秒内凑够 6 条签收回执。"),
        line("chief", "annoyed", "我令令令申申申申申：底片得交到老猫手上签了字才算数，捂在自己机台里可不算业绩哦！"),
        line("mentor", "tie", "攒够 6 条就能提前找她核对。拖到定时铃响还没凑齐，就会按当场签收数结算。"),
        line("rookie", "wet", "明白明白！我这就开工！"),
        line("chief", "smile", "行，我去走廊溜达一圈。铃响准时回来收卷，加油哦小宇宙猫～"),
      ],
    },
    {
      id: "first-review-repairs", trigger: "arrival", scene: 2, shot: 2,
      beat: "repair", highlight: ["power", "relay"],
      directions: [
        "【指令】：羽啾退场，场景高亮 POWER 与 RELAY 面板。",
      ],
      lines: [
        line("mentor", "normal", "开机前先把这两块毛病清了，不然调频能给你吵聋。", { highlight: ["power", "relay"] }),
      ],
    },
    {
      id: "first-review-clock", trigger: "work-ready", scene: 2, shot: 2,
      beat: "review-clock", sfx: "clink",
      directions: [
        "【音效】：SFX_检修完成轻响（clink），查岗 160 秒倒计时正式开始。",
      ],
      lines: [],
    },
    {
      id: "review-final-30-seconds", trigger: "review:hurry", scene: 1, shot: 1,
      bgm: "observatory-daily-hurry", beat: "timer",
      directions: [
        "初始 BGM：BGM_观测所日常_轻快 → 倒计时最后 30 秒微加速（查岗失败分支切 BGM：BV12pHq6BEnc）",
      ],
      lines: [],
    },
    {
      id: "natural-voice", trigger: "capture:1", scene: 3, shot: 3,
      beat: "capture", carrier: 1, audioId: "chu2u-debut-natural-voice", waitForAudio: true, sfx: "capture",
      directions: [
        "【指令】：调频面板锁定第 1 路窄峰并完成 QTE 读条 → 【音效】：SFX_捕获成功叮一声 + 轻微掉 San 重影滤镜。",
        "【原声播放】：播放 8 月 10 日午台本音唱歌片段；手机档案同步弹出 27 条观众弹幕齐刷“羽啾chu2u，你在地球的潜伏任务失败了，请速速返回母星！”。",
        "【演出】：原声播完，羽啾刚好从门口探进半个脑袋，撞了个正着。",
        "【交互触发：短对话选项】：",
        "【合流】：羽啾退回走廊，玩家继续调频捕获并向惊人的老猫交片。",
      ],
      lines: [
        line("rookie", "happy", "哇，站长用本音唱歌居然是这个声音！……等等，怎么二十七条弹幕全在喊你潜伏失败、速速返回母星啊？", { beat: "chief-peeks-in" }),
        line("chief", "annoyed", "哎哟我去，怎么连这段都录进来了？！谁说潜伏失败了，我那是……那是战略性暴露身份！"),
        line("mentor", "note", "八月十号的本音回。音频收站长的歌，档案附观众弹幕，交过来我给你按双层归档。"),
        line("tech", "serious", "（从侧仓探头）喂 9527，别光顾着乐啊，刚掉了一截 San，撑不住就来我柜台买块冰福！"),
      ],
      choice: {
        id: "natural-voice", optional: true, prompt: "9527，听完这段本音，你觉得怎么样？",
        speaker: "mentor", pose: "note",
        options: [
          {
            id: "a", text: "本音好普。",
            lines: [
              line("chief", "angry", "……哦？好普是吧？9527，今天这轮查岗，我可要拿放大镜一条一条审咯～", { variant: "a", bgm: "jinrai-song", beat: "ordinary-voice" }),
              line("mentor", "sigh", "（小声）兄弟，自求多福吧，赶紧交片保命。", { variant: "a" }),
            ],
          },
          {
            id: "b", text: "本音好仙！",
            lines: [
              line("chief", "satisfied", "嘿嘿，有眼光！不愧是我招进来的猫——你做猫真的可以！", { variant: "b" }),
              line("mentor", "pleased", "嘴挺甜。趁站长心情好，赶紧把片交过来签收吧。", { variant: "b" }),
            ],
          },
        ],
      },
    },
    {
      id: "monitoring-progress", trigger: "capture:2", scene: 4, shot: 4,
      beat: "capture", carrier: 2, sfx: "capture",
      directions: [
        "【指令】：调频面板锁定第 2 路窄峰并完成 QTE 读条 → 【音效】：SFX_捕获成功叮一声。",
      ],
      lines: [
        line("mentor", "note", "第二路进手机了，赶紧递过来签字。倒计时可不等人，收完下一路基本就稳了。"),
        line("rookie", "wet", "收到！我马上扫最后一路！"),
      ],
    },
    {
      id: "warm-silence", trigger: "capture:3", scene: 5, shot: 5,
      beat: "capture", carrier: 3, audioId: "chu2u-marshmallows", waitForAudio: true,
      directions: [
        "【指令】：调频面板锁定第 3 路窄峰并完成 QTE 读条 → 轻微掉 San（-4）。",
        "【原声播放】：播放 收到鼓励的棉花糖（2026-09-01） 原声片段。",
      ],
      lines: [
        line("rookie", "happy", "呼……刚才脑壳还有点发飘，听见这段棉花糖一下暖回来了。前辈，前面那拍空白先别裁，挺好听的。"),
        line("mentor", "pleased", "行，原样留着。还没交完的底片趁铃响前赶紧递过来。"),
      ],
    },
    {
      id: "first-review-pass", trigger: "review:pass", scene: 6, shot: 6,
      image: "first-review", sfx: "review-bell", beat: "review", variant: "pass", cast: { chief: "satisfied", mentor: "pleased", rookie: "happy" },
      directions: [
        "【音效】：SFX_查岗电子铃响。羽啾推门进场，核对惊人的老猫手上的签收回执。",
        "【画面】：切入 CG first-review。",
        "【立绘】：羽啾｜satisfied、惊人的老猫｜pleased、一般路过宇宙猫｜happy。",
        "【动作】：羽啾从背后摸出一瓶印着她萌版头像的电解质水，塞进你爪子里。",
        "【系统提示】：获得清单 01 号道具 电解质水（偷来的）× 1（若道具槽已满，则触发当场饮用直接回复水分，不新增额外道具）。",
      ],
      lines: [
        line("chief", "satisfied", "数过了，六条全齐！可以可以，9527 没让我白夸嘛！"),
        line("chief", "soft", "喏，奖励你的电解质水！刚从隔壁顺来的，赶紧喝，别第一轮就把自己干巴了。……对了，瓶盖里塞了张小纸条，等会儿自己看啊，才不是夸你呢！", { beat: "give-electrolyte" }),
        line("rookie", "happy", "（偷偷展开纸条）上面写着‘你不止收了声音，还把大家说话的时间一起留下来了’……嘿嘿，谢谢站长！", { beat: "read-bottle-note" }),
        line("mentor", "pleased", "首战告捷。这轮仇恨之书干干净净，盖章通过。"),
      ],
    },
    {
      id: "first-review-fail", trigger: "review:fail", scene: 6, shot: 6,
      beat: "review", variant: "fail", cast: { chief: "angry", mentor: "sigh", rookie: "thirst" }, bgm: "BV12pHq6BEnc", sfx: ["review-bell", "impact", "writing"],
      directions: [
        "【立绘】：羽啾｜angry、惊人的老猫｜sigh、一般路过宇宙猫｜thirst。",
        "【BGM / 演出】：切 BGM：BV12pHq6BEnc（羽啾暴力炸演出）+ 【音效】：SFX_敲头轻响（impact） + SFX_小本本唰唰写字声。",
        "【系统提示】：水分大幅降低（-29）；仇恨之书进度：1 / 3（若此时水分归零则立刻触发中途死亡【脱水！】；未归零则继续下一关）。",
      ],
      lines: [
        line("chief", "angry", "啪！时间到，还差几条没交齐！这一下算提醒，名字我可记进仇恨之书第一格了哦！", { sfx: "impact", beat: "impact" }),
        line("rookie", "thirst", "呜哇……感觉水分瞬间被拍走了一大截……"),
        line("mentor", "sigh", "给你贴个创可贴。记满三轮站长就真不管你了，赶紧喝口水缓一缓，下一轮抓紧点。"),
      ],
    },
    {
      id: "leak-foreshadow", trigger: "close", scene: 7, shot: 7,
      beat: "briefing",
      directions: [
        "【过场指令】：羽啾退场，本关结算完毕，淡出黑屏，切换至 第 04 关｜手忙脚乱的第一次兜底。",
      ],
      lines: [
        line("mentor", "note", "本音和棉花糖那几条都归完档了。第一轮查岗能扛过来，手速比刚入职稳了不少。"),
        line("rookie", "happy", "嘿嘿，刚才差点以为要被站长拍成猫饼呢。"),
        line("chief", "normal", "这班就到这儿吧。对了，我刚从走廊过来，看见冷却水管在渗水，地上晃过好几道水影。"),
        line("chief", "annoyed", "明天上班记得穿防滑的，别一进门就滑成一张猫饼！先撤咯！"),
        line("mentor", "tie", "我那本旧值班笔记还压在机柜边上，老纸遇水容易缩。明天要是真漏大了，记得先护着点。"),
      ],
    },
  ],
};
