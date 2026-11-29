# 长夜频率 · 羽啾 Chu2u 同人游戏

一款免费的羽啾 Chu2u 非官方同人游戏。你是一般路过宇宙猫，今晚轮到你在地球观测所值班。打开 3D 接收机的检修仓，修好设备、追踪窄峰，把录好的底片交给西装前辈。向蓝色技术猫购买补给和改装，留意含水量、San、接收机稳定度与羽啾的三轮查岗。

十关有四种结局。每轮观测进度和图鉴保存在当前浏览器。读取对话、打开菜单或离开页面时会暂停生存计时。旧版底片可在信号档案里查看。重开值班保留已发现的信号、插图与结局。

## 桌角电台

点击小收音机或菜单里的「副电台」。FM 88.0–99.0 是羽啾官方投稿歌单，音频来自公开的 VR287 歌库。摇到特殊数字会听到直播切片，出处可在电台和图鉴里查看。副电台有自己的音量、静音、顺序或随机播放，以及降低人声音量的直播间模式。

## 本地预览

运行 npm 11 兼容的 Node.js 22.12 或更新版本。

```sh
npm ci
npm run dev
npm test
```

`npm run build` 生成 `dist/`，发布使用蛟龙上的构建产物。WebGL 2 无法运行时，主要交互也可从页面操作台完成。

## 角色与视觉来源

- 羽啾 Chu2u 的角色设定与出道立绘见 [VirtuaReal 官方成员页](https://vrp.moe/zh/talents/chuchu)。蓝绿宇宙猫参考羽啾身旁漂浮的两只猫。[首播资料画面](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=590)
- 桌面窗口与动画参考羽啾首播和日常画面，重新制作为游戏内的开机和换频效果。[首播加载](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=60) · [首播常规画面](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=448) · [日常直播转场](https://www.bilibili.com/video/BV1n81Mz9EFM/?t=49)
- 3D 角色造型、接收机和场景由本项目制作，插图和角色差分为同人演绎。剧情电波与界面提示音为程序合成。像素字体 [Silkscreen](https://fonts.google.com/specimen/Silkscreen) 随附 [SIL 开源字体许可](public/fonts/silkscreen-OFL.txt)。
