const video = (label, bv, query = '') => [label, `https://www.bilibili.com/video/${bv}/${query}`];
const post = (label, id) => [label, `https://www.bilibili.com/opus/${id}`];

export const debutSources = {
  'first-watch.1': [
    video('08-05 初投稿《Os-宇宙人》', 'BV1MGuw6LEYa'),
    post('08-05 首播前的信号站', '1233059014521126932'),
    video('08-06 官方投稿《外星人解读汽车故障灯》', 'BV1Z1M16mEBp'),
    video('故障灯评论：我懂你的小巧思了外星人', 'BV1Z1M16mEBp', '#reply309110323921'),
    video('08-07 完整首播 · 06:03 基站开场', 'BV1tsuh6fER9', '?t=363'),
  ],
  'first-watch.2': [
    video('08-07 完整首播 · 31:34 收尾', 'BV1tsuh6fER9', '?t=1894'),
  ],
  'blue-counter.1': [
    video('08-07 完整首播 · 27:10 观测笔记', 'BV1tsuh6fER9', '?t=1630'),
    post('08-08 羽啾确认解谜成功并征集风景照', '1234116242192728073'),
    video('08-08 官方晚场 · 01:59:40 观众舍不得收台', 'BV1VPuV6nE5c', '?t=7180'),
  ],
  'blue-counter.2': [
    video('08-09 午台回放 · 01:05:08', 'BV1tiu26qEzr', '?t=3908'),
    video('切片下的观众复读', 'BV114uS6gE7q', '#reply309590277169'),
    video('同场 · 23:13 想做小众宝藏直播间', 'BV1tiu26qEzr', '?t=1393'),
    video('同场 · 29:31 FGO 辩论', 'BV1tiu26qEzr', '?t=1771'),
  ],
  'first-review.1': [
    video('08-10 午台回放 · 01:44:49 本音段', 'BV1YPuo6uESK', '?t=6289'),
    ['Danmakus 场次归档', 'https://danmakus.com/live/70890d0f-ee08-4d07-a717-496e36d77b71'],
  ],
  'leak.1': [
    video('08-13 歌杂回 · 01:13:35《不可解》', 'BV1LKgW6XEVU', '?t=4415'),
  ],
  'airwaves.2': [
    video('08-16 四时小路官方回放 · P2 15:15', 'BV1hwbd6nEze', '?p=2&t=915'),
    video('同场高光 · 小松绿的残局', 'BV1rfbQ6REjq'),
    video('残局评论 · 别笑，打得认认真真', 'BV1rfbQ6REjq', '#reply313898477600'),
  ],
  'resonance.4': [
    post('09-02 羽啾说明彩蛋歌曲与风景照出处', '1243427233043841043'),
    video('官方投稿《界隈の動物園》', 'BV163tn6eE9C'),
  ],
};
