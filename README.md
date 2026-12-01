# 羽啾 Chu2u 同人游戏

一款免费的羽啾 Chu2u 非官方同人游戏。你是一般路过宇宙猫，今晚轮到你在地球观测所值班。打开 3D 接收机的检修仓，修好设备、追踪窄峰，把录好的底片交给西装前辈。向蓝色技术猫购买补给和改装，留意含水量、San、接收机稳定度与羽啾的三轮查岗。

第 00 关教你合闸、修机、调频和签收，随后进入第 01 至 10 关。游戏有四种结局。每轮观测进度和图鉴保存在当前浏览器。读取对话、打开菜单或离开页面时会暂停生存计时。旧版底片可在信号档案里查看。重开值班保留已发现的信号、插图与结局。

## 主接收机

把频谱游标调进亮区，按住捕获键直到录音完成。失锁时可以在稳频时限内将游标调回亮区。全程可签收 33 路信号，包括羽啾首播、联动、官方投稿和台内录音。打开手机可以重听，直播切片及官方投稿附有 B 站出处。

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

## 音频制作

游戏构建直接使用 `public/assets/radio/` 的成品。重新制作时，在 macOS 上使用 Python、NumPy、SciPy 和支持 `aac_at`、`libmp3lame` 的 FFmpeg。本版使用 Python 3.14.0、NumPy 2.4.1、SciPy 1.17.0 和 FFmpeg 8.0。

从仓库根目录运行 `python3 -m art.score.build_ost` 合成 8 首场景配乐，运行 `python3 -m art.score.process_receiver` 制作接收机与电台的 34 段音频。单独制作一首或一段时，可以在命令末尾加曲目名或录音 ID，例如 `shift` 或 `chu2u-debut-apology`。

## Blender 角色模型

游戏使用 Three.js 的 WebGL 2 渲染器，从 `public/assets/cast/` 加载四个 GLB。观测站与玩家头像复用新人模型的网格与材质，各自控制表情。羽啾的虹膜从上方的紫色过渡到下方的蓝色，三只宇宙猫沿用首播中的无瞳孔眼形。

羽啾有 36 个剧情表情，新人、折影和技术猫各有 12 个。运行游戏后打开 [角色模型](./models/) 即可切换角色、表情、立绘与三维近景。剧本按角色引用稳定的英文 ID，例如新人第一次踏进观测所用 `rookie('curious', 台词)`，羽啾听见走廊里多出第三下敲门声用 `chief('surprise', 台词)`。只调整台词的第一个参数即可同时切换场景面部和对话头像。眨眼和说话口型由运行时叠加。全部 ID 与中文名称可从 `src/expressions.mjs` 的 `expressionLabels` 读取。

在装有 Blender 5.3 的机器上从项目根目录运行以下命令。示例将四个角色写入专用输出目录。生成的 `.blend` 可继续编辑，将对应 GLB 放回网页资源目录即可预览。

```sh
blender --background --factory-startup --python-exit-code 1 --python art/chief/build.py -- ./notes/blender-studio
blender --background --factory-startup --python-exit-code 1 --python art/build-cosmic-cats.py -- ./notes/blender-studio --blend-dir ./notes/blender-studio
```

羽啾的肤色和虹膜纹理原稿在 `art/chief/face.svg` 与 `art/chief/iris.svg`。修改后用带有 CairoSVG 和 Pillow 的 Python 运行 `art/chief/paint-face.py` 生成纹理，然后重建角色。羽啾的眉、眼睑、视线和唇形由 `src/chief-expression-presets.json` 配置，三只猫的双眼和嘴形保存在各自 GLB 的形态键中。

羽啾发型的底发、分片刘海、侧鬓和后发在 `art/chief/hair.py` 构建，`paint-hair.py` 绘制沿发流的银灰纹理。外套面料、内搭、绗缝领、里衬、织带、镍扣和釉面配饰可在 `art/chief/wardrobe.py` 独立调整。用带有 NumPy 和 Pillow 的 Python 运行 `art/chief/weave-maps.py` 可重绘衣料法线、粗糙度和外套印花。印花与织纹使用两套 UV，调整图案时可以保留布料的经纬密度。

从网页实际使用的模型重新生成对话立绘时，在根目录运行以下命令。末尾可以追加要重绘的羽啾表情 ID，或猫的「角色-表情」ID。

```sh
blender --background --factory-startup --python-exit-code 1 --python art/chief/render-portraits.py -- public/assets/cast/chief.glb src/chief-expression-presets.json public/assets/campaign/portraits
blender --background --factory-startup --python-exit-code 1 --python art/render-cat-portraits.py -- public/assets/cast public/assets/campaign/portraits
```

## 局内道具美术

[道具图鉴](./props/) 收录正式剧本列出的 12 件局内道具。锡纸帽可以切换完好、烧毁和煮成锡纸花甲粉的三种形态。派生的[锡纸花甲粉](./props/#clam-noodles)另有独立图鉴入口。可在行囊或技术猫商店打开图鉴，拖动模型查看正背面，也可以切换到单独绘制的透明图标。网页按需加载当前一件模型。道具用途取自剧本，本次接入的是美术图鉴，游戏进度、库存与消费逻辑仍由现行关卡驱动。[正式剧本道具清单](https://docs.google.com/document/d/1JVQ270XhGnxmfcIOcYg68ZFOxmTjnEIXLhj5Ib02lLY/edit) · [策划案道具修订](https://docs.google.com/document/d/1PYmGOgmyPjoJYEJd01hDyNkRAONJdKnj0xUD0LOlAS8/edit)

资源 ID 与形态对应表在 `src/prop-catalog.mjs`，可独立使用的 GLB 和 WebP 分别在 `public/assets/props/models/` 与 `public/assets/props/icons/`。两组 Blender 源码及印刷纹理在 `art/props/`。用 Blender 5.3 在仓库根目录运行以下命令，会得到可编辑的分件工程及嵌入纹理的网页模型。

```sh
blender -b --factory-startup --python-exit-code 1 -P art/props/goods/build.py -- ./notes/prop-rebuild
blender -b --factory-startup --python-exit-code 1 -P art/props/story/build.py -- ./notes/prop-rebuild ./notes/prop-rebuild/blends
```

## 角色与视觉来源

- 羽啾 Chu2u 的角色设定与出道立绘见 [VirtuaReal 官方成员页](https://vrp.moe/zh/talents/chuchu)。蓝绿宇宙猫参考羽啾身旁漂浮的两只猫。[首播资料画面](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=590)
- 桌面窗口与动画参考羽啾首播和日常画面，重新制作为游戏内的开机和换频效果。[首播加载](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=60) · [首播常规画面](https://www.bilibili.com/video/BV1Xnuh6aEuo/?t=448) · [日常直播转场](https://www.bilibili.com/video/BV1n81Mz9EFM/?t=49)
- 3D 角色造型、接收机和场景由本项目制作，插图和角色差分为同人演绎。界面提示音为程序合成。直播录音的来源、剪辑区间和上传者见 [音频清单](src/receiver-clips.mjs)。像素字体 [Silkscreen](https://fonts.google.com/specimen/Silkscreen) 随附 [SIL 开源字体许可](public/fonts/silkscreen-OFL.txt)。
