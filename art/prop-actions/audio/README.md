# 道具使用音效

`cues.json` 使用 24 fps。每项包含总帧数和事件表，每个事件依次保存起始秒数、音色、持续秒数、电平与左右声像。第 1 帧对应 0 秒。

`render.py` 以固定随机种子生成拟音。纸笔、食物、液体、金属箔、继电器和机械盘使用各自的噪声频带、短促接触声和共振；15 条均独立混为 48 kHz 双声道 AAC。两顶锡纸帽合成食物使用 `clam-noodles`，吃粉使用 `eat-clam-noodles`。

冰福的三声以电子音和普通话“冰”重叠，在 0、0.29、0.58 秒触发。公开示例的三连有短促上滑的起音、约 460–475 Hz 的主音和明亮高次谐波。这一版据此独立合成，并按画面拉开三击的间隔。两条视频是参照，首发出处未确认。[梗百科示例](https://www.bilibili.com/video/BV17Eap6GEeW/) · [上行三连二创](https://www.bilibili.com/video/BV1kMa36EEa6/)

普通话语音素材 `bing-cmn.wav` 由 eSpeak NG 的 `cmn` 声线以语速 175、音高 67 合成单字“冰”，是未混音的制作源。安装 eSpeak NG 命令行后可用下列命令重新朗读，也可直接使用随附的 WAV。

```sh
espeak-ng -v cmn -s 175 -p 67 -w art/prop-actions/audio/bing-cmn.wav 冰
```

在仓根运行，需 Python 3.11+、NumPy、SciPy、FFmpeg 和 ffprobe。独立音轨放在制作目录，网页直接播放已混音的 MP4。

```sh
python3 art/prop-actions/audio/render.py notes/prop-actions/audio/aac --stems notes/prop-actions/audio/stems
python3 art/prop-actions/audio/mux.py \
  --video notes/prop-actions/goods/silent --video notes/prop-actions/story/silent \
  --audio notes/prop-actions/audio/aac --output public/assets/prop-actions \
  --receipts notes/prop-actions/audio/mux
```
