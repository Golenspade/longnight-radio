# 长夜频率

一款免费的羽啾 chu2u 非官方同人游戏。你是地球第七观测站的值夜员。受宇宙猫折影委托，你要修好接收机，从十个频段里找出一段重复出现的空白。

直接在 3D 场景里点检修仓、转动旋钮和按捕获键。操作台同步提供触屏和键盘控件。启动后可自动守听。离站会补算进度，剧情选择留给玩家决定。十关共有 72 条独立记录，三个决定影响四种结局。通关后可回溯任一个已到达的决定，档案和已发现的结局会保留。

进度保存在当前浏览器。游戏没有账号、广告或收费功能。场景使用 WebGL 2。硬件不支持时仍可使用操作台和档案。

## 本地预览

使用 Node.js 22.12 或更新版本。

```sh
npm ci
npm run dev
```

`npm test` 验证事件数、分支、回溯和离站规则。`npm run build` 生成 `dist/`。发布用的静态产物由蛟龙构建，GitHub Pages 直接托管。

## 参考与素材

- 羽啾 chu2u 的角色设定与出道立绘见 [VirtuaReal 官方成员页](https://vrp.moe/zh/talents/chuchu)。
- 蓝绿宇宙猫参考羽啾身旁漂浮的两只猫。左下角头像由游戏中的同一套 3D 模型渲染。折影和蓝猫的领结是本作演绎。[首播资料画面 09:50](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=590)
- 播出画面的桌面窗口参考首播加载和日常视图。开场使用本作的逐格进度条和斜切，切频使用蓝绿宇宙猫的浮出短场。[首播加载 01:00](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=60) · [首播常规画面 07:28](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=448) · [日常直播转场 00:49](https://www.bilibili.com/video/BV1n81Mz9EFM/?t=49)
- 3D 角色、接收机和场景由本项目制作。天幕与观测底片使用生成式图像，电波音效为实时合成。像素字体 [Silkscreen](https://fonts.google.com/specimen/Silkscreen) 随附 [SIL 开源字体许可](public/fonts/silkscreen-OFL.txt)。
