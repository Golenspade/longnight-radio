(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`longnight-radio:side-radio:v1`,t=(e,t=0,n=100)=>Math.max(t,Math.min(n,e));function n(e){return(e/10).toFixed(1)}function r(e,t){let n=String(e).trim().replace(/^FM\s*/i,``),r=t.find(e=>e.frequency===n);if(r)return Number(r.frequency);if(!/^\d{1,3}(?:\.\d)?$/.test(n))return null;let i=Math.round(Number(n)*10);return i>=0&&i<=1600?i:null}function i(e,t){let n=t.find(t=>Number(t.frequency)===e);return n?{type:`clip`,clip:n}:{type:e>=880&&e<=990?`music`:`static`}}function a(e){return e.startsWith(`https://media.vr287.com/media-store/audio/`)?`https://vr287.com/media-store/audio/${e.slice(42)}`:null}function o(e,{muted:n,stream:r,tense:i,type:a}){return n?0:t(e)/100*(i?.24:1)*(r?a===`music`?.24:.55:1)}function s(e,t,n,r,i=Math.random){return t<2?0:r&&n>0?(e+1+Math.floor(i()*(t-1)))%t:(e+n+t)%t}function c(n){try{let r=JSON.parse(n.getItem(e)),i=Number.isInteger(r?.frequency)?r.frequency:880;return{volume:Number.isFinite(r?.volume)?t(r.volume):42,muted:r?.muted===!0,stream:r?.stream===!0,shuffle:r?.shuffle===!0,frequency:t(i,0,1600)}}catch{return{volume:42,muted:!1,stream:!1,shuffle:!1,frequency:880}}}function l({root:t,songs:l,clips:u,assetBase:d,onClip:f}){let p=e=>t.getElementById(e),m=p(`side-radio`),h=p(`radio-open`),g=p(`radio-audio`),_=p(`radio-dial`),v=p(`radio-input`),y;try{y=window.localStorage}catch{y=void 0}let b=c(y),x=!1,S=!1,C=0,w=i(b.frequency,u),T=null,E=!1,D=-1,O=0,k,A=!1,j=0,M,N,P,F,I,ee=``,te=``,ne=``;function re(){try{y?.setItem(e,JSON.stringify(b))}catch{}}function L(){return o(b.volume,{...b,tense:S,type:w.type})}function ie(){F&&P?(F.gain.setTargetAtTime(L(),P.currentTime,.07),g.volume=1):g.volume=L(),g.muted=b.muted||b.volume===0,I&&P&&I.gain.setTargetAtTime(L()*.13,P.currentTime,.04)}function R(e){e!==S&&(S=e,ie())}function z(e=m.hidden){m.hidden=!e,h.setAttribute(`aria-expanded`,String(e)),e?p(`radio-power`).focus({preventScroll:!0}):h.focus({preventScroll:!0})}function B(){let e=n(b.frequency);_.value=b.frequency,_.setAttribute(`aria-valuetext`,`FM ${e}`),p(`radio-frequency-screen`).textContent=`FM ${e}`,m.dataset.power=String(x),p(`radio-power`).setAttribute(`aria-pressed`,String(x)),p(`radio-power`).textContent=x?`关机`:`开机`,p(`radio-title-line`).textContent=x?ee:`关机`;let t=p(`radio-source`);t.hidden=!x||!ne,ne&&(t.href=ne),p(`radio-mute`).setAttribute(`aria-pressed`,String(b.muted)),p(`radio-mute`).textContent=b.muted?`取消静音`:`静音`,p(`radio-order`).setAttribute(`aria-pressed`,String(b.shuffle)),p(`radio-order`).textContent=b.shuffle?`随机`:`顺序`,p(`radio-stream`).setAttribute(`aria-pressed`,String(b.stream)),p(`radio-volume`).value=b.volume,p(`radio-volume-label`).textContent=`${b.volume}%`,p(`radio-help`).textContent=te||`FM 88.0–99.0 播官方歌曲。也可以输入纸条上的数字。`}function ae(){clearTimeout(M),clearTimeout(N),clearTimeout(k),O+=1,A=!1,j+=1,g.pause(),T=null,E=!1}function oe(){let e=window.AudioContext||window.webkitAudioContext;if(e)try{if(!P&&(P=new e,!g.src)){let e=P.createMediaElementSource(g);F=P.createGain(),F.gain.value=L(),e.connect(F).connect(P.destination)}P.state===`suspended`&&P.resume().catch(()=>{})}catch{}}function se(e){if(P?.state!==`running`||L()===0)return;let t=P.currentTime,n=e?.5:.62,r=P.createBuffer(1,Math.ceil(P.sampleRate*n),P.sampleRate),i=r.getChannelData(0),a=.1;for(let e=0;e<i.length;e+=1)a=(a+Math.random()*.022-.011)*.99,i[e]=(Math.random()*2-1)*.45+a;let o=P.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1450;let s=P.createGain();I=s,s.gain.setValueAtTime(L()*.13,t),s.gain.exponentialRampToValueAtTime(1e-4,t+n);let c=P.createBufferSource();c.buffer=r,c.connect(o).connect(s).connect(P.destination),c.start(t);let l=P.createOscillator();l.frequency.setValueAtTime(214,t),l.frequency.exponentialRampToValueAtTime(63,t+.057),l.connect(s),l.start(t),l.stop(t+.058),c.onended=()=>{I===s&&(I=null),c.disconnect(),l.disconnect(),o.disconnect(),s.disconnect()}}function ce(e){let t=typeof e.src==`string`?e.src:``;return/^https:\/\//.test(t)?t:t?new URL(t,new URL(d,location.href)).href:``}function le(){if(!x||w.type!==`music`||A||!T)return!1;let e=a(T.src);if(!e)return!1;A=!0;let t=g.currentTime,n=O+1;return t>.2&&g.addEventListener(`loadedmetadata`,()=>{n===O&&Number.isFinite(g.duration)&&(g.currentTime=Math.min(t,Math.max(0,g.duration-.2)))},{once:!0}),de(T,j,e),!0}function ue(){clearTimeout(k),le()||(E=!0,te=`音频暂未接通。可切换曲目，或从出处收听。`,B())}function de(e,t=j,n=null){if(!x||t!==j||!e)return;let r=n??ce(e);if(!r){E=!0,te=`此频道暂未接入音频。`,B();return}let i=++O;clearTimeout(k),T=e,E=!1,ee=e.title,ne=e.source,g.crossOrigin=`anonymous`,g.src=r,ie(),B(),w.type===`music`&&a(e.src)&&!n&&(k=setTimeout(()=>{i===O&&g.currentTime===0&&le()},4500)),g.play().catch(e=>{e.name!==`AbortError`&&t===j&&i===O&&x&&ue()})}function fe(){N=setTimeout(()=>{x&&w.type===`static`&&(t.hidden||se(!1),fe())},13e3+Math.random()*6500)}function pe({soft:e=!1}={}){if(ae(),w=i(b.frequency,u),ne=``,ee=x?`正在搜索`:`关机`,te=``,x){if(w.type===`music`)ee=l.length?l[C].title:`暂无曲目`,de(l[C]);else if(w.type===`clip`){ee=`正在接入切片…`,ne=w.clip.source;let e=j;se(!0),M=setTimeout(()=>de(w.clip,e),500)}else ee=`空频道 / 沙沙声`,e||se(!1),fe()}B(),re()}function me(e){e==null?(te=`输入 FM 数字，如 88.0，或纸条上的数字。`,B()):(oe(),b.frequency=e,v.value=n(e),pe())}function he(e){l.length&&(C=s(C,l.length,e,b.shuffle),i(b.frequency,u).type!==`music`&&(b.frequency=880),v.value=n(b.frequency),x||(x=!0,oe()),pe({soft:!0}))}return h.addEventListener(`click`,()=>z()),p(`radio-close`).addEventListener(`click`,()=>z(!1)),p(`radio-power`).addEventListener(`click`,()=>{oe(),x=!x,pe()}),p(`radio-mute`).addEventListener(`click`,()=>{b.muted=!b.muted,ie(),B(),re()}),p(`radio-prev`).addEventListener(`click`,()=>he(-1)),p(`radio-next`).addEventListener(`click`,()=>he(1)),p(`radio-order`).addEventListener(`click`,()=>{b.shuffle=!b.shuffle,B(),re()}),p(`radio-stream`).addEventListener(`click`,()=>{b.stream=!b.stream,ie(),B(),re()}),p(`radio-volume`).addEventListener(`input`,e=>{b.volume=Number(e.currentTarget.value),ie(),p(`radio-volume-label`).textContent=`${b.volume}%`,re()}),p(`radio-entry`).addEventListener(`submit`,e=>{e.preventDefault(),me(r(v.value,u))}),p(`radio-music`).addEventListener(`click`,()=>me(880)),_.addEventListener(`input`,()=>{v.value=n(Number(_.value)),p(`radio-frequency-screen`).textContent=`FM ${v.value}`,_.setAttribute(`aria-valuetext`,`FM ${v.value}`)}),_.addEventListener(`change`,()=>me(Number(_.value))),g.addEventListener(`playing`,()=>{clearTimeout(k),x&&w.type===`clip`&&T?.id===w.clip.id&&D!==j&&(D=j,w.clip.frequency===`287`&&(te=`接收提示：前辈的归档笔记藏着另一段频率。`),w.clip.frequency===`0417`&&(te=`归档提示：下一班抄这组数字时，记得保留开头的零。`),B(),f(w.clip))}),g.addEventListener(`ended`,()=>{x&&!E&&(w.type===`music`&&he(1),w.type===`clip`&&(te=`切片播放完毕。重新调到这一频率可再听。`,B()))}),g.addEventListener(`error`,()=>{x&&T&&ue()}),v.value=n(b.frequency),B(),ie(),{show:z,setMix:R,powered:()=>x,frequency:()=>n(b.frequency)}}var u=[{id:`chu2u-official-BV1vyeP6tEqj`,title:`住在天狼星的那个人`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1vyeP6tEqj/c1d48fa5f9848f69bc1b3c0babe6674bd8849e3762d13a0ba0fa318004a6ae06.m4a`,source:`https://www.bilibili.com/video/BV1vyeP6tEqj/?p=1&t=0`},{id:`chu2u-official-BV163tn6eE9C`,title:`界隈の動物園`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV163tn6eE9C/19f9028c9ee49127cb180d88e7b3f075174a0d910153ab886e6241738127f76c.m4a`,source:`https://www.bilibili.com/video/BV163tn6eE9C/?p=1&t=0`},{id:`chu2u-official-BV1m8uH6eEbs`,title:`以上，是从n次观测地发送回来的。`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1m8uH6eEbs/a365d1e5eae1b1a817b4123bb9b8a0fe53f74f5fe0eaaf6f35b6368e918e0562.m4a`,source:`https://www.bilibili.com/video/BV1m8uH6eEbs/?p=1&t=0`},{id:`chu2u-official-BV1MGuw6LEYa`,title:`Os-宇宙人`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1MGuw6LEYa/24bec046925fcebd0ea5cea60f5d32f51c640ca21f96d36c1a96698feed9d980.m4a`,source:`https://www.bilibili.com/video/BV1MGuw6LEYa/?p=1&t=0`},{id:`chu2u-official-BV1pGpv6hEnN`,title:`羽爱💜🤍💚`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1pGpv6hEnN/dcc623c91323ab1ddb4c240763e319c44678eb606e4c3c32f932d90119f41569.m4a`,source:`https://www.bilibili.com/video/BV1pGpv6hEnN/?p=1&t=0`},{id:`chu2u-official-BV1xYs86bEsc`,title:`君の神様になりたい。`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1xYs86bEsc/433b0b1ff4f56c1e59f093e3a1219a72083dee4d4136200a6da209e82fcd6b58.m4a`,source:`https://www.bilibili.com/video/BV1xYs86bEsc/?p=1&t=0`},{id:`chu2u-official-BV1cHa66AEHA`,title:`我是一个尼古丁过敏的帅哥`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1cHa66AEHA/36fb9a904b06e0231e424e538dc2992c75c094bb00d1d498359e014e320aaf04.m4a`,source:`https://www.bilibili.com/video/BV1cHa66AEHA/?p=1&t=0`},{id:`chu2u-official-BV1FPWd6HETZ`,title:`INTERNET OVERDOSE`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1FPWd6HETZ/c8bb612d611d6c72cfe89bd7cc0ffb0ccb222dcb046610752086bb91391ea998.m4a`,source:`https://www.bilibili.com/video/BV1FPWd6HETZ/?p=1&t=0`},{id:`chu2u-official-BV1U1no6hEcV`,title:`当V后醒来`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1U1no6hEcV/fa5c0676714eb0e0511618e38f70d78816705908adb440780064081e2bcd4195.m4a`,source:`https://www.bilibili.com/video/BV1U1no6hEcV/?p=1&t=0`},{id:`chu2u-official-BV1oZWq6hE29`,title:`人生处处是美梦 / 人生は夢だらけ`,src:`https://media.vr287.com/media-store/audio/chu2u-official-BV1oZWq6hE29/795baf50964a87d5d0eb66c16d0f608aa28a36df412db42b56de73eb9c5b5b6e.m4a`,source:`https://www.bilibili.com/video/BV1oZWq6hE29/?p=1&t=0`}],d=[{id:`chu2u-debut`,frequency:`287`,title:`首播信号接通`,src:`assets/radio/chu2u-287-debut.mp3`,source:`https://www.bilibili.com/video/BV1Xnuh6aEuo/?p=1&t=453`,description:`在首播自我介绍里，羽啾说很高兴接收到大家的电波。`},{id:`chu2u-marshmallows`,frequency:`0417`,title:`收到鼓励的棉花糖`,src:`assets/radio/chu2u-0417-marshmallows.mp3`,source:`https://www.bilibili.com/video/BV1Bnt36iEww/?p=1&t=0`,description:`羽啾说起收到的匿名来信，聊到那些发自内心的鼓励让她很开心。`,bonus:5},{id:`chu2u-radio-forgiveness`,frequency:`031`,title:`宇宙神会原谅你`,src:`assets/radio/chu2u-031-radio.mp3`,source:`https://www.bilibili.com/video/BV1TJeB6CEi1/?p=1&t=21`,description:`听众开玩笑说自己有罪，羽啾用宇宙电台的口吻接住了梗。`}],f=[{id:`flask`,name:`防漏水陶瓷水壶`,chapter:2,price:100,effect:`含水量自然衰减降低 30%。`,flavor:`连我把柜子倒过来都没漏。柜子赔过了。`},{id:`knob`,name:`镀金调频旋钮`,chapter:2,price:120,effect:`调频和数字波段的锁定区间扩大。`,flavor:`轻拧，手感好到会以为这台机器没被借出去过。`},{id:`headphones`,name:`猫耳降噪监听耳机`,chapter:4,price:140,effect:`异常信号与磁暴造成的理智损耗减半。`,flavor:`过滤宇宙杂音。羽啾敲门那一下始终过滤不掉。`},{id:`turbine`,name:`过载散热涡轮`,chapter:5,price:160,effect:`稳定度上限提升至 115%，减轻过载及磁暴损伤。`,flavor:`废船退下来的，支架是我今天新焊的。`},{id:`antenna`,name:`全频段增幅天线`,chapter:6,price:180,effect:`交信号多得 30% 星币，频谱标出奇异波段。`,flavor:`屋顶安装费我出了。隔壁星系送餐费不归我。`},{id:`decoder`,name:`深空密钥解码器`,chapter:7,price:160,effect:`完整录下第八关奇异电波所需。`,flavor:`装上以后，烧水声真的会变成一行能读的句子。`},{id:`compass`,name:`镇店之宝 · 星海罗盘核心`,chapter:9,price:160,effect:`买齐七件限量商品后，激活满配金色共振。`,flavor:`这一件压在柜台最底下，写着“等他们找到路”。`}],p=[{id:`water`,name:`观测所自来水`,price:30,effect:`含水量 +25%`,flavor:`有股铁锈味，喝完能从纸片涨回一颗猫。`},{id:`isotonic`,name:`宇宙猫电解质特饮`,price:60,effect:`含水量 +55%，本关调频更稳`,flavor:`蓝色粉末用力一摇，水壶上也鼓出两个小耳朵。`},{id:`mint`,name:`猫薄荷镇静喷雾`,price:50,effect:`San +35%`,flavor:`耳机边上喷一点，低语能听成很远的轻音乐。`},{id:`coffee`,name:`前辈同款黑咖啡`,price:45,effect:`San +20%，本关调频加快，含水量 −5%`,flavor:`看前辈喝时很淡定，轮到自己才知道有多苦。`},{id:`tape`,name:`万能银色电工胶带`,price:40,effect:`稳定度 +30%`,flavor:`技术猫说宇宙级故障分成能用胶带和要用两卷两类。`}],m=[{id:`ice`,name:`羽啾的冰镇矿泉水`,effect:`含水量 +50%`,flavor:`瓶盖里有张便签。慢慢喝，下一轮我还等你。`},{id:`notes`,name:`前辈的旧调频笔记`,effect:`开放奇异信号特征图谱`}],h=[{id:`dispatch`,code:`287`,chapter:2,source:`外送电波的频道号`,clue:`订单先报频道，再报地址。请记开头的三位数。`},{id:`page`,code:`0417`,chapter:4,source:`前辈笔记的归档号`,clue:`纸角四位编号是 0417，首位零也要写上。`},{id:`rerun`,code:`031`,chapter:5,source:`串台深夜节目编号`,clue:`返场节目留了一块三位号码牌，前面的零不能省。`},{id:`storm`,code:`1420`,chapter:7,source:`磁暴波形落下的数字`,clue:`峰值回落时，示波器沿边缘留下四位数字。`}],g=(e,t,n)=>({speaker:`mentor`,pose:e,text:t,cue:n}),_=(e,t,n)=>({speaker:`chief`,pose:e,text:t,cue:n}),v=(e,t,n)=>({speaker:`tech`,pose:e,text:t,cue:n}),y=(e,t,n)=>({speaker:`rookie`,pose:e,text:t,cue:n}),b=(e,t,n,r={})=>({title:e,position:t,text:n,...r}),x=(e,t,n,r)=>({name:e,kind:t,prompt:n,steps:r}),S=[{id:`first-watch`,name:`入职第一天：别变成一张皮`,zone:`地球观测所`,frequency:137.5,targetMinutes:4,pay:108,art:[`opening`],intro:[y(`wet`,`这就是地球观测所？怎么有股泡面混着机油的味道。`,`static`),g(`normal`,`欢迎入职，一般路过的新人。签在胸牌旁边，叫我前辈就行。`),g(`tie`,`规矩很简单。修好这台机器，调频抓信号，录完交给我。`),g(`sigh`,`记得补水。水分一干，就会变成墙角那张颇具艺术感的猫皮。`),_(`annoyed`,`新来的宇宙猫到了？正好，别愣着，抄一下这轮信号指标。`,`door`),_(`normal`,`我是站长羽啾。按时交不上来，我就亲自来工位督促你。`)],interludes:[{after:1,lines:[y(`listen`,`频谱刚才顶起来一下，跟着平下去，接收台也响了一声。`),y(`listen`,`底片已经存好了吗？我现在可以把这张拿给你看吗？`),g(`note`,`可以。先看底片上的收听时刻，再听信号是哪里来的。`),g(`note`,`只要交到前辈这里签收，验收就进当轮回执。`),g(`note`,`别把录音又拿回去重录，那两秒提前量是真收到的。`),y(`wet`,`有人在信号开头说今天湿度够。那是卫星对我们说，还是地面的人对卫星说？`),g(`pleased`,`天气台向所有接得到的人报告。你把话从空中捡回来，归属仍写原台。`),g(`pleased`,`以后收到说不清的，先写「来源待查」，不必急着替别人签名。`),_(`satisfied`,`我听见正常开机的声音了。机壳咔嗒之后还会多轻响一次，`),_(`satisfied`,`那个是台面脚垫落回去了。我从走廊能分得出。`),g(`tie`,`剩下那路叫授时信标。打个比方，天气台说「这里开始下雨」，`),g(`tie`,`信标只说「此刻」。两个字少了一个，外站可能就把录音对到另一夜。`),y(`listen`,`那我用下一路的节拍对钟，去掉刚才自己心里数的一拍。表针已经稳了，走吧。`)]}],outro:[g(`pleased`,`第一束信号验过了，那颗天气卫星三年前就开始这样播。`),g(`pleased`,`每次过境都提前两秒报平安。你把两秒也留了下来。`),_(`satisfied`,`第一笔星币已经到账，隔壁蓝色那位马上要来问你缺什么。`),_(`satisfied`,`他说你缺一百样装备？先听报价，再想想自己用不用。`),y(`wet`,`墨水还没干。两个呼号、半张空验收单，这就算写满一班了吗？`),g(`normal`,`空处留给交接。我通常写清今晚修过什么、哪颗螺丝有问题。`),g(`normal`,`下个人就不用把同一颗拧三遍。你写右下角发涩就够了。`),_(`smile`,`门外那套旧表是给换班用的。把你的第一张回执塞进去，`),_(`smile`,`明早有人打开柜子会看见「此台已通电」。今晚只这一行也够让我睡踏实。`),y(`happy`,`我写了右下角很涩，还写了我顺利值班，没变成一张皮。`),y(`happy`,`没想到表上只有一个备注栏，我得把第二句写得小些。`),g(`sigh`,`写清楚就行。等你习惯，今夜这些也会变成台站里传的闲话。`),g(`sigh`,`也许有只新猫听过，在外头等很久才敢敲我这道门。`),g(`tie`,`窗边再看一眼。那颗先报平安的卫星刚转过去，`),g(`tie`,`观测所最后一扇灯已经关上了。你的桌灯接下来还得亮一会儿。`)],repairs:[x(`屏蔽压板`,`screw`,`从左上起手，再拧紧右下那颗对角螺丝。`,[`左上`,`右下`]),x(`供电接线仓`,`wire`,`把标识相同的导线接入插口，接完两路再通电。`,[`电源 → PWR`,`回线 → GND`])],carriers:[b(`天气卫星的第一声`,.44,`符号表只写了雨，预报员又在频谱边写了「夜里多云」。两秒提前量用铅笔圈过。今天你是第一只收到它的猫。`),b(`远处的授时信标`,.73,`短音每五拍换一次边。新人试卷上印的是四拍，台站真的是五拍。前辈把试卷丢进抽屉，决定留档案。`)]},{id:`blue-counter`,name:`蓝色猫的百货摊`,zone:`侧仓二号柜台`,frequency:432.1,targetMinutes:4,pay:114,art:[`counter`],intro:[g(`note`,`我带你绕一下侧仓。这屋原本是放备用线的，`),g(`note`,`后来备用线学会了收钱。盒子上有价签的东西不要往主机里插。`),v(`sales`,`欢迎光临！墙上这只表只负责看着贵，水壶和旋钮是真的好用。`),v(`sales`,`水壶减缓失水，旋钮稳频。先保命或先升级，你自己挑。`),y(`listen`,`你自己装了两层货架，为什么还说没有地方放一个饮水机？`),v(`smug`,`上一班把一瓶水放进你的补给栏。以后发现广播说了一串不像频率的数字，`),v(`smug`,`就往纸上抄。基地的文件柜不能按声音搜，按编号可以。`),g(`normal`,`这个波段有个知名慢性故障：你问它哪里出问题，`),g(`normal`,`它给你回一份外卖单。把能用的常规信号交来，杂波里的编号你自己留。`),v(`count`,`水和电工胶带这些常有，补货箱每天都过来。`),v(`count`,`贴红边的限量件每样只一件，你买了我就跟你去装，东西不用塞在猫身上。`),y(`thirst`,`如果我把大半个月工资换成水，签字是不是还能打折？`),v(`sales`,`发票我送你。站长以前让我印《需要赊账请先找站长》，你猜哪儿找得着她？`),v(`sales`,`喝水这件事倒好商量，暂时缺钱先算算手里有多少待交的底片。`),g(`note`,`柜台付款之后，普通补给要从自己的补给栏拿出来用。`),g(`note`,`留一瓶在水壶里，别等表红了才翻柜子。那套旧授时钟在机台上，先去对好。`),v(`smug`,`新品叫高级安静。其实是我把泡沫纸折成方形，塞进了箱子。`),v(`smug`,`这盒就不卖给你了，留着给过一会儿催我降价的人听。`),y(`wet`,`你如果有一天不在这里，这堆东西要找哪只猫签收？`),y(`wet`,`我刚才在墙角看见一个装灯的箱子，箱顶留着三个人的名字。`),v(`serious`,`柜台平时没锁。真要不在了你把需要的东西取走，`),v(`serious`,`回执登记多少就多少。现在我在，这句话不能用来当优惠券。`)],interludes:[{after:1,lines:[y(`listen`,`月面送来两段一样的短音。第一段像有人贴着我的脸说。`),y(`listen`,`第二段听上去远得多，像忽然有人从玻璃另一侧敲门。`),v(`repair`,`一段直达，一段从月面绕回来。先测出这两段的距离差。`),v(`repair`,`有了差就知道这钟慢了几格。只看一轮，别把回声重复计算。`),g(`note`,`我们以前光记那句问候，重放时就听不出哪个方向先响。`),g(`note`,`今晚你记清了方向和时刻，为这点差别多坐一分钟也值。`),y(`wet`,`那我在记录里叫它远声，把直达那份纸单独夹在左边。`),y(`wet`,`以后如果有谁把自己的回声当别人，我就拿这两张对照。`)]},{after:2,lines:[v(`smug`,`那单快递说包裹压扁了？我订的是给猫用的泡泡袋，`),v(`smug`,`有猫在上面睡着了，它们就负责从平台瘪着出库。`),y(`listen`,`客服读单子先读频道，尾音像后面还有地址。`),y(`listen`,`这个频谱里一共两种窄峰，另一种也会报数字吗？`),g(`normal`,`继续找，你会听懂这个频道的习惯。谁先听到的谁留便签，`),g(`normal`,`暂时别抄到待交盘上。另一个到货回执要照正常流程验收。`),v(`count`,`我给你一张空价签抄，背面没印价格，抄过了自己保管。`),v(`count`,`我们以前就用这种纸，角折起来以后，编号不容易磨掉。`)]}],outro:[v(`count`,`两个中继用了同一条回路，笑话先到了，账单还绕着月球呢。`),v(`count`,`找到单独的外送频道就把它另记，别让账单混进我们自己的底片。`),g(`sigh`,`把到账那页贴好。查岗的时候看提交回执，不认写在机器上的便签。`),y(`wet`,`你刚才拿纸杯给我量了半杯，箱里却装着整瓶水。之前做值班的人怕不够喝吗？`),v(`serious`,`他怕临走前交接太忙，把自己想说的那半句忘在这里。`),v(`serious`,`后来就贴了两张纸，一张说喝半杯试试，一张写喝完自己去续。`),g(`normal`,`你要是遇见他，可以说杯子还在。杯子边上看起来像划痕的几个点，`),g(`normal`,`是我们那时用记事板戳的。下次把新便签也戳那儿。`),y(`listen`,`知道了。一个用来留收据，一个用来留下一班能找到的东西。`),y(`listen`,`我刚才还以为柜台后头摆那么多空罐子都是要卖的。`),v(`smug`,`那些真要卖。工程牌的，不带教程，能砍价。`),v(`smug`,`等你从查岗回来，我就把这个价格再报一遍。`)],repairs:[x(`授时钟`,`choice`,`两只钟同时启动。本站授时钟比标准钟多走了三格，先校正走速。`,[`降慢授时钟`,`加快授时钟`,`保持走速`])],carriers:[b(`月面折回信`,.31,`月亮没说话，这是东岸台的声音多走了很长的一程。接收纸上同一句问候完整回来，末尾的咳嗽也在。`),b(`压扁包裹售后`,.58,`您所订的引力垫已被投递至第二拉格朗日点。如果开包时房间忽然变小，建议把说明书留在门外。`),b(`迟到的到货回执`,.79,`空白那一栏并非无人签收，机器人无法判断收件猫是在举爪还是已经摊成一张纸。`),b(`287 外送台`,.16,`「这里是 287。饭到了，猫还在吗？」单子上少的是门牌号。节目里念出的频道编号格外清楚。`,{clue:`dispatch`})]},{id:`first-review`,name:`第一次站长查岗`,zone:`南侧控制台`,frequency:327,targetMinutes:4,pay:120,review:{quota:6,deadline:160},art:[`first-review`],intro:[y(`woozy`,`耳机里有只猫在念会议纪要。我把耳机摘了，它还是念到第三条。`),g(`note`,`异常信号会掉 San，表针到低区会开始漂。`),g(`note`,`别和它较劲，猫薄荷或咖啡能拉一把。今天这盘录音别长听，听清开头就断。`),_(`normal`,`回来查这一轮回执。六条，交前辈签收，每张都算数。`),_(`normal`,`先进来的同事熟一点。不急，你能录完，也能来得及交出去。`),g(`normal`,`达标后可以主动结算。要是一直没结，定时铃会算这一轮。`),g(`normal`,`铃响那一刻，我手里的回执才算数，机台里的不会自己过来。`),_(`normal`,`墙上这排灯每亮一格就是一张签过的单。单子晚交也能收，查岗时看快照。`),_(`normal`,`接收报告觉得有疑问，可以扣在手里查清，表上会如实留下那一格。`),y(`woozy`,`我以为听见门外脚步了。它和我上次路过这儿的脚步特别像，`),y(`woozy`,`左脚响一下，右脚响两下。我本来以为是老地板卷边。`),g(`sigh`,`来来回回没有人。你可以请我念现在这行数，再念刚才那张单。`,`static`),g(`sigh`,`要是两个声音能告诉你同一件事，就先信手里这个。`),_(`annoyed`,`有人以前笔录写「站长一直在说话」。我让他把「一直」划掉，`),_(`annoyed`,`他把我的名字也划了。今天你们谁听着不舒服，当班原片一并交给我。`),y(`listen`,`测到它的地方，比天气台要靠频谱左边一点。`),y(`listen`,`每往这边拧，那个声音就像从一台机器挪到另一台机器上。`),g(`note`,`能辨出这点就先留底片。原始底噪和人说到一半的地方照样收。`),g(`note`,`耳朵发晕先去补给，抢一张回执不值得丢了整场。`)],interludes:[{after:1,lines:[y(`woozy`,`我还没写完这个句号，录音里怎么先响了一声笔落？`),g(`shock`,`刚才真正搁下笔的是我。你自己说一件此刻正在做的事，对着你的手。`),g(`shock`,`要是不知道接下来该听哪边，先听离你最近的东西。`),y(`thirst`,`我在把水瓶盖扣上。声音很小，录得进去吗？`),g(`normal`,`录得进去。别混入刚才的电波，把乱响的地方另做标记。`),v(`serious`,`试着喷一口猫薄荷，别对着屏幕。你先看状态表，`),v(`serious`,`再决定接着听还是缓一缓。仓库里还有备用耳机，我们以后会用到。`)]},{after:2,lines:[_(`normal`,`我刚敲两下。走廊里有个声跟在后面，硬是敲了第三下。`),_(`normal`,`我站在门口问，发声的没动静，非等我回头再问才答。`),g(`note`,`第三下也许是回声。我刚收了一份外站标准线，可以用来检验。`),g(`note`,`把这批已收到的信号交来，听完第三路再去想它为什么等。`),y(`listen`,`那回执先去你手上。我不想下次整理只剩几张编号，猜不到是哪次敲过门。`),_(`annoyed`,`电子铃走完我会查。分数确实重要，有事也可以叫我。`),_(`annoyed`,`刚才你说的两下我记住了，那一次真的停在第二声。`)]}],outro:[g(`sigh`,`碎碎念收好了。偏偏每次念到第五条就会停，`),g(`sigh`,`停顿的长度连跨台都一样。只看强度表，没人会留那么一小截空白。`),y(`listen`,`那我留着。要是它连自己忘词的地方都记得，那不是会议纪要。`),_(`soft`,`我签完字才敢重放那份录音。这个声音像旧通知里的念法，`),_(`soft`,`中间也会停下来等猫反应。发通知的我知道，台站里一只这样的也不剩。`),y(`wet`,`会不会那些走开的人都还记着怎么回来？我不指望它认识我。`),y(`wet`,`可要是它知道我们这儿隔着几扇门，我想给它留准确的路标。`),g(`note`,`手札夹在接收记录边缘。你负责记原文，我负责记谁进过这间房。`),g(`note`,`哪天真发现原来这声来自门里，也能把责任写清楚。`),_(`normal`,`这班先到这里。冷却回水流得快，我看见地上晃过三道水影。`),_(`normal`,`把你的小心思收进抽屉。下一班碰到水，先换好防滑鞋。`),g(`tie`,`值班笔记有一处折角，等合适的时候给你看。`),g(`tie`,`之前修过的猫都留了几页，旧纸遇水会缩，小心抓。`)],repairs:[x(`馈源罩`,`choice`,`罩内温度低于冰点，有明显积霜。供电和线路自检正常。`,[`清掉积霜`,`提高供电电压`,`重启转台`]),x(`增益级`,`choice`,`输入形状正常，输出 18 dB 且削平。合格范围 9–11 dB。`,[`降低输出增益`,`调高输出增益`,`升高罩内气压`])],carriers:[b(`没有第三个人的早会`,.26,`频道里有两把椅子移动，笔录却记了三位出席者。那位没说话的在第五条之后敲了一下。`,{san:9}),b(`短波监测回执`,.53,`覆盖范围很大，台北的钟与观测所相差不到一毫秒。记录员没有找到一个可解释停顿的地面发射源。`),b(`太阳风后的静场`,.81,`噪声恢复到基准后，停顿的两端还保留着完整的插入点。你给前辈的那张纸上写了：先不要裁。`,{san:4})]},{id:`leak`,name:`西装前辈的旧笔记与漏水危机`,zone:`冷却水路`,frequency:1420.405,targetMinutes:4.5,pay:123,choice:`leak`,art:[`leak`],intro:[g(`shock`,`抬脚。冷却管漏水，顺着后排桌脚快流到接收机了。`),g(`shock`,`总闸我先落下了，别用湿手碰机壳。沿墙撤到干平台。`),y(`thirst`,`这么多水……暖气开太大，我早就想喝水了。那边还有放着盘线的干平台。`),g(`sigh`,`要先停漏保机器，就得拎着它等我把支阀关上，你会耗掉一些水分。`),g(`sigh`,`要先补水也说得过去，我来挡水，但柜子里会有几个触点湿掉。你拿主意。`),y(`thirst`,`刚才我还在想怎样才算交班。以前画的图上水路在墙里，`),y(`thirst`,`现在连柜子右角都快看不见了。有没有办法两边一起保？`),g(`normal`,`支阀卡在我这边，你只有两只爪子。水里能捞回来的东西我来列，`),g(`normal`,`够得着的东西你先选。把明眼能做的决定做下去，等收队再谈得失。`),y(`listen`,`档案箱浮起来了。盖子朝上，里头最早的一叠纸还干着。`),y(`listen`,`你是不是把笔记压在那摞纸下面？我看见一角露出来了。`),g(`tie`,`我用一只空咖啡杯垫在底下。杯子昨天碎了，今天纸还来得及救。`),g(`tie`,`你帮我把箱子向上抬半格，门轴旁那个蓝警示灯已经灭了。`),v(`repair`,`我在上游把水停住。机子受了水，后面可以用胶带稳住，`),v(`repair`,`别指望一台有水的机箱凭自己干净。要喝水也趁现在，我去找干桶。`),g(`note`,`干布在我右侧，留一块擦你的胸牌。先擦到数字能看清。`),g(`note`,`等你站得稳了，我们回接线图，看看几路各是怎么走的。`)],interludes:[{after:1,lines:[y(`wet`,`接收第一路恢复了。旧码和你上周贴的开机口令只差尾段。`),y(`wet`,`听到空白先留原片。我现在知道不能一着急就去拧所有接头。`),g(`note`,`有一年我们换了三条线，每换一次就把正好经过的短音录得更烂。`),g(`note`,`最后一条线从湿箱里摸出来，照样救了我们。`),g(`note`,`那时还没人敢把外面的信号写到故障单之外。`),v(`repair`,`我从前给远台做过测试，静场能用另一条线录。湿的那段留着示意，`),v(`repair`,`干的那段留着对照。我们只要能说清哪一条更可靠，以后都还可以重来。`),y(`listen`,`我把坏样本也封上了。第一次听到有一点错的东西，`),y(`listen`,`你反而让我别丢。那点错也许比整段正确更好认。`)]},{after:2,lines:[g(`sigh`,`报告签过了，腿可以从地上拿下来。浮子恢复那一刻，我听见它撞回原处两声。`),g(`sigh`,`音高不是一成不变的，浸过水以后会变低一点。`),y(`wet`,`你的笔记也有水声吗？你帮我把这一页按住。`),y(`wet`,`纸很脆，我刚要翻，边上还有一枚以前用过的回形针。`),g(`note`,`那些边不能做自己的笔记。普查的页向外折，需要追的向里折。`),g(`note`,`编号到了易读的地方可以自己抄，抄错了会错到一张完全不相干的纸。`),v(`serious`,`冷却管还要观察一轮。你先把第三路接完，我找另一件外套给这位前辈。`),v(`serious`,`他说原来的领带可以继续戴，湿成这个样子我不同意。`)]}],outro:[g(`note`,`这是我的旧调频笔记。之前每一次接收到那个空白，站里都当成线路坏了。`),g(`note`,`后来换过所有线路，受潮的版子也扔掉了，空白每次照来。`),_(`soft`,`我读完他整本笔记才肯把长期观测排进预算。`),_(`soft`,`你也试试。看折角，别看我在边上写的问号。`),g(`pleased`,`纸角写了 0417，是归档号，前面的零也别省。`),g(`pleased`,`图谱哪一页讲窄峰，它底边那点偏移量能帮你认出下一轮信号。`),y(`listen`,`这本到了最后一页写「夜长」。你以前也一整夜守着同一道山坡看吗？`),g(`normal`,`我曾想把夜里听见的都填进表。后来发现该留空行。`),g(`normal`,`下一班要写自己的事，不能只有我那时候听见什么。`),_(`soft`,`脚下那滩水都扫走了。今晚值班的人回到门外，`),_(`soft`,`别忘了这里已经坏过一次，我们也确实把它修回来了。`),y(`wet`,`我去拿两枚干文件夹，旧笔记留一个，今天的回执留一个。`),y(`wet`,`要是夹反了，你就把更旧的那张纸放回我枕头边。`),g(`pleased`,`行。等到天亮才有空整理的话，我也会从纸角认出来。`)],repairs:[x(`冷却支路`,`wire`,`断开积水附近的交换口，为冷却液恢复进出两路。`,[`进水 → IN`,`回水 → OUT`]),x(`参考频标`,`choice`,`标准为 10.0 MHz。两轮复测都是 9.8 MHz。`,[`提高参考频率`,`降低参考频率`,`封死参考端口`])],carriers:[b(`冰箱里的旧码`,.22,`出台架前的最后一次静音校验足足录了六秒。校验原片没有任何停顿。`),b(`失水开关测试`,.46,`干水槽那边的浮子本来有个磁环。几年前鸡尾酒洒进去，粘住了它。今天清理之后，警铃终于知道该什么时候响。`),b(`纸页上的十兆`,.76,`手写短码后面是两段重复的等距空白。不像旧设备老化，也不像谁在偷懒没接上。`)]},{id:`airwaves`,name:`宇宙串台之夜`,zone:`电离层监测窗`,frequency:1420.731,targetMinutes:4,pay:130,art:[`crosstalk`],intro:[v(`smug`,`柜台听到广播说今晚宇宙外卖半价，你先别忙下单。`),v(`smug`,`新上架的散热涡轮连袋子都接不住，送来的汤放哪儿？`),_(`annoyed`,`刚才是哪个台在播「给老板做一份考核」？这句话不是我说的。`),_(`annoyed`,`把外卖和脱口秀的频率标在社区频段里，关键信号留够原始波形。`),g(`normal`,`先别一把拧到底。宽峰往往比有效信号高，窄峰未必响。`),g(`normal`,`串台的编号也可以另外录下来，别混在考核的有效信号里。`),y(`listen`,`原来宇宙最大的谜团，是还有多少没结清的外卖费。`),v(`sales`,`墙上的热线突然给我播市场价。没到下一句就从半价跳到星际免单，`),v(`sales`,`再下一句全是运费。我已经按了三次退订，每次都收到一份菜单。`),y(`wet`,`菜单最后有句话说一份甜的和一份不甜的先各订一份，`),y(`wet`,`再根据舱内条件对调。条件是导航嫂今天心情好吗？`),_(`annoyed`,`那个是电离层监测台在讨论转发衰减。节目从他们的春晚广播进来了，`),_(`annoyed`,`你在原始单里用发生顺序复现，谁说哪句不一定留得住。`),g(`note`,`隔开节目和基准线，新味道多了，总还有同一个地方能闻出来。`),g(`note`,`这一关要是频率错了会直接拨到宽台，不用收它。看窄峰再动手。`),v(`smug`,`主机旁边那张禁止在接收台吃东西的贴纸是谁贴的？`),v(`smug`,`我看了一眼，印花上九个猫都在吃，我找不出一只像站长。`),_(`smile`,`贴纸上的第一只就是我。上一班拉下电闸时我还没吃完。`),_(`smile`,`夜宵真送来你们自己看着分，留一包给把工作交齐的猫。`)],interludes:[{after:1,lines:[y(`listen`,`外送员说天花板上给我留了汤。有一条回呼刚拐过来，`),y(`listen`,`它问需要放多少重力，听起来不像刚才的那位。`),v(`count`,`抄在你桌边的是真点单号，回呼里有预告片。你看它们的波形，`),v(`count`,`真单一停顿就回到固定短码，预告片把底线压得一直不让人喘气。`),g(`normal`,`我不懂这档节目，我知道一张明细单还认得自己的重复间距。`),g(`normal`,`记这个，明天你会发现还有更尖的节目不肯照这个规矩走。`)]},{after:2,lines:[y(`happy`,`现在我懂节目为什么先笑了，十五秒掌声提前播了两遍。`),y(`happy`,`主持人讲完就给自己报了张节目单，声音像还没反应过来。`),v(`smug`,`广告里的机箱自带星路导航，价格比我的一包过载螺丝还低。`),v(`smug`,`客服电话没写，我估计试用尾声会让你把站长填成收货猫。`),_(`annoyed`,`先别填我。主持人给每个节目末尾钉了个号码牌，`),_(`annoyed`,`带宽上能认出来。想搜档案，就把确实分出来的那段夹好。`),g(`note`,`噪声上面还有一根没有起伏的小线。我抄了来处但没动它。`),g(`note`,`你先听一下，是不是和所有已经听到的节目都不沾边。`),y(`listen`,`普通广播会先出来一截底噪。这个倒过来，底噪先掉下去。不太好笑了。`)]}],outro:[v(`serious`,`关掉扩音器。那段太干净的电波不是我送进测试口的。`),v(`serious`,`电平还没上来，整条底噪就退了半格。你听到它开场了吗？`),g(`shock`,`睁眼看看站内的东西，测个 San，再记下先消失的那一拍。`),g(`shock`,`后头的声音走了，空白还在。两边的时间分别写清楚。`),y(`woozy`,`我的值班号写在胸牌上，它应该没进麦克风。`),y(`woozy`,`我确认我值班头一夜没把编号广播过。你们那边听见什么？`),_(`soft`,`我只听见最后一小段，快得像有人在我问之前关上门。`),_(`soft`,`我不会按我听见的给你的原片改字，所有猫先各写一份。`),v(`repair`,`把高阶柜台的锁解开。我先把能切掉共振的线做成可装的。`),v(`repair`,`机器还在用。老天线送来的波形，没有留这种调整余量。`),g(`note`,`写完留底，先别回放。今晚有东西比我们多听了一拍。`),g(`note`,`后半班还要去找它。你在回执上留空，等有数了，再补。`),y(`listen`,`每个节目都有名字。最后这一道没想好，我给它留一行空白。`)],repairs:[x(`缓存盘`,`choice`,`每秒写入 96 块，每秒排空 72 块。只在缓存满时丢数据。`,[`提高排空速率`,`降低排空速率`,`保持速率`]),x(`接线槽`,`choice`,`轻晃插头信号断续，压紧锁扣恢复，两端供电正常。`,[`重插并锁紧`,`提高供电`,`切断天线`])],carriers:[b(`宇宙外卖催单`,.14,`外送员对着扩音器喊请报重力场。收件方反问能不能把汤搁走廊，它说汤现在就在走廊的天花板。`),b(`倒放脱口秀`,.37,`演员说完一段，全场的掌声却在笑话之前到。台口提示建议观众不要提前剧透，自己已经写在收据上。`),b(`平行台 031`,.55,`「返场第零三一号。下面请猫猫闭上眼。」背景笑声撤掉后，节目编号完整录了下来。`,{clue:`rerun`}),b(`透明的一拍`,.82,`无线电里最亮的一小截没有波涛，像把所有沙沙声都按着带走了。紧接着，耳机里一个陌生的声音说出你的值班号。`,{san:24,flare:!0})]},{id:`overload`,name:`第二次站长查岗与过载危机`,zone:`散热走廊`,frequency:1420.75,targetMinutes:4.5,pay:133,review:{quota:8,deadline:174},art:[`overload`,`chief-review`],intro:[v(`repair`,`机壳冒烟是留在滤波级的残能上来了。散热涡轮能把它赶出去。`,`overheat`),v(`repair`,`你要是没买，先把散热框的四个角对着锁，再检查风口。`),_(`normal`,`我在走廊，马上来收本轮的单子。一样的习惯，`),_(`normal`,`交给前辈才算写进考核。我在机器这边等你的回执。`),g(`tie`,`星币快够了就问问全频段增幅天线。它在后几关提高验收收益。`),g(`tie`,`装上以后，你交出去的不仅是频率，还能带回更长一段底噪。`),y(`thirst`,`手心有点干。要是我走到柜台才发现没带钱，你就当我去检查地板。`),v(`repair`,`我先给你看熄火后的热像。上边红是风口，左下红是存过信号的级间。`),v(`repair`,`扇叶能把风送过来，夹片没压平，送到那个角上也吹不出去。`),y(`listen`,`内陆的测试温度差这么多，有没有可能他们看的是另一台？`),y(`listen`,`刚寄来的单说一切正常。我们的风口还是热得摸不了。`),g(`note`,`两份都收。我们要知道信号会不会随这台升温，标准线可以从外站借。`),g(`note`,`查岗的单子不要拿测试表糊，结论还没写呢。`),_(`normal`,`检修这段有记录，我知道你们在做什么。到了定时铃点仍照回执判本轮。`),_(`normal`,`要是只剩一两张，先问前辈那叠单里有没有可以签的。`),v(`serious`,`有糊味先看含水量和稳定度。状态掉下去，下一路更难调。`),v(`serious`,`正在捕获就别急着跑去买东西，回来可能要重新锁一轮。`),y(`thirst`,`我本来把今天最后一瓶水留给过了查岗再喝。`),y(`thirst`,`听你们这样说，是应该先打开。瓶盖上写的日期不是保质期，是换班口令。`)],interludes:[{after:1,lines:[v(`repair`,`那个像打哈欠的响动是风扇降速。谱线移开之后还能从窗外听见一下。`),v(`repair`,`往前在热的时候它会拖尾，给两种量都贴上时刻。`),y(`listen`,`外站的风扇早停了，也录到了那一下。时刻和我们的尾音相同。`),g(`note`,`先给前辈交有效单。保留两份底片和不同温度，`),g(`note`,`回头要靠这两种量把机内和外面的声音分开。`),_(`normal`,`我在机台左边，不抢你位置。你抄下来的都好收，接着做。`)]},{after:3,lines:[y(`woozy`,`很远地方有人把一首歌尾放出来了，只一两个字，`),y(`woozy`,`好像自己也记不清该接哪一句。那一段像刚收的空拍，只慢一点。`),g(`sigh`,`她小时候在全站唱过一次，唱完附近的动物都醒了。`),g(`sigh`,`你听见什么就写什么，先别替还没唱完的人把词补上。`),v(`serious`,`增幅件接好后能照出下一路，大概在哪一段你就看得见了。`),v(`serious`,`别顺着它把增益硬推上去。可用范围内，原始噪声也要留。`),y(`listen`,`我只拖半格。下一道尖峰没跟着风扇的余音晃，像有谁从很早就站在这等我。`)]}],outro:[g(`normal`,`外站备份都收到热测数据了。记录袋上留个位置给你自己。`),g(`normal`,`去把水喝完，下一段收听路上可能真的要紧。`),y(`wet`,`风口的温度还在退。房间忽然安静一点，听得到屋里的钟声。`),y(`wet`,`你有没有觉得以前每次太吵都把钟听成另一路台？`),v(`serious`,`有。剩半段电缆没摘，我把它留在今天验收签过的箱上。`),v(`serious`,`等磁暴来了不要接错，上架那些装备不是拿来全插满的。`),g(`note`,`下一张纸要在离我们更远的地方用。你今天留的空拍，`),g(`note`,`外站的回信说它也有，还问为什么我们以前都省掉那一格。`),y(`listen`,`我要告诉他们空白是最近才学会留的，我自己也有不少。`),y(`listen`,`刚进门的时候，我连该在第几页写名字都不知道。`),_(`soft`,`记得署名。走廊风大，贴扶手走。你拿下一张回执来，我去半路接。`)],repairs:[x(`过载散热架`,`screw`,`热像先亮在右上角。先从右上拧往对角，再从左上拧往对角。`,[`右上`,`左下`,`左上`,`右下`]),x(`连续采样板`,`choice`,`输入 48 Hz，采样 64 Hz。手册要求采样超过输入的两倍。`,[`提高采样率`,`降低采样率`,`延长音频静音`])],carriers:[b(`惯性风扇回鸣`,.19,`风扇转速降下来之后，墙里响了一下。接线员发现这次和耳机里的沉默不是同一拍。`),b(`三站热测确认`,.42,`东岸记下接收器温度，内陆只看授时。两个记录都确认信号在降温后出现，排除了这台机器的自激。`),b(`散热仓拾音`,.61,`检修盖刚打开时听见一段歌的末尾。关掉风扇，歌尾还在。主播有没有也在同一秒摘掉耳机？`,{san:8}),b(`真空里的一行字`,.86,`候选带边缘有一极窄尖。你没留字面翻译，只抄下传输长度和发生时间，交给下一站核对。`)]},{id:`whispers`,name:`深空低语：San 值风暴`,zone:`磁暴警报层`,frequency:213.8,targetMinutes:4.5,pay:136,storm:!0,art:[`magnetic-storm`,`hallucination`],intro:[g(`shock`,`听我声音。墙上那排干猫皮是灯照出来的，站在原地。`,`static`),g(`shock`,`要是看到我的头变成水滴，别跟过去。我真的在台子右侧。`),v(`serious`,`接收机已经锁在低频。转回去之前先把安全滤波件接好。`),v(`serious`,`有降噪监听耳机就戴上，技术说明保证能压掉一半低语。`),y(`woozy`,`它说我把一瓶水放在窗台。窗台明明没有，灯一红就又有了。`),g(`note`,`就按报告里的数字看。波形两边一闪一闪的是警报。`),g(`note`,`真窄峰形状更干净，锁住之后再捕获。别把你听到的每句话都当成命令。`),_(`normal`,`通道锁好了，没人单独出去。就地把话说给能看见你的猫听。`),_(`normal`,`耳机里的我有时比真的我先开口，好分，真正的我目前没空催表。`),y(`woozy`,`我听明白了，可我看见栏杆上挂着四件衣服。`),y(`woozy`,`左边第三件干得特别薄，上面看起来夹着我的名字。`),g(`sigh`,`那块是备用防尘布。看我这儿，这块安静时一直在原位，警报响也不会向你跑。`),g(`sigh`,`你要是怕它，数两次电铃，再用爪尖敲一下自己这块台面。`),v(`serious`,`外面磁暴带宽在变，低频是保护模式。它逼你从小窗口听，只能慢慢接。`),v(`serious`,`San 掉了就断开几秒，让状态回到手里。`),y(`thirst`,`我用笔在水瓶上刻了一道，手里真有瓶的时候就摸得到。`),y(`thirst`,`窗上那瓶一灭红光就没了，我连应该握住的凹痕都没摸着。`),g(`tie`,`这就够了。回头写在领用单，告诉下一班这道坎怎么过。`),g(`tie`,`现在把滤波件接上，记住屏蔽和回传是两个口。`)],interludes:[{after:1,art:`hallucination`,lines:[y(`woozy`,`录完了。那声音念的是我搬来这里前没用过的地址，`),y(`woozy`,`像把门牌一个个试到我们门前。你刚才头上是不是有一滴水往上飞？`),g(`shock`,`球壳外侧会反红灯，你往高处看会以为我脑袋被拽起来了。`),g(`shock`,`要是你已经能听见我说话，试试我现在只敲桌两下。`),v(`serious`,`听见两下就握住旋钮。泡沫片后面还有另一种压力声，`),v(`serious`,`它不一定懂你的地址，它只是在试不同地方有没有猫应答。`),y(`listen`,`知道了。它说话可以留下一道痕，想把我拉出屋我就不跟。`)]},{after:2,lines:[_(`soft`,`窗框测距回来了，四只表同一秒放松，说明整扇窗都稳了。`),_(`soft`,`台站亮灯的时候也这样被压住过，没人见过它自己松开。`),g(`note`,`这段先存稳。对照三次警报，第三次掉队时去找那半拍。`),y(`listen`,`我把空拍开始的位置拿爪记了一条细线，前两次都晚一点。`),y(`listen`,`要是下一次来得更早，我可以让捕获跟上它。`),v(`repair`,`背景中有一条窄痕，等风暴退到最大峰以下再找。`),v(`repair`,`你要是发现里面有四个亮格，放到文件夹里归自己保管。`)]}],outro:[y(`wet`,`窗台那个水杯不见了。我的瓶子还在这里，爪上那道凹痕也摸得着。`),y(`wet`,`警报退下来以后，我第一次能听清自己在这个房间里。`),v(`serious`,`波形上能找到的那张，就和之前的夹一起。磁暴会退，那个尖峰等了半天，`),v(`serious`,`下一关得轮到我们等它。要真想留住原片，密钥解码器现在能买。`),g(`sigh`,`收好装备，看自己的状态，再选还有多少能接着听的。`),g(`sigh`,`今晚旧档有一整柜这样的账。撑到天亮，不必把自己用完。`),_(`soft`,`其他台站都有回话了。我出去的时候敲门三下，回来会敲两下。`),_(`soft`,`没听见我真正说到终播之前，先不要答应录音里那个我。`),y(`listen`,`我会把这一条写在台边。你们回来要是忘了找我，我从里面敲两下再停一拍。`),g(`pleased`,`我记得你等的那一拍。走廊边亮起来了，来，看看外面真正的天空是什么颜色。`)],repairs:[x(`磁暴滤波件`,`wire`,`先照面板连通屏蔽与回传口，别把高压测试端当成滤波入口。`,[`屏蔽 → SH`,`回传 → RX`]),x(`低频继电器`,`choice`,`线圈有电，闭合时触点阻值仍超过上限。`,[`清洁并复测触点`,`提高线圈电压`,`连续合闸`]),x(`低频馈线`,`choice`,`试验带宽 24 kHz 已覆盖双载波，实测 52 kHz，手册上限 30 kHz。`,[`降低馈线带宽`,`提高馈线带宽`,`保持馈线带宽`])],carriers:[b(`错误方向的站长`,.14,`广播念出你从未填过的住址。原始记录里留了四个安静的气口，那声音每次都在第三处才进来。`,{san:13}),b(`窗框测距短音`,.35,`四只窗框应变计在同一秒回落。就像暴雨里有人把玻璃往远处掰了一下，还记得松手。`),b(`第三条警报空拍`,.62,`巡检声音在第三次警报停了半拍。你不需要说它是什么，只要记清从几点几分起。`,{san:8}),b(`夜色里的 1420`,.84,`退潮一样的噪声以下，四位数字沿迹线逐格亮起来：1420。互相错位的四站恰好看见同一串。`,{clue:`storm`,san:8})]},{id:`strange`,name:`锁定奇异电波！`,zone:`深空观测窗`,frequency:1667.359,targetMinutes:5,pay:139,choice:`deep`,art:[`contact`,`decode`],intro:[v(`repair`,`风暴退了。真正的奇异电波就在台右侧那个窄窗里。`),v(`repair`,`天线能标出范围，解码器才能把尖峰一段不漏地录下。`),_(`soft`,`要捕获就提前把散热和稳定度调好。信号向左右漂，你得一直跟住，`),_(`soft`,`不小心松手就再来一次。想只留常规底片，也可以，我签。`),g(`note`,`笔记摊在台上。此前没拿齐的纸条，我找到几段来自原频的回放，`),g(`note`,`可以切回去补录。这是最后一轮重听，出站前想查就查。`),y(`listen`,`也许谁在用这条线往家里报平安。我们把他说到一半的声音也留下。`),v(`repair`,`你读这两份波形，较弱的右边有一截向内弯。两次重复都没有回到中间。`),v(`repair`,`接收机能跟上偏移，普通录制找个稳点，奇异留存需要一路跟住。`),g(`note`,`先把复测表对齐。我们的时间总喜欢被当作全世界的时间，`),g(`note`,`他台早一点晚一点都得写自己的，比事后让它正好合在一起有用。`),y(`listen`,`前一晚第一次出现时，窄得像一根刚压在谱线上的头发。`),y(`listen`,`到现在它写了两个不同的笔划，没人知道它还有几次。`),_(`soft`,`那就先抓我们能证实的。你若决定接触奇异线，准备好机器，盯住标尺。`),_(`soft`,`保守接收也能给大伙留下依据，外站此刻能测到的在这里得一份不缺。`),v(`serious`,`别忘了修好末级放大器，过强窄峰照样会变宽。`),v(`serious`,`天线把位置标出来以后还要你手调，解码器只负责录全。`),y(`wet`,`反正这个窗口开着。早先错过的纸条和这道窄线，`),y(`wet`,`我能决定先听谁。把笔也放过来，今天写一整张。`)],interludes:[{after:1,lines:[g(`note`,`那道是标准线。我们在两头各放了个不会被听成字的短音。`),g(`note`,`你看外站把它抄成短竖，我们抄成了圆点，时间却一致。`),y(`listen`,`我读懂短竖和圆点之间那一刻的安静了，真的是一格。`),y(`listen`,`声音停时先别拧，等它从另一侧回来，再把旋钮送过去。`),v(`repair`,`原始底片在记录匣一号位。之前缺的数字频率是回放，`),v(`repair`,`重听收过的事不会让站长多记一份，请别拿我售后的单子混交。`),_(`satisfied`,`这样好。你们慢慢来，这次观测窗的可信范围要留给每个猫自己看。`)]},{after:2,lines:[y(`listen`,`我在回放里听到了那次广播开始前的杯子响。那就是窗台那个不存在的水杯吗？`),g(`sigh`,`我也听到了。我的杯子在手边，你看见的水杯在窗台。`),g(`sigh`,`所以收两份吧，把谁看见了什么分别写开，免得对错边。`),v(`serious`,`最右边还有一路你没测。要是系统让你维持锁定，`),v(`serious`,`记得旋钮可以边录边细调。朝它跟一小步，别跨过去。`),y(`wet`,`知道了。空着时先记开始，等它下一声响起，跟上再停。`)]}],outro:[v(`serious`,`无论你给我哪一种底片，我都先封存。什么也没听见也要写下来，`),v(`serious`,`等设备升级了，不能再把上一次没做过的事情当成做过。`),g(`pleased`,`现在我们手上的东西，比昨晚熄灯前多一些。`),g(`pleased`,`再去看一眼柜台，最终播送要用的末件快解锁了。`),_(`soft`,`有个来信说窗口那边看见我们的灯，我们还不知道它指哪一盏。`),_(`soft`,`你去把门边的灯留着吧，凌晨出发时能认路。`),y(`listen`,`我第一次来，原以为这地方所有能用的东西都已经有主人。`),y(`listen`,`结果柜台边空一只椅子，接收台空一张单，窗前还空出一段听不全的声音。`),g(`tie`,`地面台要是没人来取，照旧再留一晚，我把档案门留开。`),g(`tie`,`普通回执和奇异候选分开走，弄丢一份也还有一份能看。`),v(`smug`,`我会贴两个颜色的胶条。别担心，贴条不额外收费。`),v(`smug`,`要是明天带着胶条来认路，颜色深的那一卷我会留在店里。`),y(`wet`,`那我们也给明天做个记号。把观测时刻写正，再去喝水。我在扶梯那里等你们。`)],repairs:[x(`联合测线`,`wire`,`保持本站和外站线路独立。两根信号线接入各自的录音端。`,[`本站 → A`,`外站 → B`]),x(`授时参考`,`choice`,`本站记录早于外站 2 ms，参考来线已复测正常。`,[`增加授时延迟`,`减少授时延迟`,`重置外站时钟`]),x(`末级放大器`,`choice`,`输入已校准，峰顶削平。本机输出比安全范围高 6 dB。`,[`降低末级增益`,`提高末级增益`,`增大滤波带宽`])],carriers:[b(`恢复后的标准线`,.18,`外站送回的标准线终于和原始信号分开了。你在两份记录之间夹了一张空白纸，方便明天对读。`),b(`真空返场脉冲`,.44,`停顿两端做了两次独立采样。现在不需要每个人都信你，只需要他们能在自己的记录里听到同一件事。`),b(`回响辅助频率`,.67,`在更好的频率显微镜下面，回响从单一的尖峰分成两个不完全对称的波。`)]},{id:`clearance`,name:`第三次站长查岗与全员清仓`,zone:`终播准备区`,frequency:2380,targetMinutes:4,pay:147,review:{quota:8,deadline:151},art:[`final-review`],intro:[_(`normal`,`最后一轮，把剩下的常规底片交齐，我们就能去主控。`),_(`normal`,`签收纸别弄湿，发射前我还要亲手把这一摞再核一遍。`),v(`count`,`七个红边箱子已经都解锁。水和补给还有整箱，清仓算那七件带封条的。`),v(`count`,`罗盘最后装，它等的是一台能撑过共振的机器。`),g(`tie`,`如果把全套改装买下来，他会帮你焊到机子上。`),g(`tie`,`都买齐了，记得等他钉最后一个铆钉，再去交班。`),y(`wet`,`你们都说等最后一件。等得我有点舍不得它真的装完。`),_(`normal`,`联络端发来最后一份确认。常规回执要能整把递出去，`),_(`normal`,`局部信号进不了下一轮考核。你手上有多少就先交多少，我一样一张张核。`),v(`count`,`罗盘盒子比看起来沉，也不用搭着胶带买，记好那七张限量回执。`),v(`count`,`我先去准备焊垫。管它最后亮金灯还是旧灯，这台都能开。`),y(`listen`,`有人给每张回执的名字后面画了个位置，是为了让同事站对地方吗？`),g(`note`,`名单是对线用的，不同耳机听不同台，各自有各自的音量。`),g(`note`,`不保证你们听见同样强度，至少知道隔壁是哪只猫在听。`),_(`annoyed`,`把旧台上维保旁路断开。信号一进发射架，旁路会绕过最后那层保护。`),_(`annoyed`,`你们试着把所有收条往里推一点，合闸的人要看见。`),v(`repair`,`我在放这一轮备用纸盘。接线收好后别忘了回来查缺哪件限量道具，`),v(`repair`,`柜台白签的水继续卖。蓝色那包免费扎带也给你拿好。`)],interludes:[{after:1,lines:[_(`normal`,`许可收到了，多出一个呼吸。够报清年月，别占着窗口。`),y(`listen`,`旧记录里有蓝色技术猫的签名，字比他现在写的大得多。`),v(`smug`,`我原来每笔都画一个框，领到第三次纸才学会把字写小。`),g(`tie`,`给别人留位置是后来学会的。那张旧名单先留，`),g(`tie`,`你可以在底下看见我那时也只有一个不太好认的印。`)]},{after:3,lines:[g(`note`,`邻台那扇窗离这扇很远，录音的背景里有清晨的市声。`),g(`note`,`先别说整段是答复。看他们写的开始时刻，和这里不一样。`),y(`listen`,`有人走过了它的窗下，也许还往窗里看了一眼。`),y(`listen`,`那就留两份，哪边的钟跑慢了，另一边还能给个参考。`),_(`normal`,`已验的单移近一点，我马上数。机器开始跑长记录了。`),_(`normal`,`旧纸盘里确实没多余的线，剩下的要靠这屋里的猫给接过来。`),v(`serious`,`要换装备就现在决定。临开播的时候焊台没空，`),v(`serious`,`我会把还没有领走的限量件送到主控旁的侧柜。`)]}],outro:[v(`repair`,`柜台账单我已经封好，机台上的工具归机台，`),v(`repair`,`抽屉里的水归补给箱。若还有什么没领，去主控前问我一声。`),_(`soft`,`把剩下的时间留给自己。过去的记录看过就好，最后一轮我们一起听。`),g(`tie`,`那只纸盘转到空白段了。最后一轮不一定让所有猜测有答案，`),g(`tie`,`记住它现在空着，值班猫才有地方写新底片。`),y(`listen`,`刚进门我以为每天的工作就是把表写满，满了就能回去。`),y(`listen`,`现在才知道，空白也得有只猫在桌前，稳稳地把它留住。`),v(`smug`,`要留空椅先得搬走在上面睡的猫。我准备好每只猫的杯垫了。`),v(`smug`,`等到开播谁拧旋钮太响，我就把杯垫反面那张价签露出来。`),_(`soft`,`这次谁都不在名单之外。该去主控了，我把走廊最后那扇门撑给你。`)],repairs:[x(`发射旁路`,`choice`,`暂停发射仍有回灌。收发线隔离正常，维护旁路还连着。`,[`断开维护旁路`,`提高发射功率`,`重启显示器`]),x(`输入保护`,`choice`,`实测门限 4.2 V，手册上限 3.6 V，小信号仍有足够入口。`,[`降低门限`,`抬高门限`,`拆掉保护`]),x(`底片回读`,`screw`,`左侧两角有起手标记。先从左下、再从左上，各拧紧本角和对角。`,[`左下`,`右上`,`左上`,`右下`])],carriers:[b(`发射窗口回执`,.12,`东岸准许一个很短的回传窗。报时来自三站，纸上每个时间码都保留了自己的原样。`),b(`上一次检查`,.36,`这次没有附催办贴。带班签了全体观测员的姓名，下面多留了几个还没到岗的空格。`),b(`住星路的邻居`,.6,`只有一组短小的混响。它来自离这里更远的另一个窗口，像有人在不同的一天也把窗户推开。`),b(`旧台站最后的纸盘`,.86,`旧机柜里有一卷纸，上次同一频段使用后再也没人动它。纸卷的末尾空着，今晚谁都可以写一点。`)]},{id:`resonance`,name:`终极共振`,zone:`终极广播室`,frequency:2380.031,targetMinutes:5,pay:154,choice:`final`,art:[`ready`,`resonance`],intro:[_(`normal`,`所有人都戴好耳机。总闸归我，最后一轮调频归你。`),_(`normal`,`已经录好的底片先交给前辈，我们没有第二条回传线。`),g(`tie`,`名单核好了。有下一班接手，我们就得把原片留下来。`),v(`repair`,`两侧都能接地。逐路捕获，主峰太响就会盖住弱峰。`),y(`listen`,`准备好了。如果对面也有人要交班，我想听他把整句话说完。`),_(`normal`,`播完先回到静音。另一头没约时间，我们尽量把等待留在窗里。`),_(`normal`,`常规信号先交到表上，能对过回执，这才算一次正常播送。`),g(`tie`,`你第一只接好的那个供电头在下面。我刚才拧回去检查了三次，`),g(`tie`,`害怕手滑。那个最紧的角说了这么久终于不涩了。`),v(`repair`,`每条输出线现在都能单独换。你先接屏蔽，接错另一个回路会找不到方向。`),v(`repair`,`确认测试槽和收录槽分开，频谱会给出更干净的线。`),y(`wet`,`我把今晚贴的价签和以前夹过的纸都放在一块。`),y(`wet`,`别一下收走，有一张写我的名字，另外一张最后一个字只抄了一半。`),g(`note`,`隐藏波段要按每张纸条来源的关卡顺序拼。第八关补录的也归原关。`),g(`note`,`零算完整一格，输之前还能翻你手里那几张。`),_(`soft`,`终播起始我在你肩侧。就算开了很远的路，也得先把这边的值班交稳。`),_(`soft`,`都听自己的耳机，这回不用怕漏掉我的敲门声。`)],interludes:[{after:1,lines:[y(`listen`,`我们把整段空白发了出去。各台都静下来，终于只剩这点声。`),g(`pleased`,`他们照你记的停顿留了整个窗。我想起你刚入职的天气单。`),g(`pleased`,`那台提前两秒报平安。留得准，静一会儿也能互相知道。`),_(`satisfied`,`主控灯还暗着，这里不必现在就急着补上没听到的后半句。`),_(`satisfied`,`刚开始我追着你交片。现在我知道你等到就会把它给前辈。`),v(`repair`,`看下一路的峰它比主峰低，周围还有压着的宽底。`),v(`repair`,`别让强度替你判断。记下独立一条，再去看它两边。`)]},{after:3,lines:[y(`listen`,`第三张上有个角故意空着。我们的处理会给它写次号，`),y(`listen`,`如果边上贴了纸条，以后就知道还有别的窄带。`),g(`note`,`到这一步会分出不同回执。可正常播送的先给我一份，`),g(`note`,`想试隐藏波段再核纸条。无论哪条路，都先确认自己能听。`),v(`serious`,`下一轮还在等你。要看机子有没有准备好，去看稳定度和柜台七件启用标志。`),v(`serious`,`别被共振灯晃到，灯是结果，你收录的东西才是证据。`),_(`soft`,`我握着总闸。你做完最后一次锁定，再把决定说给我们听。`),_(`soft`,`上次我跟你说谁都不能拖，这次我可以陪你把那一拍等完。`)]}],outro:[g(`pleased`,`主机最后一格还没有写波段。如果有那一叠神秘数字纸条，`),g(`pleased`,`就照拿到的顺序输进去。普通广播也随时可以开。`),_(`soft`,`这次的最终签名留给你。账上有多少币已不重要，`),_(`soft`,`路能不能走得过去，得听完最后这一拍才知道。`),v(`repair`,`前两份都有备份。我把机壳边那个破标签揭掉了，`),v(`repair`,`下一只猫用这台可以写自己的名字。末轮发出去的是什么，由你留给它听。`),y(`wet`,`我现在能摸到两秒是什么样子了。它够我把声音从这台递到下一台，`),y(`wet`,`够水从杯壁滚出去一滴，也够另一边有人决定要不要开口。`),g(`tie`,`把记录袋放到手边。你会先听见回声，别替它补结尾。`),g(`tie`,`我们已经等到这儿，就让它自己把最后一句说出来。`),_(`soft`,`开始吧。外面天快亮了，今晚第一张回执还放在门背后。`),_(`soft`,`听完以后，你还可以回去看看上面写的是什么。`)],repairs:[x(`末端保护栅`,`wire`,`为终播恢复三路独立输出，按标识对接。`,[`信号 → SIG`,`屏蔽 → SH`,`校时 → CLK`]),x(`收档机柜`,`choice`,`数据块逐条校验通过，但读回索引校验报错。`,[`重建档案索引`,`清空数据块`,`提高机柜供电`]),x(`旁路电源`,`screw`,`过热端在右下角，从这里起手压紧对角，再从左下压紧另一组对角。`,[`右下`,`左上`,`左下`,`右上`])],carriers:[b(`启门前的标准音`,.13,`按这次要求，台里先把空拍完整发了一次。各站都没有回话，它们为接收预留了同样长的时间。`),b(`光路上的第二根线`,.36,`原本干净的空白里出现一颗细尖。它明显比主峰弱，跟上以后，就能看见它们并排。`),b(`窗前最后一轮`,.63,`望远镜仍然固定在同一处。机箱里每一条可靠的连线已经重新签过字。没有人准备提前离开。`),b(`给后来者的短回执`,.88,`这次的呼号末尾没有填姓名。它留出了谁都能继承的一拍空白，四站一致复测通过。`)]}],C={bad:{name:`脱水结局`,kind:`BAD END`,art:[`dehydrated`],lines:[y(`dry`,`接收机每次亮红灯我都知道，最后它忽然变回了正常颜色。`),y(`dry`,`等我看清挡在眼前的东西，才发现那是自己的前爪。`),g(`sigh`,`停机，盖上绝缘布。把水放到这儿，我来抱住它的头。`),g(`sigh`,`它比上早班的时候轻多了，拿起来别折着两边的小耳朵。`),_(`soft`,`今天的最后一条记录写我名字。观测台的饮水提示往前调。`),_(`soft`,`要是它还能听见，下次钟响我会先带水过来。`),v(`serious`,`给衣架留个位置。你看，夹两边以后它的眼睛就定在瞪我那个方向了。`),v(`serious`,`我在价签上写不出售，免得下个人来只看见个好折扣。`),g(`sigh`,`叠一下才能挂好。我只会叠西装，一边高一点也没法重来。`),g(`sigh`,`旁边给它留一枚胸牌，价签写名字别用红的。红的是库存。`),_(`soft`,`柜台有一张只喝了半杯水的领用单。不要把它和别的合计，`),_(`soft`,`给我留到换班。那是它把工作做得太入神的时候落下的。`),g(`note`,`早班记录写新观测员一般路过，已到岗。现在另写一行：`),g(`note`,`交接在衣架左数第三格，记得提前给它摆一瓶水。`),v(`serious`,`灯还开着，我把水放在它看得见的地方，离衣架近一点。`),v(`serious`,`等下有人从门口过，大概会问为什么衣架也需要台灯。`)]},normal:{name:`群星结局`,kind:`NORMAL END`,art:[`fleet`],lines:[_(`satisfied`,`常规底片全站签收。备用电支持到下一个观测季。`),_(`satisfied`,`今晚找到的每一颗星我都认得，下一道，大家一起找。`),g(`pleased`,`他们会从第一张底片开始看，看到天气卫星提前的那一拍。`),g(`pleased`,`常规信号是我们现在能发出去的纸，每张纸都能被下一班读到。`),v(`repair`,`我把换电缆需要的尺寸写好才拔掉焊台。要是明天换回普通机器，`),v(`repair`,`今晚测过的那几段也会一模一样地留在那里。`),_(`soft`,`值班本今天再往后翻一页。我以后把台站图画得大一点，`),_(`soft`,`每只猫看到一点星光就可以添自己的星，不必全认我的。`),g(`note`,`窗边地线还没整理。盘好它，下次收听从同一方向起手。`),g(`note`,`不好写的东西就夹在袋里，有台站记着，天亮后还来得及核。`),y(`wet`,`水壶、扳手、回执放一起。窗上最亮的星刚好映在签字栏上。`)]},true:{name:`未知之境`,kind:`TRUE END`,art:[`unknown`,`departure`],lines:[v(`cheer`,`罗盘转过来了，不是哪个旧台站。另存的底片仍在这里。`),v(`cheer`,`趁共振还没出界，去看窗前。那个方向的锁现在都开了。`),_(`soft`,`名单拿给我。忘在桌上的水壶可以拿，想回头也可以看。`),_(`soft`,`我们找了这么久，是为了让所有猫走同一条能走的路。`),y(`listen`,`窗上的光停一格，像还没开机时我们在路上看见的远灯。`),y(`listen`,`我跟在后面朝门一步一步走，能看见下一格再往前。`),v(`serious`,`我最后测了一遍波形。墙上的钟还会照旧走，`),v(`serious`,`信号退到另一头接手为止。你们放心去，我把最后一张纸夹到外头。`),g(`pleased`,`我把领带摘在桌上，留给以后路过的猫做个记号。`),g(`pleased`,`沿亮线向前走，听到有谁叫你的值班号就回头，它也在等下一班。`),_(`smile`,`你入职那天从地球那边来，敲我门的时候只响了一下。`),_(`smile`,`今天敲到对面的门要大家一起敲，然后陪对方再等一拍。`),v(`cheer`,`带张空价签。背面还能给新台写几个方向，正面等收了货再填。`),y(`happy`,`长夜结束以后，天空没有把灯一下子全打开。`),y(`happy`,`那些光一格一格起来，我跟着走到了窗口外。`)]},hidden:{name:`猫与羽啾的幸福日常`,kind:`HIDDEN END`,art:[`hidden-turn`,`cafe`],lines:[v(`serious`,`破译好了。第一句说水杯后面有猫，是我们听得懂的话。`),v(`serious`,`接下来是柜台放过的旧歌。折起来那些数字真有用。`),g(`shock`,`从来没有一台短波机能在波形上画出杯垫。你先把纸整张抽出来，`),g(`shock`,`角上还有一只在等开门的猫。后面一半空着，留的是今晚站内的背景声。`),y(`listen`,`我认得里面那句水开了，是柜台给我试喝时的声音。`),y(`listen`,`也许存够那些编号，下一只猫还能从宇宙里把我们找回来。`),v(`cheer`,`广播登记上刚冒出一条免费续水。我跟记录核过，`),v(`cheer`,`重复领用数量那一栏没有上限。第一次和你听见的真的完全不一样。`),_(`smile`,`宣布最后一条规定。今天起，观测基地叫猫咖观测站。`),_(`smile`,`KPI 表留着当杯垫，值班最重要的是水壶装满、猫到齐。`),g(`pleased`,`书架上的耳机可以借。老频道里还留着以前那段空拍。`),g(`pleased`,`有小猫问为什么那儿静着，就说那个人还没说完。`),_(`soft`,`我把总闸上的考核计时拆了，接给早班记录咖啡泡多久。`),_(`soft`,`每天抄完最后一张回执，所有猫坐在这儿喝上一杯。`),y(`happy`,`早晨我在窗边趴到第三壶水烧开。有人从外头走进来，`),y(`happy`,`说它只是一般路过。于是我把桌边的另一把椅子拉开。`)]}},w={pass:[_(`satisfied`,`我核过了，回执达标。拿冰水去，喝慢些。瓶盖里夹了张小纸条，你自己看。`),g(`pleased`,`这轮签到我已经盖章。录音不算白听，台站今夜有进展。`),y(`wet`,`我看见她的记事纸压在回执下面，悄悄把角折到了背面。`),y(`wet`,`背面写，你不止收了声音，还把人说话的时间一起留下了。`)],secondPass:[_(`satisfied`,`过载时还能各自留全底片，回执够数。拿上这瓶冰水。`),_(`satisfied`,`我在走廊冰过了。喝完缓一下，再看下面那张备用电表。`),y(`listen`,`地下备用电的刻度怎么只亮一格？上班那天开机的时候，它明明亮了几排。`),_(`soft`,`那几排是估到磁暴以前。下一次备用电快用完了，所以我才这样赶。`),_(`soft`,`要是还找不到那道能指方向的奇异信号，我们说不准要一直留在这一座荒站。`),g(`normal`,`至少有人知道去哪里找。你既及时交了片，也愿意独立复核。`),g(`normal`,`这样我也不用只看机柜温度了。多看看收来的那些底片吧。`),_(`soft`,`我想带着大家出去。别把名单上的哪只猫落在门内。`),_(`soft`,`如果你听到了，就把那条新的路和旧底片一起收好。`)],fail:[_(`angry`,`啪！这一下算一格考核。你把观测袋搁机壳上，`,`impact`),_(`angry`,`前辈手上当然数不出来。现在看含水量，别硬撑。`),g(`sigh`,`拿张创可贴。我在回执角上记数，敲满三格就会干成一张皮。`)],final:[_(`angry`,`第三格红灯亮了。停机！这只猫已经没有水了。`),g(`shock`,`先别开终播，断电后把台边那块干布拿给我。`),v(`serious`,`把最后签的回执留着。侧柜上放一张干布，我把它从接收台抱出来。`)],lastPass:[_(`satisfied`,`最后一轮达标。各台对齐回执，准备开始终极广播。`),g(`tie`,`收档袋推到总闸旁边。机器哪一处修过，都留一页。`),y(`wet`,`收到。在主控那头留个签名位置，我要把最后测的两个字写全。`)]},T=[v(`cheer`,`七个红边箱子全空了！我摘下护目镜再确认一下，就剩一枚铆钉。`),y(`happy`,`你把价签翻到背面了。我进门时还有一整面墙挂备用螺丝。`),y(`happy`,`今天那面墙空出来好多地方，原来都搬到机子这边了。`),v(`cheer`,`架子会再进货。只有这台机子停在这里很久都没人愿意修，`),v(`cheer`,`能装完一回，我就不让最后这块罗盘跟别的零件分开。`),v(`repair`,`涡轮回接、天线信号对齐、罗盘就位。金灯亮，`),v(`repair`,`满配共振通过。听到一下软响就可以开下一轮。`),g(`pleased`,`我听见了。新接的气管会有第二道呼吸声，和机器第一次起来的声音很像。`),g(`pleased`,`把手里那枚铆钉留下，明天给自己留一件没卖掉的东西。`),v(`smug`,`那枚不给优惠。我钉回柜台，明天就从它开始重新记账。`)],E={leakProtect:[y(`thirst`,`机壳往干平台抬。我爪子还在脚垫下面，先关阀，别拉我。`),g(`tie`,`水阀停了。稳稳抬上去，等我的手压住机壳下面再放。`),g(`tie`,`你耗了水分，箱里没进水。接线前先看看自己够不够喝。`),v(`repair`,`平台四角我擦过，湿的只有低压回线，去恢复进出两路。`),v(`repair`,`我把受潮记录袋另外夹起来，干的那批还能照常签收。`)],leakDrink:[y(`wet`,`我从干桶喝几口备用水，现在能把箱子抬高一点儿了。`),y(`wet`,`刚才那道警报是不是落下了？我听见总闸旁边响一声。`),g(`sigh`,`总闸是好的，水进了冷却支路，稳定度掉了一截。`),g(`sigh`,`我守着保险，你有足够的力气就打开检修仓看。`),v(`repair`,`主机要补一次稳定度，我把可用的胶带留在柜台。`),v(`repair`,`别盯着地板底下的影子，实际水位已经退到脚垫以下。`)],deepAttempt:[v(`serious`,`装备和稳定度对上了。解码器只会在你保持锁定时录完整，`),v(`serious`,`尖峰偏出去，旋钮要和它一起偏。回到可用区才续录。`),_(`soft`,`如果你开始分不清哪个声音来自这里，先停再录。`),_(`soft`,`普通底片已经能验，我只期待你清醒地告诉我新听见了什么。`),y(`listen`,`空纸夹进右边的记录匣。最早那声就写原台未知，等它自己回来。`)],deepSkip:[y(`wet`,`我先收能稳定记录的信号，把那一拍空白留在原片上。`),y(`wet`,`等设备和我们都准备好了，再往深处听它下一次怎么说。`),_(`soft`,`同意。常规汇报会写清这一轮能证实到哪里。`),_(`soft`,`我会照签这摞底片，把还没锁的奇异信号留作下次候选。`)],deepCaptured:[v(`serious`,`这道录全了。我数了两遍，最后半格也存进了原始片。`),v(`serious`,`这回听到的不是关灯，罗盘应该认得你交来的完整频段。`),y(`woozy`,`耳机摘了还在响。等我先听清这个房间，就把接收器交给你。`),g(`pleased`,`我收到了，底片不改一字。你把自己听见的最后半拍也写到封套边。`),g(`pleased`,`明晚有人打开它，会知道该在同一个地方停。`)],deepUnavailable:[v(`serious`,`记录匣还达不到奇异波段的录制条件。回柜台补强化件，`),v(`serious`,`或先把机台稳定度修起来。你随时可以改为收常规底片。`)]},D={art:`opening`,lines:[g(`pleased`,`电源两路都通了。听见那声短响，才算真的接上。`,`clink`),y(`wet`,`屏幕亮了，我还以为这边最后一盏日光灯也要下班。`),g(`note`,`拧到窄峰中央，保持锁定到录完。底片会进待交盘。`),g(`normal`,`待交盘里有了就来找我换回执，验收合格才会发星币。`)]},O={"first-watch":{after:0,speaker:`chief`,pose:`normal`,prompt:`有话就说，我留一句给新来的。下一句该去机台说了。`,options:[{label:`明白，保证完成任务！`,lines:[_(`smile`,`态度不错，看你表现。我去走查，你跟前辈把机器修起来。`)]},{label:`督促是发奖金还是物理超度？`,lines:[_(`angry`,`想现在试试？先把扳手拿稳，我再给你掰一格进度！`,`impact`),g(`shock`,`新人，建议先备一瓶水。下次再挑衅站长也来得及。`)]}]},"blue-counter":{after:1,speaker:`tech`,pose:`sales`,prompt:`前台价签给你，背面还能记数。来，跟我谈谈预算。`,options:[{label:`先算一下补给预算。`,lines:[v(`count`,`会算账的猫才长久。水的价就贴在瓶口，清仓另外算。`)]},{label:`买一瓶水能送一间店吗？`,lines:[v(`smug`,`送门口那片水影，柜台只租不卖。等它干了别找我要售后。`)]}]},"first-review":{after:1,speaker:`chief`,pose:`annoyed`,prompt:`刚收到的底片怎么处理？别又留在机器里叫我猜。`,options:[{label:`先把收好的给前辈验。`,lines:[_(`normal`,`好，验收完的回执拿给我。铃响之前还可以继续交。`)]},{label:`录到您开会，可以抵 KPI 吗？`,lines:[_(`annoyed`,`算我听力训练，不算你业绩。再听我开一次会也不算。`,`door`)]}]},leak:{after:1,speaker:`mentor`,pose:`sigh`,prompt:`我的领带正在滴水。看看那里，还有没有干的布？`,options:[{label:`我去拿干布和文件夹。`,lines:[g(`pleased`,`劳驾，给湿记录另夹一层。我的领带挂着沥水就行。`)]},{label:`这关全员穿湿皮肤过吗？`,lines:[g(`sigh`,`只有我的西装暂时免费换色。等你也湿了我再考虑开团。`)]}]},airwaves:{after:1,speaker:`rookie`,pose:`listen`,prompt:`外送台又问地址了。它说汤快倒了，谁要替它接单？`,options:[{label:`记下波形，继续扫台。`,lines:[g(`note`,`地址暂时留空，编号另夹。这份底片要留停顿的间距。`)]},{label:`让外卖挂到站长账上。`,lines:[_(`annoyed`,`敢填我的名字，我就让它按公里给你送一份审计单。`,`door`)]}]},overload:{after:1,speaker:`tech`,pose:`repair`,prompt:`散热风扇打了个长哈欠。你觉得今晚这笔怎么记？`,options:[{label:`对照外站数据再验。`,lines:[v(`repair`,`我守着风口。你把两条记录的时间和温度都贴在外边。`)]},{label:`给风扇开个加班费账户。`,lines:[v(`count`,`行，你每拧一圈它付你一粒螺丝。我把账户开回柜台。`,`clink`)]}]},whispers:{after:1,speaker:`rookie`,pose:`woozy`,prompt:`前辈的球头在警报里像一滴水，我要怎么分辨他？`,options:[{label:`听你敲桌两下。`,lines:[g(`note`,`两声都在我手边。认住这张台，从滤波后的峰开始听。`,`clink`)]},{label:`先问水滴能不能报销。`,lines:[g(`sigh`,`可报销的在补给栏。这个不能喝，它还管你的回执。`)]}]},strange:{after:1,speaker:`mentor`,pose:`note`,prompt:`第一份异常峰刚看清，给记录员留一个好读的名字？`,options:[{label:`保留“来源待查”。`,lines:[g(`note`,`先留空名。原片有时会为自己找到一个更合适的名字。`)]},{label:`给它起名叫“天外的开水”。`,lines:[v(`smug`,`名字我先不收费。真的录到开水时，记得先取消报警。`)]}]},clearance:{after:1,speaker:`tech`,pose:`count`,prompt:`罗盘盒子我搬来了，拿之前先算算柜台还有几件？`,options:[{label:`先核限量件清单。`,lines:[v(`count`,`七封红边要七张回执。普通水票放旁边，今天照样能用。`)]},{label:`买空能不能倒送星币？`,lines:[v(`smug`,`送你一口焊台余温。星币倒过来还是星币，收据我开正。`,`clink`)]}]},resonance:{after:1,speaker:`chief`,pose:`soft`,prompt:`话筒给你。等发出去前，你想先跟对面说一句什么？`,options:[{label:`这里是第七观测所，准备交班。`,lines:[_(`soft`,`收到。要是远方今天也在值班，就把你的回执好好听完。`)]},{label:`可以跟远方说下班了吗？`,lines:[_(`smile`,`还差最后一轮。一起听完，你第一个去窗边占位置。`)]}]}},k={thirst:[y(`thirst`,`说两句就口干。补给栏里那瓶水，看来留不到换班了。`),y(`thirst`,`爪尖有点涩，旋钮摸起来全是齿。我开始惦记窗上的露水。`)],dry:[y(`dry`,`要是现在摊成纸，我想先把自己垫在那张没签的回执下。`),y(`dry`,`好想舔一滴露水。连话都变薄了，我要先找水，再接着听。`)],woozy:[y(`woozy`,`声音有点重、重影。先写眼前那条，耳机里再念的我不抄。`),y(`woozy`,`〔还听得见吗〕这句在底片上没有，我把它记进现象栏。`)],hallucination:[y(`woozy`,`〔门在左边〕门在左边？先敲自己的台面，跟着两声回来。`,`static`),y(`woozy`,`左、右、□。刚才有一格没读出来，先让耳机静一会儿。`,`static`)]},A={chief:{name:`羽啾`,role:`观测所站长`,poses:[`normal`,`satisfied`,`smile`,`annoyed`,`angry`,`soft`]},mentor:{name:`折影`,role:`西装球头前辈`,poses:[`normal`,`tie`,`note`,`sigh`,`shock`,`pleased`]},tech:{name:`蓝色技术猫`,role:`工程师兼店主`,poses:[`sales`,`smug`,`count`,`repair`,`serious`,`cheer`]},rookie:{name:`一般路过宇宙猫`,role:`信号观测员`,poses:[`wet`,`thirst`,`dry`,`woozy`,`listen`,`happy`]}},j=`longnight-radio:campaign:v3`,M=(e,t=100)=>Math.max(0,Math.min(t,e)),N=new Map([...p,...m].map(e=>[e.id,e])),P=new Map(f.map(e=>[e.id,e])),F=new Map(h.map(e=>[e.id,e])),I=[`arrival`,`repair`,`tune`,`choice`,`ready`,`end`],ee=[`glitch`,`code`,`clue`,`gallery`],te=(e,t)=>`${S[e].id}.${t+1}`,ne=new Map(S.flatMap((e,t)=>e.carriers.map((e,n)=>[te(t,n),{...e,stage:t,key:te(t,n)}]))),re={key:`strange.original`,stage:7,title:`奇异电波原件`,text:`底片上有两路互相错开的短音，中间那一拍干净地留给下一次。解码器补齐了尾段和触发时间，罗盘从这份原件里找到了方向。`};ne.set(re.key,re);var L=Array.from(ne.values()),ie=[...new Set([...S.flatMap(e=>e.art),...Object.values(C).flatMap(e=>e.art),...ee])];function R(e=null){return{version:3,stage:0,phase:`arrival`,queue:[],elapsed:0,work:0,total:0,tuning:.08,module:0,openBay:!1,repairStep:0,connected:[],working:[],drift:0,water:93,san:100,stability:72,warnings:0,coins:0,stock:{water:1},owned:[],records:{},submitted:[],reviewBase:0,reviews:{},clues:[],notebook:!1,buffs:[],events:[],deep:null,capturedStrange:!1,clearance:!1,recovery:null,lock:null,result:null,known:[...e?.known??[]],discovered:[...e?.discovered??[]],gallery:[...e?.gallery??[]],heardRadio:[...e?.heardRadio??[]],options:{sound:!0,reduced:!1,...e?.options}}}var z=e=>S[e.stage],B=e=>z(e).repairs[e.module],ae=e=>ne.get(e),oe=(e,t)=>e.owned.includes(t),se=e=>oe(e,`turbine`)?115:100,ce=e=>e.stability>=72&&oe(e,`decoder`)&&(oe(e,`knob`)||oe(e,`turbine`)),le=()=>h.map(e=>e.code).join(``),ue=e=>e.submitted.filter(e=>!ae(e)?.clue&&e!==re.key).length,de=e=>Math.max(0,ue(e)-e.reviewBase),fe=e=>Object.keys(e.records).filter(t=>!e.submitted.includes(t)),pe=e=>z(e).carriers.flatMap((t,n)=>t.clue?[]:[te(e.stage,n)]),me=e=>e.stage!==0||e.submitted.some(e=>ae(e)?.stage===0),he=e=>pe(e).every(t=>e.working.includes(t))&&(e.stage!==7||e.deep===`skip`||e.capturedStrange);function ge(e,t){e.includes(t)||e.push(t)}function _e(e,t){for(let n of t)ie.includes(n)&&ge(e.gallery,n);e.known.length===ne.size&&ie.every(t=>t===`gallery`||e.gallery.includes(t))&&ge(e.gallery,`gallery`)}function V(e,t){e.lock=null,e.queue.push({id:t,page:0})}function ve(e){let t=e.queue[0];if(!t)return null;let n=z(e),r,i=[];switch(t.id){case`intro`:r=n.intro,i=e.stage===0?[]:n.art.slice(0,1);break;case`outro`:r=n.outro,i=n.art.slice(1);break;case`banter`:{let r=O?.[n.id];if(!r)return null;let i={speaker:r.speaker??(e.stage===0?`chief`:`rookie`),pose:r.pose??(e.stage===0?`annoyed`:`listen`),text:r.prompt};return{id:t.id,line:i,choice:r,page:0,length:1}}case`power-on`:r=D?.lines??[{speaker:`mentor`,pose:`pleased`,text:`电表亮了。现在把游标拧到窄峰，按下捕获。`}],i=[`opening`];break;case`clearout`:r=T,i=[`final-review`];break;case`ending`:({lines:r,art:i}=C[e.result]);break;case`clue`:r=[{speaker:`rookie`,pose:`listen`,text:`这串数字先夹在值班本里。以后要用，把前面的零也念出来。`}],i=[`clue`];break;default:if(t.id.startsWith(`banter-`))r=O?.[n.id]?.options[Number(t.id.slice(7))]?.lines;else if(t.id.startsWith(`branch-`))r=E[t.id.slice(7)],t.id===`branch-deepCaptured`&&(i=[`decode`]);else if(t.id.startsWith(`status-`))r=k?.[t.id.slice(7)];else if(t.id.startsWith(`interlude-`)){let e=n.interludes?.[Number(t.id.slice(10))];r=e?.lines,i=e?.art?[e.art]:[]}else r=t.id===`pass`&&e.stage===5?w.secondPass??w.pass:w[t.id],i=[`first-review`,`chief-review`,`final-review`].filter((t,n)=>n===[2,5,8].indexOf(e.stage))}if(!r?.[t.page])return null;_e(e,i);let a=i.length===2?i[+(t.page>=Math.ceil(r.length/2))]:i[0];return{id:t.id,line:r[t.page],page:t.page,length:r.length,image:a}}function ye(e){return e.phase!==`arrival`||e.queue.length?!1:(V(e,`intro`),!0)}function be(e){let t=z(e);t.choice===`leak`?e.phase=`choice`:(e.phase=`repair`,e.stage===1&&(e.stock.water=(e.stock.water??0)+1),e.stage===5&&(Oe(e,oe(e,`turbine`)?-9:-26),Ee(e,-3)),t.storm&&(Oe(e,oe(e,`turbine`)?-6:-16),De(e,-10)))}function H(e){e.stage+=1,Object.assign(e,{phase:`arrival`,elapsed:0,work:0,module:0,openBay:!1,repairStep:0,connected:[],tuning:z(e).storm?.025:e.stage%2?.94:.07,working:[],buffs:[],lock:null,recovery:null}),V(e,`intro`)}function xe(e){let t=ve(e);return!t||t.choice?!1:t.page+1<t.length?(e.queue[0].page+=1,!0):(e.queue.shift(),t.id===`intro`&&(e.stage===0&&O?.[z(e).id]?V(e,`banter`):be(e)),e.stage===0&&t.id.startsWith(`banter-`)&&be(e),t.id===`outro`&&(e.stage===3&&(e.notebook=!0),e.stage===3&&!e.clues.includes(`page`)&&(ge(e.clues,`page`),_e(e,[`clue`])),e.stage===S.length-1?e.phase=`choice`:H(e)),!0)}function U(e,t){return ve(e)?.choice?.options[t]?(e.queue[0]={id:`banter-${t}`,page:0},!0):!1}function Se(e,t){let n=z(e),r=O?.[n.id],i=`banter:${n.id}`;r&&r.after===t&&!e.events.includes(i)&&(ge(e.events,i),V(e,`banter`))}function Ce(e){if(e.lock||e.queue.length)return;let t=e.water<=22?`dry`:e.san<=20?`hallucination`:e.water<=45?`thirst`:e.san<=42?`woozy`:null;t&&k?.[t]&&!e.events.includes(`warning:${t}`)&&(ge(e.events,`warning:${t}`),V(e,`status-${t}`))}function we(e,t,n=null){Object.assign(e,{phase:`end`,result:t,lock:null,queue:[]}),ge(e.discovered,t),n&&V(e,n),V(e,`ending`)}function Te(e){return e.phase!==`end`||!e.result||e.queue.length?!1:(V(e,`ending`),!0)}function Ee(e,t){e.water=M(e.water+t),e.water<=0&&e.phase!==`end`&&we(e,`bad`)}var De=(e,t)=>{e.san=M(e.san+(t<0&&oe(e,`headphones`)?t/2:t))},Oe=(e,t)=>{e.stability=M(e.stability+t,se(e))};function ke(e){let t=z(e);if(!t.review||e.reviews[t.id])return!1;let n=de(e),r=n>=t.review.quota;return e.reviews[t.id]={passed:r,submitted:n,required:t.review.quota},e.reviewBase=ue(e),r?(e.stage!==8&&(e.stock.ice=(e.stock.ice??0)+1),V(e,e.stage===8?`lastPass`:`pass`)):(e.warnings+=1,e.warnings>=3||e.water<=29?(e.water=0,we(e,`bad`,e.warnings>=3?`final`:`fail`)):(Ee(e,-29),V(e,`fail`))),!0}function Ae(e){let t=z(e).review;return e.queue.length||e.phase===`end`||!t||de(e)<t.quota?!1:ke(e)}function je(e,t){if(!Number.isFinite(t)||t<=0||e.queue.length||![`repair`,`tune`,`ready`].includes(e.phase))return;e.work+=t,e.elapsed+=t,e.total+=t;let n=z(e).storm,r=e.stage===5&&e.phase===`repair`,i=(.034+(n?.029:0)+(r?.017:0)+(e.lock?.024:0))*(oe(e,`flask`)?.7:1);if(Ee(e,-t*i),e.phase===`end`)return;n&&De(e,-t*.15),r&&!oe(e,`turbine`)&&Oe(e,-t*.11);let a=z(e).review;a&&e.work>=a.deadline&&ke(e)||(e.lock&&qe(e,t),Ce(e))}function Me(e,t){if(e.queue.length||e.phase!==`choice`)return!1;if(z(e).choice===`leak`){if(t===`protect`)Ee(e,-12),Oe(e,12);else if(t===`drink`)Ee(e,28),Oe(e,-30);else return!1;return e.phase!==`end`&&(e.phase=`repair`,V(e,t===`protect`?`branch-leakProtect`:`branch-leakDrink`)),!0}return e.stage===7?t===`attempt`&&!ce(e)||t!==`attempt`&&t!==`skip`?!1:(e.deep=t,e.phase=`tune`,e.tuning=.51,V(e,t===`attempt`?`branch-deepAttempt`:`branch-deepSkip`),!0):e.stage===9&&t===`broadcast`&&ue(e)>=24&&(we(e,e.capturedStrange&&e.clearance&&e.stability>=72?`true`:`normal`),!0)}function Ne(e,t){return e.stage!==9||e.phase!==`choice`||e.queue.length||e.clues.length!==h.length||String(t).replace(/[^0-9]/g,``)!==le()?!1:(_e(e,[`code`]),we(e,`hidden`),!0)}function Pe(e,t){return e.phase!==`repair`||e.queue.length||t!==e.module?!1:(e.openBay=!0,!0)}function Fe(e,t){if(!e.openBay||e.phase!==`repair`||e.queue.length)return`idle`;let n=B(e);return n?(n.kind===`wire`?n.steps.includes(t)&&!e.connected.includes(t):t===n.steps[e.repairStep])?(n.kind===`wire`&&e.connected.push(t),e.repairStep+=1,n.kind!==`choice`&&e.repairStep<n.steps.length?`progress`:(Oe(e,e.stage===5||e.stage===6?10:6),e.module+=1,e.openBay=!1,e.repairStep=0,e.connected=[],e.module===z(e).repairs.length&&(e.phase=e.stage===7&&e.deep==null?`choice`:`tune`,e.stage===0&&V(e,`power-on`)),`fixed`)):n.kind===`wire`&&e.connected.includes(t)?`linked`:(n.kind===`screw`&&(e.repairStep=0),Oe(e,-3),Ee(e,-.4),`wrong`):`idle`}var Ie=[.9,.44,.67,.59,.68,.73,.48,.56,.73,.75],Le=e=>(.081-e.stage*.0056)*(oe(e,`knob`)?1.34:1)*(e.buffs.includes(`isotonic`)?1.18:1),Re=e=>.83+.027*Math.sin(e.elapsed*1.42)+.011*Math.sin(e.elapsed*2.3),ze=e=>Math.max(0,48-e.san)*42e-5*(Math.sin(e.elapsed*4.9)+.35*Math.sin(e.elapsed*7.5)),Be=e=>M(e.tuning+(e.options.reduced?0:ze(e)),1);function Ve(e){if(e.recovery)return[{key:`recovery.${e.recovery}`,position:.22+h.findIndex(t=>t.id===e.recovery)*.164,width:Le(e),amplitude:.78,kind:`carrier`,clue:e.recovery,index:0},{key:`noise`,position:.09,width:.065,amplitude:.9,kind:`noise`}];let t=z(e),n=e.working.filter(t=>pe(e).includes(t)).length,r=pe(e)[n],i=t.carriers.map((t,n)=>({...t,key:te(e.stage,n),index:n,width:Le(e),amplitude:t.clue?.55:.92-n*.085,kind:`carrier`})).filter(t=>t.clue||t.key===r||e.working.includes(t.key));return e.stage>=1&&i.push({key:`noise`,position:Ie[e.stage],width:.047,amplitude:.94,kind:`noise`}),e.stage===7&&e.deep===`attempt`&&!r&&i.push({...re,position:Re(e),width:Le(e)*.7,amplitude:.65,kind:`carrier`,index:4,rare:!0}),i}function He(e){let t=Be(e),n=Ve(e),r=n.map(e=>{let n=Math.abs(t-e.position);return{peak:e,delta:n,strength:e.amplitude*Math.exp(-.68*(n/e.width)**2)}}),i=r.filter(e=>e.peak.kind===`carrier`&&e.delta<=e.peak.width+1e-5).sort((e,t)=>e.delta/e.peak.width-t.delta/t.peak.width)[0]??r.reduce((e,t)=>t.strength>e.strength?t:e,{strength:0,delta:1,peak:null}),{peak:a,delta:o}=i,s=!a||o>a.width+1e-5?`search`:a.kind===`noise`?`noise`:e.working.includes(a.key)?`logged`:`locked`;return{...i,status:s,peaks:n}}function Ue(e,t){return e.phase!==`tune`||e.queue.length||!Number.isFinite(t)?!1:(e.tuning=M(t,1),!0)}var We=e=>e.buffs.includes(`coffee`)?1.2:1;function Ge(e){if(e.phase!==`tune`||e.queue.length)return`idle`;if(e.lock)return e.lock=null,`cancelled`;let t=He(e);if(t.status===`noise`)return _e(e,[`glitch`]),`noise`;if(t.status!==`locked`)return t.status;if(t.peak.rare&&!ce(e))return`unstable`;let n=t.peak.rare?12.5:e.recovery?3:4.2+e.stage*.78;return e.lock={key:t.peak.key,progress:0,loss:0,precision:0,seconds:n,rare:!!t.peak.rare},`tracking`}function Ke(e,t){t&&!e.clues.includes(t)&&(e.clues.push(t),_e(e,[`clue`]))}function qe(e,t){let n=e.lock,r=He(e);if(r.status!==`locked`||r.peak.key!==n.key){n.loss+=t,n.progress=Math.max(0,n.progress-t*.9),n.loss>=(n.rare?2.8:2)&&(e.lock=null,De(e,n.rare?-5:0),ge(e.events,`lost`));return}if(n.loss=0,n.progress+=t,n.precision+=t*(1-r.delta/r.peak.width),n.rare&&De(e,-t*.85),n.progress<n.seconds)return;if(e.lock=null,e.recovery){Ke(e,e.recovery),V(e,`clue`);let t=L.find(t=>t.clue===e.recovery);t&&ge(e.known,t.key),e.recovery=null,e.deep??(e.phase=`choice`);return}let i=r.peak,a=i.key,o=n.precision/n.progress>=.85?`perfect`:`stable`;ge(e.working,a),e.records[a]=o,ge(e.known,a);let s=i.clue&&!e.clues.includes(i.clue);Ke(e,i.clue),s&&V(e,`clue`),i.san&&De(e,-i.san),i.flare&&Oe(e,-8),i.rare&&(e.capturedStrange=!0,De(e,-12),_e(e,[`decode`]),V(e,`branch-deepCaptured`)),_e(e,[]);let c=e.working.filter(e=>!ae(e)?.clue).length;(z(e).interludes??[]).forEach(({after:t},n)=>{t===c&&!e.events.includes(`chapter-${e.stage}-${n}`)&&(ge(e.events,`chapter-${e.stage}-${n}`),V(e,`interlude-${n}`))}),!i.clue&&!i.rare&&Se(e,c),i.flare&&!e.events.includes(`odd-flare`)&&(ge(e.events,`odd-flare`),_e(e,[`glitch`]))}function Je(e,t){return e.stage!==7||![`tune`,`choice`].includes(e.phase)||e.queue.length||e.clues.includes(t)||!F.has(t)?!1:(e.recovery=t,e.phase=`tune`,e.lock=null,e.tuning=.96,!0)}function Ye(e){return e.recovery?(e.recovery=null,e.lock=null,e.stage===7&&e.deep==null&&(e.phase=`choice`),!0):!1}function Xe(e){return e.stage!==7||e.deep!==`attempt`||e.capturedStrange||e.queue.length||e.recovery?!1:(e.deep=`skip`,V(e,`branch-deepSkip`),!0)}function Ze(e,t=fe(e)){if(e.phase===`end`||e.queue.length)return{accepted:0,paid:0};let n=0,r=0,i=oe(e,`antenna`)?1.3:1;for(let a of t){let t=ae(a);if(!t||!e.records[a]||e.submitted.includes(a)||(e.submitted.push(a),r+=1,t.clue))continue;let o=S[t.stage],s=o.carriers.filter(e=>!e.clue).length,c=a===re.key?18:Math.round(o.pay/s);e.records[a]===`perfect`&&(c+=2),n+=Math.round(c*i)}return e.coins+=n,{accepted:r,paid:n}}function Qe(e,t){if(e.stage<1||e.phase===`end`||e.queue.length)return!1;let n=P.get(t)??p.find(e=>e.id===t);return!n||e.coins<n.price||n.chapter>e.stage+1||oe(e,t)?!1:(e.coins-=n.price,n.chapter?(e.owned.push(t),t===`turbine`&&Oe(e,12),f.every(t=>oe(e,t.id))&&(e.clearance=!0,Oe(e,14),V(e,`clearout`))):e.stock[t]=(e.stock[t]??0)+1,!0)}function $e(e,t){if(e.phase===`end`||!e.stock[t]||!N.has(t))return!1;switch(--e.stock[t],t){case`water`:Ee(e,25);break;case`isotonic`:Ee(e,55),ge(e.buffs,t);break;case`mint`:De(e,35);break;case`coffee`:De(e,20),ge(e.buffs,t),Ee(e,-5);break;case`tape`:Oe(e,30);break;case`ice`:Ee(e,50)}return!0}function et(e){return e.phase!==`tune`||e.queue.length||!he(e)||!me(e)||e.recovery?!1:(ke(e),e.phase===`end`||(e.phase=`ready`,V(e,`outro`)),!0)}function tt(e){let t=z(e),n=He(e),r=n.peaks.filter(t=>e.working.includes(t.key)),i=t.carriers[0].position,a=e.phase===`repair`?e.module:-1,o=t.storm&&e.module===0&&e.phase!==`end`,s=B(e);return{frequency:t.frequency,tuning:Be(e),target:i,lowBand:o,displayFrequency:o?`213.700`:void 0,stage:e.stage,phase:e.phase===`arrival`?`tutorial`:e.phase===`ready`||e.phase===`choice`?`story`:e.phase===`end`?`done`:e.phase,currentRepair:a,repairs:t.repairs.map((t,n)=>Number(n<e.module)),inspecting:e.openBay,repairKind:s?.kind,repairStep:e.repairStep,repairTotal:s?.steps.length??0,installedWires:s?.kind===`wire`?s.steps.flatMap((t,n)=>e.connected.includes(t)?[n]:[]):void 0,tightenedBolts:s?.kind===`screw`?s.steps.slice(0,e.repairStep).map(e=>[`左上`,`右上`,`左下`,`右下`].indexOf(e)):void 0,spectrum:n.peaks,captured:r.map(e=>e.index),activeBands:t.repairs.length,locked:n.status===`locked`,status:n.status===`logged`?`recorded`:n.status,strength:n.strength,progress:e.lock?Math.min(1,e.lock.progress/e.lock.seconds):e.phase===`repair`?e.module/t.repairs.length:e.working.filter(t=>pe(e).includes(t)).length/pe(e).length,hold:e.lock?Math.min(1,e.lock.progress/e.lock.seconds):null,overload:z(e).storm||e.stability<55,golden:e.clearance,rareHighlight:oe(e,`antenna`)&&e.stage===7&&e.deep===`attempt`}}function nt(e,t){return!t?.id||e.heardRadio.includes(t.id)?!1:(ge(e.heardRadio,t.id),t.bonus&&e.phase!==`end`&&De(e,5),!0)}function rt(e){return e.result===`bad`||e.stage===0&&e.phase!==`tune`&&e.phase!==`ready`?`dark`:!e.result&&(z(e).storm||e.stage===5&&e.phase===`repair`)?`storm`:`normal`}function it(e){try{let t=JSON.parse(e);if(t?.version!==3||!S[t.stage]||!I.includes(t.phase))return R();let n=R(),r={...n,...t,lock:null};for(let e of[`queue`,`connected`,`working`,`owned`,`submitted`,`clues`,`buffs`,`events`,`known`,`discovered`,`gallery`,`heardRadio`])Array.isArray(r[e])||(r[e]=n[e]);for(let e of[`stock`,`records`,`reviews`,`options`])(!r[e]||typeof r[e]!=`object`||Array.isArray(r[e]))&&(r[e]=n[e]);r.owned=[...new Set(r.owned.filter(e=>P.has(e)))],r.clues=[...new Set(r.clues.filter(e=>F.has(e)))],r.gallery=[...new Set(r.gallery.filter(e=>ie.includes(e)))],r.known=[...new Set(r.known.filter(e=>ne.has(e)))],r.submitted=[...new Set(r.submitted.filter(e=>ne.has(e)&&r.records[e]))];let i=(e,r)=>M(Number.isFinite(t[e])?t[e]:n[e],r);if(r.water=i(`water`,100),r.san=i(`san`,100),r.stability=i(`stability`,se(r)),r.tuning=i(`tuning`,1),r.coins=Math.max(0,Number.isSafeInteger(t.coins)?t.coins:0),r.module=Math.trunc(i(`module`,z(r).repairs.length-Number(r.phase===`repair`))),r.options={sound:r.options.sound!==!1,reduced:r.options.reduced===!0},r.phase===`end`&&!Object.hasOwn(C,r.result))return R();for(r.queue=r.queue.filter(e=>typeof e?.id==`string`&&Number.isSafeInteger(e.page)&&e.page>=0);r.queue.length&&!ve(r);)r.queue.shift();return r}catch{return R()}}var at=1e3,ot=1001,st=1002,ct=1003,lt=1004,ut=1005,dt=1006,ft=1007,pt=1008,mt=1009,ht=1010,gt=1011,_t=1012,vt=1013,yt=1014,bt=1015,xt=1016,St=1017,Ct=1018,wt=1020,Tt=35902,Et=35899,Dt=1021,Ot=1022,kt=1023,At=1026,jt=1027,Mt=1028,Nt=1029,Pt=1030,Ft=1031,It=1033,Lt=33776,Rt=33777,zt=33778,Bt=33779,Vt=35840,Ht=35841,Ut=35842,Wt=35843,Gt=36196,Kt=37492,qt=37496,Jt=37488,Yt=37489,Xt=37490,Zt=37491,Qt=37808,$t=37809,en=37810,tn=37811,nn=37812,rn=37813,an=37814,on=37815,sn=37816,cn=37817,ln=37818,un=37819,dn=37820,fn=37821,pn=36492,mn=36494,hn=36495,gn=36283,_n=36284,vn=36285,yn=36286,bn=2300,xn=2301,Sn=2302,Cn=2303,wn=2400,Tn=2401,En=2402,Dn=3200,On=`srgb`,kn=`srgb-linear`,An=`linear`,jn=`srgb`,Mn=7680,Nn=35044,Pn=2e3;function Fn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function In(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ln(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Rn(){let e=Ln(`canvas`);return e.style.display=`block`,e}var zn={};function Bn(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Vn(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function W(...e){e=Vn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function G(...e){e=Vn(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Hn(...e){let t=e.join(` `);t in zn||(zn[t]=!0,W(...e))}function Un(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var Wn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Gn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Kn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),qn=1234567,Jn=Math.PI/180,Yn=180/Math.PI;function Xn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Kn[e&255]+Kn[e>>8&255]+Kn[e>>16&255]+Kn[e>>24&255]+`-`+Kn[t&255]+Kn[t>>8&255]+`-`+Kn[t>>16&15|64]+Kn[t>>24&255]+`-`+Kn[n&63|128]+Kn[n>>8&255]+`-`+Kn[n>>16&255]+Kn[n>>24&255]+Kn[r&255]+Kn[r>>8&255]+Kn[r>>16&255]+Kn[r>>24&255]).toLowerCase()}function Zn(e,t,n){return Math.max(t,Math.min(n,e))}function Qn(e,t){return(e%t+t)%t}function $n(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function er(e,t,n){return e===t?0:(n-e)/(t-e)}function tr(e,t,n){return(1-n)*e+n*t}function nr(e,t,n,r){return tr(e,t,1-Math.exp(-n*r))}function rr(e,t=1){return t-Math.abs(Qn(e,t*2)-t)}function ir(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function ar(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function or(e,t){return e+Math.floor(Math.random()*(t-e+1))}function sr(e,t){return e+Math.random()*(t-e)}function cr(e){return e*(.5-Math.random())}function lr(e){e!==void 0&&(qn=e);let t=qn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function ur(e){return e*Jn}function dr(e){return e*Yn}function fr(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function pr(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function mr(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function hr(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:W(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function gr(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function _r(e,t){if(t.constructor===Float32Array)return e;let n=gr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function vr(e,t){if(t.constructor===Float32Array)return e;let n=gr(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var yr={DEG2RAD:Jn,RAD2DEG:Yn,generateUUID:Xn,clamp:Zn,euclideanModulo:Qn,mapLinear:$n,inverseLerp:er,lerp:tr,damp:nr,pingpong:rr,smoothstep:ir,smootherstep:ar,randInt:or,randFloat:sr,randFloatSpread:cr,seededRandom:lr,degToRad:ur,radToDeg:dr,isPowerOfTwo:fr,ceilPowerOfTwo:pr,floorPowerOfTwo:mr,setQuaternionFromProperEuler:hr,normalize:vr,denormalize:_r},K=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Zn(this.x,e.x,t.x),this.y=Zn(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Zn(this.x,e,t),this.y=Zn(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Zn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},br=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:W(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Zn(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sr.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Zn(this.x,e.x,t.x),this.y=Zn(this.y,e.y,t.y),this.z=Zn(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Zn(this.x,e,t),this.y=Zn(this.y,e,t),this.z=Zn(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return xr.copy(this).projectOnVector(e),this.sub(xr)}reflect(e){return this.sub(xr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Zn(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},xr=new q,Sr=new br,Cr=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Hn(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(wr.makeScale(e,t)),this}rotate(e){return Hn(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(wr.makeRotation(-e)),this}translate(e,t){return Hn(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(wr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},wr=new Cr,Tr=new Cr().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Er=new Cr().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Dr(){let e={enabled:!0,workingColorSpace:kn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=kr(e.r),e.g=kr(e.g),e.b=kr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Ar(e.r),e.g=Ar(e.g),e.b=Ar(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?An:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[kn]:{primaries:t,whitePoint:r,transfer:An,toXYZ:Tr,fromXYZ:Er,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:On},outputColorSpaceConfig:{drawingBufferColorSpace:On}},[On]:{primaries:t,whitePoint:r,transfer:jn,toXYZ:Tr,fromXYZ:Er,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:On}}}),e}var Or=Dr();function kr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ar(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var jr,Mr=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{jr===void 0&&(jr=Ln(`canvas`)),jr.width=e.width,jr.height=e.height;let t=jr.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=jr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Ln(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=kr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(kr(t[e]/255)*255):t[e]=kr(t[e]);return{data:t,width:e.width,height:e.height}}return W(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Nr=0,Pr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Nr++}),this.uuid=Xn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Fr(r[t].image)):e.push(Fr(r[t]))}else e=Fr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Fr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Mr.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(W(`Texture: Unable to serialize Texture.`),{})}var Ir=0,Lr=new q,Rr=class e extends Gn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=ot,i=ot,a=dt,o=pt,s=kt,c=mt,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ir++}),this.uuid=Xn(),this.name=``,this.source=new Pr(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Cr,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Lr).x}get height(){return this.source.getSize(Lr).y}get depth(){return this.source.getSize(Lr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){W(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case at:e.x-=Math.floor(e.x);break;case ot:e.x=e.x<0?0:1;break;case st:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case at:e.y-=Math.floor(e.y);break;case ot:e.y=e.y<0?0:1;break;case st:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Rr.DEFAULT_IMAGE=null,Rr.DEFAULT_MAPPING=300,Rr.DEFAULT_ANISOTROPY=1;var zr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Zn(this.x,e.x,t.x),this.y=Zn(this.y,e.y,t.y),this.z=Zn(this.z,e.z,t.z),this.w=Zn(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Zn(this.x,e,t),this.y=Zn(this.y,e,t),this.z=Zn(this.z,e,t),this.w=Zn(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zn(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Br=class extends Gn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new zr(0,0,e,t),this.scissorTest=!1,this.viewport=new zr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Rr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:dt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Pr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Vr=class extends Br{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Hr=class extends Rr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ct,this.minFilter=ct,this.wrapR=ot,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Ur=class extends Rr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ct,this.minFilter=ct,this.wrapR=ot,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Wr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Gr.setFromMatrixColumn(e,0).length(),i=1/Gr.setFromMatrixColumn(e,1).length(),a=1/Gr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(qr,e,Jr)}lookAt(e,t,n){let r=this.elements;return Zr.subVectors(e,t),Zr.lengthSq()===0&&(Zr.z=1),Zr.normalize(),Yr.crossVectors(n,Zr),Yr.lengthSq()===0&&(Math.abs(n.z)===1?Zr.x+=1e-4:Zr.z+=1e-4,Zr.normalize(),Yr.crossVectors(n,Zr)),Yr.normalize(),Xr.crossVectors(Zr,Yr),r[0]=Yr.x,r[4]=Xr.x,r[8]=Zr.x,r[1]=Yr.y,r[5]=Xr.y,r[9]=Zr.y,r[2]=Yr.z,r[6]=Xr.z,r[10]=Zr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Gr.set(r[0],r[1],r[2]).length(),o=Gr.set(r[4],r[5],r[6]).length(),s=Gr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),Kr.copy(this);let c=1/a,l=1/o,u=1/s;return Kr.elements[0]*=c,Kr.elements[1]*=c,Kr.elements[2]*=c,Kr.elements[4]*=l,Kr.elements[5]*=l,Kr.elements[6]*=l,Kr.elements[8]*=u,Kr.elements[9]*=u,Kr.elements[10]*=u,t.setFromRotationMatrix(Kr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Pn,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Pn,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Gr=new q,Kr=new Wr,qr=new q(0,0,0),Jr=new q(1,1,1),Yr=new q,Xr=new q,Zr=new q,Qr=new Wr,$r=new br,ei=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Zn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Zn(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Zn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Zn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Zn(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Zn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:W(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Qr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Qr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return $r.setFromEuler(this),this.setFromQuaternion($r,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ei.DEFAULT_ORDER=`XYZ`;var ti=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ni=0,ri=new q,ii=new br,ai=new Wr,oi=new q,si=new q,ci=new q,li=new br,ui=new q(1,0,0),di=new q(0,1,0),fi=new q(0,0,1),pi={type:`added`},mi={type:`removed`},hi={type:`childadded`,child:null},gi={type:`childremoved`,child:null},_i=class e extends Gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ni++}),this.uuid=Xn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new q,n=new ei,r=new br,i=new q(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Wr},normalMatrix:{value:new Cr}}),this.matrix=new Wr,this.matrixWorld=new Wr,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ti,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ii.setFromAxisAngle(e,t),this.quaternion.multiply(ii),this}rotateOnWorldAxis(e,t){return ii.setFromAxisAngle(e,t),this.quaternion.premultiply(ii),this}rotateX(e){return this.rotateOnAxis(ui,e)}rotateY(e){return this.rotateOnAxis(di,e)}rotateZ(e){return this.rotateOnAxis(fi,e)}translateOnAxis(e,t){return ri.copy(e).applyQuaternion(this.quaternion),this.position.add(ri.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ui,e)}translateY(e){return this.translateOnAxis(di,e)}translateZ(e){return this.translateOnAxis(fi,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ai.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?oi.copy(e):oi.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),si.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ai.lookAt(si,oi,this.up):ai.lookAt(oi,si,this.up),this.quaternion.setFromRotationMatrix(ai),r&&(ai.extractRotation(r.matrixWorld),ii.setFromRotationMatrix(ai),this.quaternion.premultiply(ii.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(G(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pi),hi.child=e,this.dispatchEvent(hi),hi.child=null):G(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(mi),gi.child=e,this.dispatchEvent(gi),gi.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ai.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ai.multiply(e.parent.matrixWorld)),e.applyMatrix4(ai),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pi),hi.child=e,this.dispatchEvent(hi),hi.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(si,e,ci),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(si,li,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};_i.DEFAULT_UP=new q(0,1,0),_i.DEFAULT_MATRIX_AUTO_UPDATE=!0,_i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var vi=class extends _i{constructor(){super(),this.isGroup=!0,this.type=`Group`}},yi={type:`move`},bi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yi)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},xi={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Si={h:0,s:0,l:0},Ci={h:0,s:0,l:0};function wi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var J=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=On){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Or.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Or.workingColorSpace){return this.r=e,this.g=t,this.b=n,Or.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Or.workingColorSpace){if(e=Qn(e,1),t=Zn(t,0,1),n=Zn(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=wi(i,r,e+1/3),this.g=wi(i,r,e),this.b=wi(i,r,e-1/3)}return Or.colorSpaceToWorking(this,r),this}setStyle(e,t=On){function n(t){t!==void 0&&parseFloat(t)<1&&W(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:W(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);W(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=On){let n=xi[e.toLowerCase()];return n===void 0?W(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=kr(e.r),this.g=kr(e.g),this.b=kr(e.b),this}copyLinearToSRGB(e){return this.r=Ar(e.r),this.g=Ar(e.g),this.b=Ar(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=On){return Or.workingToColorSpace(Ti.copy(this),e),Math.round(Zn(Ti.r*255,0,255))*65536+Math.round(Zn(Ti.g*255,0,255))*256+Math.round(Zn(Ti.b*255,0,255))}getHexString(e=On){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Or.workingColorSpace){Or.workingToColorSpace(Ti.copy(this),t);let n=Ti.r,r=Ti.g,i=Ti.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Or.workingColorSpace){return Or.workingToColorSpace(Ti.copy(this),t),e.r=Ti.r,e.g=Ti.g,e.b=Ti.b,e}getStyle(e=On){Or.workingToColorSpace(Ti.copy(this),e);let t=Ti.r,n=Ti.g,r=Ti.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Si),this.setHSL(Si.h+e,Si.s+t,Si.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Si),e.getHSL(Ci);let n=tr(Si.h,Ci.h,t),r=tr(Si.s,Ci.s,t),i=tr(Si.l,Ci.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ti=new J;J.NAMES=xi;var Ei=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new J(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Di=class extends _i{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ei,this.environmentIntensity=1,this.environmentRotation=new ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Oi=new q,ki=new q,Ai=new q,ji=new q,Mi=new q,Ni=new q,Pi=new q,Fi=new q,Ii=new q,Li=new q,Ri=new zr,zi=new zr,Bi=new zr,Vi=class e{constructor(e=new q,t=new q,n=new q){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Oi.subVectors(e,t),r.cross(Oi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Oi.subVectors(r,t),ki.subVectors(n,t),Ai.subVectors(e,t);let a=Oi.dot(Oi),o=Oi.dot(ki),s=Oi.dot(Ai),c=ki.dot(ki),l=ki.dot(Ai),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ji)!==null&&ji.x>=0&&ji.y>=0&&ji.x+ji.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ji)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ji.x),s.addScaledVector(a,ji.y),s.addScaledVector(o,ji.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Ri.setScalar(0),zi.setScalar(0),Bi.setScalar(0),Ri.fromBufferAttribute(e,t),zi.fromBufferAttribute(e,n),Bi.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Ri,i.x),a.addScaledVector(zi,i.y),a.addScaledVector(Bi,i.z),a}static isFrontFacing(e,t,n,r){return Oi.subVectors(n,t),ki.subVectors(e,t),Oi.cross(ki).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Oi.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),Oi.cross(ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Mi.subVectors(r,n),Ni.subVectors(i,n),Fi.subVectors(e,n);let s=Mi.dot(Fi),c=Ni.dot(Fi);if(s<=0&&c<=0)return t.copy(n);Ii.subVectors(e,r);let l=Mi.dot(Ii),u=Ni.dot(Ii);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Mi,a);Li.subVectors(e,i);let f=Mi.dot(Li),p=Ni.dot(Li);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ni,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Pi.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Pi,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Mi,a).addScaledVector(Ni,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Hi=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Wi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Wi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Wi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,Wi):Wi.fromBufferAttribute(r,t),Wi.applyMatrix4(e.matrixWorld),this.expandByPoint(Wi);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Gi.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Gi.copy(e.boundingBox)),Gi.applyMatrix4(e.matrixWorld),this.union(Gi)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Wi),Wi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Qi),$i.subVectors(this.max,Qi),Ki.subVectors(e.a,Qi),qi.subVectors(e.b,Qi),Ji.subVectors(e.c,Qi),Yi.subVectors(qi,Ki),Xi.subVectors(Ji,qi),Zi.subVectors(Ki,Ji);let t=[0,-Yi.z,Yi.y,0,-Xi.z,Xi.y,0,-Zi.z,Zi.y,Yi.z,0,-Yi.x,Xi.z,0,-Xi.x,Zi.z,0,-Zi.x,-Yi.y,Yi.x,0,-Xi.y,Xi.x,0,-Zi.y,Zi.x,0];return!na(t,Ki,qi,Ji,$i)||(t=[1,0,0,0,1,0,0,0,1],!na(t,Ki,qi,Ji,$i))?!1:(ea.crossVectors(Yi,Xi),t=[ea.x,ea.y,ea.z],na(t,Ki,qi,Ji,$i))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Wi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Wi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Ui[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ui[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ui[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ui[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ui[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ui[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ui[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ui[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ui)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ui=[new q,new q,new q,new q,new q,new q,new q,new q],Wi=new q,Gi=new Hi,Ki=new q,qi=new q,Ji=new q,Yi=new q,Xi=new q,Zi=new q,Qi=new q,$i=new q,ea=new q,ta=new q;function na(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ta.fromArray(e,a);let o=i.x*Math.abs(ta.x)+i.y*Math.abs(ta.y)+i.z*Math.abs(ta.z),s=t.dot(ta),c=n.dot(ta),l=r.dot(ta);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ra=new q,ia=new K,aa=0,oa=class extends Gn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:aa++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Nn,this.updateRanges=[],this.gpuType=bt,this.version=0,this._normalizationScale=e===void 0?void 0:gr(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ia.fromBufferAttribute(this,t),ia.applyMatrix3(e),this.setXY(t,ia.x,ia.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ra.fromBufferAttribute(this,t),ra.applyMatrix3(e),this.setXYZ(t,ra.x,ra.y,ra.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ra.fromBufferAttribute(this,t),ra.applyMatrix4(e),this.setXYZ(t,ra.x,ra.y,ra.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ra.fromBufferAttribute(this,t),ra.applyNormalMatrix(e),this.setXYZ(t,ra.x,ra.y,ra.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ra.fromBufferAttribute(this,t),ra.transformDirection(e),this.setXYZ(t,ra.x,ra.y,ra.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?_r(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?vr(e,this.array):Math.round(e*t)}},sa=class extends oa{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ca=class extends oa{constructor(e,t,n){super(new Uint32Array(e),t,n)}},la=class extends oa{constructor(e,t,n){super(new Float32Array(e),t,n)}},ua=new Hi,da=new q,fa=new q,pa=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ua.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;da.subVectors(e,this.center);let t=da.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(da,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(fa.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(da.copy(e.center).add(fa)),this.expandByPoint(da.copy(e.center).sub(fa))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ma=0,ha=new Wr,ga=new _i,_a=new q,va=new Hi,ya=new Hi,ba=new q,xa=class e extends Gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ma++}),this.uuid=Xn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Fn(e)?ca:sa)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Cr().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ha.makeRotationFromQuaternion(e),this.applyMatrix4(ha),this}rotateX(e){return ha.makeRotationX(e),this.applyMatrix4(ha),this}rotateY(e){return ha.makeRotationY(e),this.applyMatrix4(ha),this}rotateZ(e){return ha.makeRotationZ(e),this.applyMatrix4(ha),this}translate(e,t,n){return ha.makeTranslation(e,t,n),this.applyMatrix4(ha),this}scale(e,t,n){return ha.makeScale(e,t,n),this.applyMatrix4(ha),this}lookAt(e){return ga.lookAt(e),ga.updateMatrix(),this.applyMatrix4(ga.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_a).negate(),this.translate(_a.x,_a.y,_a.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new la(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&W(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];va.setFromBufferAttribute(n),this.morphTargetsRelative?(ba.addVectors(this.boundingBox.min,va.min),this.boundingBox.expandByPoint(ba),ba.addVectors(this.boundingBox.max,va.max),this.boundingBox.expandByPoint(ba)):(this.boundingBox.expandByPoint(va.min),this.boundingBox.expandByPoint(va.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&G(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)G(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new q,1/0);else if(e){let n=this.boundingSphere.center;if(va.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ya.setFromBufferAttribute(n),this.morphTargetsRelative?(ba.addVectors(va.min,ya.min),va.expandByPoint(ba),ba.addVectors(va.max,ya.max),va.expandByPoint(ba)):(va.expandByPoint(ya.min),va.expandByPoint(ya.max))}va.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)ba.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(ba));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)ba.fromBufferAttribute(a,t),o&&(_a.fromBufferAttribute(e,t),ba.add(_a)),r=Math.max(r,n.distanceToSquared(ba))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&G(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){G(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new oa(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new q,s[e]=new q;let l=new q,u=new q,d=new q,f=new K,p=new K,m=new K,h=new q,g=new q;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new q,b=new q,x=new q,S=new q;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new oa(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new q,i=new q,a=new q,o=new q,s=new q,c=new q,l=new q,u=new q;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ba.fromBufferAttribute(e,t),ba.normalize(),e.setXYZ(t,ba.x,ba.y,ba.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new oa(a,r,i)}if(this.index===null)return W(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Sa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Nn,this.updateRanges=[],this.version=0,this.uuid=Xn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ca(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Ca(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Ca(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Xn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var wa=new q,Ta=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:gr(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)wa.fromBufferAttribute(this,t),wa.applyMatrix4(e),this.setXYZ(t,wa.x,wa.y,wa.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wa.fromBufferAttribute(this,t),wa.applyNormalMatrix(e),this.setXYZ(t,wa.x,wa.y,wa.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wa.fromBufferAttribute(this,t),wa.transformDirection(e),this.setXYZ(t,wa.x,wa.y,wa.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Bn(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new oa(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Bn(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?_r(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?vr(e,this.data.array):Math.round(e*t)}},Ea=new q,Da=new q,Oa=new Cr,ka=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Ea.subVectors(n,t).cross(Da.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Ea),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Oa.getNormalMatrix(e),r=this.coplanarPoint(Ea).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Aa=0,ja=class extends Gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Aa++}),this.uuid=Xn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new J(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Mn,this.stencilZFail=Mn,this.stencilZPass=Mn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){W(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?W(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new J().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ka().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new K().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Ma=class extends ja{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new J(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Na,Pa=new q,Fa=new q,Ia=new q,La=new K,Ra=new K,za=new Wr,Ba=new q,Va=new q,Ha=new q,Ua=new K,Wa=new K,Ga=new K,Ka=class extends _i{constructor(e=new Ma){if(super(),this.isSprite=!0,this.type=`Sprite`,Na===void 0){Na=new xa;let e=new Sa(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Na.setIndex([0,1,2,0,2,3]),Na.setAttribute(`position`,new Ta(e,3,0,!1)),Na.setAttribute(`uv`,new Ta(e,2,3,!1))}this.geometry=Na,this.material=e,this.center=new K(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&G(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Fa.setFromMatrixScale(this.matrixWorld),za.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Ia.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Fa.multiplyScalar(-Ia.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;qa(Ba.set(-.5,-.5,0),Ia,a,Fa,r,i),qa(Va.set(.5,-.5,0),Ia,a,Fa,r,i),qa(Ha.set(.5,.5,0),Ia,a,Fa,r,i),Ua.set(0,0),Wa.set(1,0),Ga.set(1,1);let o=e.ray.intersectTriangle(Ba,Va,Ha,!1,Pa);if(o===null&&(qa(Va.set(-.5,.5,0),Ia,a,Fa,r,i),Wa.set(0,1),o=e.ray.intersectTriangle(Ba,Ha,Va,!1,Pa),o===null))return;let s=e.ray.origin.distanceTo(Pa);s<e.near||s>e.far||t.push({distance:s,point:Pa.clone(),uv:Vi.getInterpolation(Pa,Ba,Va,Ha,Ua,Wa,Ga,new K),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function qa(e,t,n,r,i,a){La.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Ra.copy(La):(Ra.x=a*La.x-i*La.y,Ra.y=i*La.x+a*La.y),e.copy(t),e.x+=Ra.x,e.y+=Ra.y,e.applyMatrix4(za)}var Ja=new q,Ya=new q,Xa=new q,Za=new q,Qa=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ja)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ja.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ja.copy(this.origin).addScaledVector(this.direction,t),Ja.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Ya.copy(e).add(t).multiplyScalar(.5),Xa.copy(t).sub(e).normalize(),Za.copy(this.origin).sub(Ya);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Xa),o=Za.dot(this.direction),s=-Za.dot(Xa),c=Za.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Ya).addScaledVector(Xa,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ja.subVectors(e.center,this.origin);let n=Ja.dot(this.direction),r=Ja.dot(Ja)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Ja)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,ne=O-P*A,re=k-F*A,L=j-P*N,ie=M-F*N,R=L*re-ie*ne,z=ee*ie-te*L,B=ne*te-re*ee;if(r){if(R<0||z<0||B<0)return null}else if((R<0||z<0||B<0)&&(R>0||z>0||B>0))return null;let ae=R+z+B;if(ae===0)return null;let oe=I*(R*D+z*A+B*N);return(ae>0?oe<0:oe>0)?null:this.at(oe/ae,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$a=class extends ja{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new J(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},eo=new Wr,to=new Qa,no=new pa,ro=new q,io=new q,ao=new q,oo=new q,so=new q,co=new q,lo=new q,uo=new q,fo=class extends _i{constructor(e=new xa,t=new $a){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){co.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(so.fromBufferAttribute(s,e),a?co.addScaledVector(so,r):co.addScaledVector(so.sub(t),r))}t.add(co)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),no.copy(n.boundingSphere),no.applyMatrix4(i),to.copy(e.ray).recast(e.near),no.containsPoint(to.origin)===!1&&(to.intersectSphere(no,ro)===null||to.origin.distanceToSquared(ro)>(e.far-e.near)**2)||(eo.copy(i).invert(),to.copy(e.ray).applyMatrix4(eo),(n.boundingBox===null||to.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,to)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=mo(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=mo(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=mo(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=mo(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function po(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;uo.copy(s),uo.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(uo);return l<n.near||l>n.far?null:{distance:l,point:uo.clone(),object:e}}function mo(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,io),e.getVertexPosition(c,ao),e.getVertexPosition(l,oo);let u=po(e,t,n,r,io,ao,oo,lo);if(u){let e=new q;Vi.getBarycoord(lo,io,ao,oo,e),i&&(u.uv=Vi.getInterpolatedAttribute(i,s,c,l,e,new K)),a&&(u.uv1=Vi.getInterpolatedAttribute(a,s,c,l,e,new K)),o&&(u.normal=Vi.getInterpolatedAttribute(o,s,c,l,e,new q),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new q,materialIndex:0};Vi.getNormal(io,ao,oo,t.normal),u.face=t,u.barycoord=e}return u}var ho=class extends Rr{constructor(e=null,t=1,n=1,r,i,a,o,s,c=ct,l=ct,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},go=new pa,_o=new K(.5,.5),vo=new q,yo=class{constructor(e=new ka,t=new ka,n=new ka,r=new ka,i=new ka,a=new ka){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Pn,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),go.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),go.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(go)}intersectsSprite(e){return go.center.set(0,0,0),go.radius=.7071067811865476+_o.distanceTo(e.center),go.applyMatrix4(e.matrixWorld),this.intersectsSphere(go)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(vo.x=r.normal.x>0?e.max.x:e.min.x,vo.y=r.normal.y>0?e.max.y:e.min.y,vo.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(vo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bo=new Wr,xo=class e{constructor(){this.coordinateSystem=Pn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];bo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new yo),n[e].setFromProjectionMatrix(bo,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new yo),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},So=class extends ja{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new J(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Co=new q,wo=new q,To=new Wr,Eo=new Qa,Do=new pa,Oo=new q,ko=new q,Ao=class extends _i{constructor(e=new xa,t=new So){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Co.fromBufferAttribute(t,e-1),wo.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Co.distanceTo(wo);e.setAttribute(`lineDistance`,new la(n,1))}else W(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Do.copy(n.boundingSphere),Do.applyMatrix4(r),Do.radius+=i,e.ray.intersectsSphere(Do)===!1)return;To.copy(r).invert(),Eo.copy(e.ray).applyMatrix4(To);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=jo(this,e,Eo,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=jo(this,e,Eo,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=jo(this,e,Eo,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=jo(this,e,Eo,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function jo(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Co.fromBufferAttribute(s,i),wo.fromBufferAttribute(s,a),n.distanceSqToSegment(Co,wo,Oo,ko)>r)return;Oo.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Oo);if(!(c<t.near||c>t.far))return{distance:c,point:ko.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Mo=new q,No=new q,Po=class extends Ao{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Mo.fromBufferAttribute(t,e),No.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Mo.distanceTo(No);e.setAttribute(`lineDistance`,new la(n,1))}else W(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Fo=class extends ja{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new J(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Io=new Wr,Lo=new Qa,Ro=new pa,zo=new q,Bo=class extends _i{constructor(e=new xa,t=new Fo){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(r),Ro.radius+=i,e.ray.intersectsSphere(Ro)===!1)return;Io.copy(r).invert(),Lo.copy(e.ray).applyMatrix4(Io);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);zo.fromBufferAttribute(l,n),Vo(zo,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)zo.fromBufferAttribute(l,a),Vo(zo,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Vo(e,t,n,r,i,a,o){let s=Lo.distanceSqToPoint(e);if(s<n){let n=new q;Lo.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ho=class extends Rr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Uo=class extends Rr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Wo=class extends Rr{constructor(e,t,n=yt,r,i,a,o=ct,s=ct,c,l=At,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Pr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Go=class extends Wo{constructor(e,t=yt,n=301,r,i,a=ct,o=ct,s,c=At){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ko=class extends Rr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},qo=class e extends xa{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new la(c,3)),this.setAttribute(`normal`,new la(l,3)),this.setAttribute(`uv`,new la(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new q;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Jo=class e extends xa{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new q,l=new K;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new la(a,3)),this.setAttribute(`normal`,new la(o,3)),this.setAttribute(`uv`,new la(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Yo=class e extends xa{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new la(u,3)),this.setAttribute(`normal`,new la(d,3)),this.setAttribute(`uv`,new la(f,2));function _(){let a=new q,_=new q,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new K,m=new q,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Xo=class e extends xa{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new la(i,3)),this.setAttribute(`normal`,new la(i.slice(),3)),this.setAttribute(`uv`,new la(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new q,r=new q,i=new q;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new q;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new q;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new q,t=new q,n=new q,r=new q,o=new K,s=new K,c=new K;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Zo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){W(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new K:new q);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new q,r=[],i=[],a=[],o=new q,s=new Wr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new q)}i[0]=new q,a[0]=new q;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Zn(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Zn(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Qo=class extends Zo{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new K){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$o=class extends Qo{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function es(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var ts=new q,ns=new q,rs=new es,is=new es,as=new es,os=class extends Zo{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new q){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(ns.subVectors(r[0],r[1]).add(r[0]),c=ns);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ts.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ts),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),rs.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),is.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),as.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(rs.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),is.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),as.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(rs.calc(s),is.calc(s),as.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new q().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ss(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function cs(e,t){let n=1-e;return n*n*t}function ls(e,t){return 2*(1-e)*e*t}function us(e,t){return e*e*t}function ds(e,t,n,r){return cs(e,t)+ls(e,n)+us(e,r)}function fs(e,t){let n=1-e;return n*n*n*t}function ps(e,t){let n=1-e;return 3*n*n*e*t}function ms(e,t){return 3*(1-e)*e*e*t}function hs(e,t){return e*e*e*t}function gs(e,t,n,r,i){return fs(e,t)+ps(e,n)+ms(e,r)+hs(e,i)}var _s=class extends Zo{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(gs(e,r.x,i.x,a.x,o.x),gs(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},vs=class extends Zo{constructor(e=new q,t=new q,n=new q,r=new q){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new q){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(gs(e,r.x,i.x,a.x,o.x),gs(e,r.y,i.y,a.y,o.y),gs(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ys=class extends Zo{constructor(e=new K,t=new K){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bs=class extends Zo{constructor(e=new q,t=new q){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new q){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xs=class extends Zo{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ds(e,r.x,i.x,a.x),ds(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ss=class extends Zo{constructor(e=new q,t=new q,n=new q){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new q){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ds(e,r.x,i.x,a.x),ds(e,r.y,i.y,a.y),ds(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cs=class extends Zo{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new K){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(ss(o,s.x,c.x,l.x,u.x),ss(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this}},ws=Object.freeze({__proto__:null,ArcCurve:$o,CatmullRomCurve3:os,CubicBezierCurve:_s,CubicBezierCurve3:vs,EllipseCurve:Qo,LineCurve:ys,LineCurve3:bs,QuadraticBezierCurve:xs,QuadraticBezierCurve3:Ss,SplineCurve:Cs}),Ts=class extends Zo{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new ws[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new ws[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Es=class extends Ts{constructor(e){super(),this.type=`Path`,this.currentPoint=new K,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ys(this.currentPoint.clone(),new K(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new xs(this.currentPoint.clone(),new K(e,t),new K(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new _s(this.currentPoint.clone(),new K(e,t),new K(n,r),new K(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Cs([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Qo(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ds=class extends Es{constructor(e){super(e),this.uuid=Xn(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Es().fromJSON(n))}return this}};function Os(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ks(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=Is(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return js(a,o,n,s,c,l,0),o}function ks(e,t,n,r,i){let a;if(i===oc(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=rc(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=rc(i/r|0,e[i],e[i+1],a);return a&&Ys(a,a.next)&&(ic(a),a=a.next),a}function As(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Ys(n,n.next)||Js(n.prev,n,n.next)===0)){if(ic(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function js(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Vs(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?Ns(e,r,i,a):Ms(e))t.push(c.i,e.i,l.i),ic(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=Ps(As(e),t),js(e,t,n,r,i,a,2)):o===2&&Fs(e,t,n,r,i,a):js(As(e),t,n,r,i,a,1);break}}}function Ms(e){let t=e.prev,n=e,r=e.next;if(Js(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Ks(i,s,a,c,o,l,m.x,m.y)&&Js(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Ns(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Js(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=Us(p,m,t,n,r),v=Us(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ks(s,u,c,d,l,f,y.x,y.y)&&Js(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ks(s,u,c,d,l,f,b.x,b.y)&&Js(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Ks(s,u,c,d,l,f,y.x,y.y)&&Js(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Ks(s,u,c,d,l,f,b.x,b.y)&&Js(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Ps(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Ys(r,i)&&Xs(r,n,n.next,i)&&ec(r,i)&&ec(i,r)&&(t.push(r.i,n.i,i.i),ic(n),ic(n.next),n=e=i),n=n.next}while(n!==e);return As(n)}function Fs(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&qs(o,e)){let s=nc(o,e);o=As(o,o.next),s=As(s,s.next),js(o,t,n,r,i,a,0),js(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function Is(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ks(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(Ws(o))}i.sort(Ls);for(let e=0;e<i.length;e++)n=Rs(i[e],n);return n}function Ls(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function Rs(e,t){let n=zs(e,t);if(!n)return t;let r=nc(n,e);return As(r,r.next),As(n,n.next)}function zs(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Ys(e,n))return n;do{if(Ys(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Gs(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);ec(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&Bs(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function Bs(e,t){return Js(e.prev,e,t.prev)<0&&Js(t.next,e,e.next)<0}function Vs(e,t,n,r){let i=e;do i.z===0&&(i.z=Us(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Hs(i)}function Hs(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function Us(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function Ws(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Gs(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Ks(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Gs(e,t,n,r,i,a,o,s)}function qs(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!$s(e,t)&&(ec(e,t)&&ec(t,e)&&tc(e,t)&&(Js(e.prev,e,t.prev)||Js(e,t.prev,t))||Ys(e,t)&&Js(e.prev,e,e.next)>0&&Js(t.prev,t,t.next)>0)}function Js(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Ys(e,t){return e.x===t.x&&e.y===t.y}function Xs(e,t,n,r){let i=Qs(Js(e,t,n)),a=Qs(Js(e,t,r)),o=Qs(Js(n,r,e)),s=Qs(Js(n,r,t));return!!(i!==a&&o!==s||i===0&&Zs(e,n,t)||a===0&&Zs(e,r,t)||o===0&&Zs(n,e,r)||s===0&&Zs(n,t,r))}function Zs(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Qs(e){return e>0?1:e<0?-1:0}function $s(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Xs(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function ec(e,t){return Js(e.prev,e,e.next)<0?Js(e,t,e.next)>=0&&Js(e,e.prev,t)>=0:Js(e,t,e.prev)<0||Js(e,e.next,t)<0}function tc(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function nc(e,t){let n=ac(e.i,e.x,e.y),r=ac(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function rc(e,t,n,r){let i=ac(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function ic(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function ac(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function oc(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var sc=class{static triangulate(e,t,n=2){return Os(e,t,n)}},cc=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];lc(e),uc(n,e);let a=e.length;t.forEach(lc);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,uc(n,t[e]);let o=sc.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function lc(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function uc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var dc=class e extends xa{constructor(e=new Ds([new K(.5,.5),new K(-.5,.5),new K(-.5,-.5),new K(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new la(r,3)),this.setAttribute(`uv`,new la(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?fc:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new q,b=new q,x=new q}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!cc.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];cc.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||G(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new K(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new K(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=cc.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);L(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);L(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=cc.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),L(x.x,x.y,x.z)):L(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),L(x.x,x.y,x.z)):L(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);L(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?L(i.x,i.y+g[s-1].y,g[s-1].x+n):L(i.x,i.y,c+n)}}}te(),ne();function te(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];ie(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];ie(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];ie(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ne(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);R(t+r+n,t+i+n,t+i+a,t+r+a)}}}function L(e,t,n){a.push(e),a.push(t),a.push(n)}function ie(e,t,i){z(e),z(t),z(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);B(o[0]),B(o[1]),B(o[2])}function R(e,t,i,a){z(e),z(t),z(a),z(t),z(i),z(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);B(s[0]),B(s[1]),B(s[3]),B(s[1]),B(s[2]),B(s[3])}function z(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function B(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return pc(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new ws[i.type]().fromJSON(i)),new e(r,t.options)}},fc={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new K(a,o),new K(s,c),new K(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new K(o,1-c),new K(l,1-d),new K(f,1-m),new K(h,1-_)]:[new K(s,1-c),new K(u,1-d),new K(p,1-m),new K(g,1-_)]}};function pc(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var mc=class e extends Xo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},hc=class e extends xa{constructor(e=[new K(0,-.5),new K(.5,0),new K(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=Zn(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new q,d=new K,f=new q,p=new q,m=new q,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new la(a,3)),this.setAttribute(`uv`,new la(o,2)),this.setAttribute(`normal`,new la(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},gc=class e extends xa{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new la(p,3)),this.setAttribute(`normal`,new la(m,3)),this.setAttribute(`uv`,new la(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},_c=class e extends xa{constructor(e=new Ds([new K(0,.5),new K(-.5,-.5),new K(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new la(r,3)),this.setAttribute(`normal`,new la(i,3)),this.setAttribute(`uv`,new la(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;cc.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];cc.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=cc.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return vc(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function vc(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var yc=class e extends xa{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new q,d=new q,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new la(p,3)),this.setAttribute(`normal`,new la(m,3)),this.setAttribute(`uv`,new la(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},bc=class e extends xa{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new q,f=new q,p=new q;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new la(c,3)),this.setAttribute(`normal`,new la(l,3)),this.setAttribute(`uv`,new la(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},xc=class e extends xa{constructor(e=new Ss(new q(-1,-1,0),new q(-1,1,0),new q(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new q,s=new q,c=new K,l=new q,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new la(u,3)),this.setAttribute(`normal`,new la(d,3)),this.setAttribute(`uv`,new la(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ws[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Sc(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(wc(i))i.isRenderTargetTexture?(W(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(wc(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Cc(e){let t={};for(let n=0;n<e.length;n++){let r=Sc(e[n]);for(let e in r)t[e]=r[e]}return t}function wc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Tc(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Ec(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Or.workingColorSpace}var Dc={clone:Sc,merge:Cc},Oc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ac=class extends ja{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Oc,this.fragmentShader=kc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Sc(e.uniforms),this.uniformsGroups=Tc(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new J().setHex(r.value);break;case`v2`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new zr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Cr().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Wr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},jc=class extends Ac{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Mc=class extends ja{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new J(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new J(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Nc=class extends Mc{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new K(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Zn(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new J(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new J(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new J(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Hn(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Hn(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},Pc=class extends ja{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Dn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Fc=class extends ja{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ic(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Lc(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Rc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},zc=class extends Rc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wn,endingEnd:wn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Tn:i=e,o=2*t-n;break;case En:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Tn:a=e,s=2*n-t;break;case En:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Bc=class extends Rc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Vc=class extends Rc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Hc=class extends Rc{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Gc(n,t,g,y,r);i[p]=Uc(x,o,_,b,m)}return i}};function Uc(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Wc(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Gc(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Uc(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Wc(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Kc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Ic(t,this.TimeBufferType),this.values=Ic(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ic(e.times,Array),values:Ic(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Lc(e.settings)&&(n.settings={inTangents:Ic(e.settings.inTangents,Array),outTangents:Ic(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Vc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Bc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new zc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Hc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case bn:t=this.InterpolantFactoryMethodDiscrete;break;case xn:t=this.InterpolantFactoryMethodLinear;break;case Sn:t=this.InterpolantFactoryMethodSmooth;break;case Cn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return W(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return bn;case this.InterpolantFactoryMethodLinear:return xn;case this.InterpolantFactoryMethodSmooth:return Sn;case this.InterpolantFactoryMethodBezier:return Cn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Lc(this.settings)&&(qc(this.settings.inTangents,e),qc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Lc(this.settings)&&(Jc(this.settings.inTangents,e),Jc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(G(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(G(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){G(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){G(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&In(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){G(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Sn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Lc(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function qc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Jc(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Kc.prototype.ValueTypeName=``,Kc.prototype.TimeBufferType=Float32Array,Kc.prototype.ValueBufferType=Float32Array,Kc.prototype.DefaultInterpolation=xn;var Yc=class extends Kc{constructor(e,t,n){super(e,t,n)}};Yc.prototype.ValueTypeName=`bool`,Yc.prototype.ValueBufferType=Array,Yc.prototype.DefaultInterpolation=bn,Yc.prototype.InterpolantFactoryMethodLinear=void 0,Yc.prototype.InterpolantFactoryMethodSmooth=void 0;var Xc=class extends Kc{constructor(e,t,n,r){super(e,t,n,r)}};Xc.prototype.ValueTypeName=`color`;var Zc=class extends Kc{constructor(e,t,n,r){super(e,t,n,r)}};Zc.prototype.ValueTypeName=`number`;var Qc=class extends Rc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)br.slerpFlat(i,0,a,c-o,a,c,s);return i}},$c=class extends Kc{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Qc(this.times,this.values,this.getValueSize(),e)}};$c.prototype.ValueTypeName=`quaternion`,$c.prototype.InterpolantFactoryMethodSmooth=void 0;var el=class extends Kc{constructor(e,t,n){super(e,t,n)}};el.prototype.ValueTypeName=`string`,el.prototype.ValueBufferType=Array,el.prototype.DefaultInterpolation=bn,el.prototype.InterpolantFactoryMethodLinear=void 0,el.prototype.InterpolantFactoryMethodSmooth=void 0;var tl=class extends Kc{constructor(e,t,n,r){super(e,t,n,r)}};tl.prototype.ValueTypeName=`vector`;var nl={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(rl(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!rl(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function rl(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var il=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},al=class{constructor(e){this.manager=e===void 0?il:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};al.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var ol=new WeakMap,sl=class extends al{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=nl.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=ol.get(a);e===void 0&&(e=[],ol.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=Ln(`img`);function s(){l(),t&&t(this);let n=ol.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}ol.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),nl.remove(`image:${e}`);let n=ol.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}ol.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),nl.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},cl=class extends al{constructor(e){super(e)}load(e,t,n,r){let i=new Rr,a=new sl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},ll=class extends _i{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new J(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},ul=class extends ll{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(_i.DEFAULT_UP),this.updateMatrix(),this.groundColor=new J(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},dl=new Wr,fl=new q,pl=new q,ml=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new K(512,512),this.mapType=mt,this.map=null,this.mapPass=null,this.matrix=new Wr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yo,this._frameExtents=new K(1,1),this._viewportCount=1,this._viewports=[new zr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;fl.setFromMatrixPosition(e.matrixWorld),t.position.copy(fl),pl.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(pl),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){dl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(dl,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(dl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},hl=new q,gl=new br,_l=new q,vl=class extends _i{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Wr,this.projectionMatrix=new Wr,this.projectionMatrixInverse=new Wr,this.coordinateSystem=Pn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(hl,gl,_l),_l.x===1&&_l.y===1&&_l.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hl,gl,_l.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(hl,gl,_l),_l.x===1&&_l.y===1&&_l.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hl,gl,_l.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},yl=new q,bl=new K,xl=new K,Sl=class extends vl{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Yn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Jn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Yn*2*Math.atan(Math.tan(Jn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){yl.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(yl.x,yl.y).multiplyScalar(-e/yl.z),yl.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(yl.x,yl.y).multiplyScalar(-e/yl.z)}getViewSize(e,t){return this.getViewBounds(e,bl,xl),t.subVectors(xl,bl)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Jn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Cl=class extends ml{constructor(){super(new Sl(90,1,.5,500)),this.isPointLightShadow=!0}},wl=class extends ll{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Cl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Tl=class extends vl{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},El=class extends ml{constructor(){super(new Tl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Dl=class extends ll{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(_i.DEFAULT_UP),this.updateMatrix(),this.target=new _i,this.shadow=new El}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ol=-90,kl=1,Al=class extends _i{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Sl(Ol,kl,e,t);r.layers=this.layers,this.add(r);let i=new Sl(Ol,kl,e,t);i.layers=this.layers,this.add(i);let a=new Sl(Ol,kl,e,t);a.layers=this.layers,this.add(a);let o=new Sl(Ol,kl,e,t);o.layers=this.layers,this.add(o);let s=new Sl(Ol,kl,e,t);s.layers=this.layers,this.add(s);let c=new Sl(Ol,kl,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},jl=class extends Sl{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Ml=`\\[\\]\\.:\\/`,Nl=RegExp(`[\\[\\]\\.:\\/]`,`g`),Pl=`[^\\[\\]\\.:\\/]`,Fl=`[^`+Ml.replace(`\\.`,``)+`]`,Il=`((?:WC+[\\/:])*)`.replace(`WC`,Pl),Ll=`(WCOD+)?`.replace(`WCOD`,Fl),Rl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Pl),zl=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Pl),Bl=RegExp(`^`+Il+Ll+Rl+zl+`$`),Vl=[`material`,`materials`,`bones`,`map`],Hl=class{constructor(e,t,n){let r=n||Ul.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ul=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Nl,``)}static parseTrackName(e){let t=Bl.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Vl.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){W(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){G(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){G(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){G(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){G(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){G(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){G(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){G(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){G(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){G(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){G(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ul.Composite=Hl,Ul.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ul.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ul.prototype.GetterByBindingType=[Ul.prototype._getValue_direct,Ul.prototype._getValue_array,Ul.prototype._getValue_arrayElement,Ul.prototype._getValue_toArray],Ul.prototype.SetterByBindingTypeAndVersioning=[[Ul.prototype._setValue_direct,Ul.prototype._setValue_direct_setNeedsUpdate,Ul.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ul.prototype._setValue_array,Ul.prototype._setValue_array_setNeedsUpdate,Ul.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ul.prototype._setValue_arrayElement,Ul.prototype._setValue_arrayElement_setNeedsUpdate,Ul.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ul.prototype._setValue_fromArray,Ul.prototype._setValue_fromArray_setNeedsUpdate,Ul.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Wl=new Wr,Gl=class{constructor(e,t,n=0,r=1/0){this.ray=new Qa(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ti,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):G(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return Wl.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Wl),this}intersectObject(e,t=!0,n=[]){return ql(e,this,n,t),n.sort(Kl),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)ql(e[r],this,n,t);return n.sort(Kl),n}};function Kl(e,t){return e.distance-t.distance}function ql(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)ql(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var Jl=class extends Po{constructor(e=10,t=10,n=4473924,r=8947848){n=new J(n),r=new J(r);let i=t/2,a=e/t,o=e/2,s=[],c=[];for(let e=0,l=0,u=-o;e<=t;e++,u+=a){s.push(-o,0,u,o,0,u),s.push(u,0,-o,u,0,o);let t=e===i?n:r;t.toArray(c,l),l+=3,t.toArray(c,l),l+=3,t.toArray(c,l),l+=3,t.toArray(c,l),l+=3}let l=new xa;l.setAttribute(`position`,new la(s,3)),l.setAttribute(`color`,new la(c,3));let u=new So({vertexColors:!0,toneMapped:!1});super(l,u),this.type=`GridHelper`}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function Yl(e,t,n,r){let i=Xl(r);switch(n){case Dt:return e*t;case Mt:case Nt:return e*t/i.components*i.byteLength;case Pt:case Ft:return e*t*2/i.components*i.byteLength;case Ot:return e*t*3/i.components*i.byteLength;case kt:case It:return e*t*4/i.components*i.byteLength;case Lt:case Rt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case zt:case Bt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ht:case Wt:return Math.max(e,16)*Math.max(t,8)/4;case Vt:case Ut:return Math.max(e,8)*Math.max(t,8)/2;case Gt:case Kt:case Jt:case Yt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case qt:case Xt:case Zt:case Qt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case $t:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case en:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case tn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case nn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case rn:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case an:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case on:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case sn:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case cn:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case ln:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case un:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case dn:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case fn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case pn:case mn:case hn:return Math.ceil(e/4)*Math.ceil(t/4)*16;case gn:case _n:return Math.ceil(e/4)*Math.ceil(t/4)*8;case vn:case yn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Xl(e){switch(e){case mt:case ht:return{byteLength:1,components:1};case _t:case gt:case xt:return{byteLength:2,components:1};case St:case Ct:return{byteLength:2,components:4};case yt:case vt:case bt:return{byteLength:4,components:1};case Tt:case Et:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?W(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Zl(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Ql(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var $l={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new J(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Cr},alphaMap:{value:null},alphaMapTransform:{value:new Cr},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Cr}},envmap:{envMap:{value:null},envMapRotation:{value:new Cr},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Cr}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Cr}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Cr},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Cr},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Cr},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Cr}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Cr}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Cr}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new J(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new J(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Cr},alphaTest:{value:0},uvTransform:{value:new Cr}},sprite:{diffuse:{value:new J(0xffffff)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Cr},alphaMap:{value:null},alphaMapTransform:{value:new Cr},alphaTest:{value:0}}},eu={basic:{uniforms:Cc([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:$l.meshbasic_vert,fragmentShader:$l.meshbasic_frag},lambert:{uniforms:Cc([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new J(0)},envMapIntensity:{value:1}}]),vertexShader:$l.meshlambert_vert,fragmentShader:$l.meshlambert_frag},phong:{uniforms:Cc([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new J(0)},specular:{value:new J(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:$l.meshphong_vert,fragmentShader:$l.meshphong_frag},standard:{uniforms:Cc([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new J(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$l.meshphysical_vert,fragmentShader:$l.meshphysical_frag},toon:{uniforms:Cc([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new J(0)}}]),vertexShader:$l.meshtoon_vert,fragmentShader:$l.meshtoon_frag},matcap:{uniforms:Cc([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:$l.meshmatcap_vert,fragmentShader:$l.meshmatcap_frag},points:{uniforms:Cc([Y.points,Y.fog]),vertexShader:$l.points_vert,fragmentShader:$l.points_frag},dashed:{uniforms:Cc([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$l.linedashed_vert,fragmentShader:$l.linedashed_frag},depth:{uniforms:Cc([Y.common,Y.displacementmap]),vertexShader:$l.depth_vert,fragmentShader:$l.depth_frag},normal:{uniforms:Cc([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:$l.meshnormal_vert,fragmentShader:$l.meshnormal_frag},sprite:{uniforms:Cc([Y.sprite,Y.fog]),vertexShader:$l.sprite_vert,fragmentShader:$l.sprite_frag},background:{uniforms:{uvTransform:{value:new Cr},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$l.background_vert,fragmentShader:$l.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Cr}},vertexShader:$l.backgroundCube_vert,fragmentShader:$l.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$l.cube_vert,fragmentShader:$l.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$l.equirect_vert,fragmentShader:$l.equirect_frag},distance:{uniforms:Cc([Y.common,Y.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$l.distance_vert,fragmentShader:$l.distance_frag},shadow:{uniforms:Cc([Y.lights,Y.fog,{color:{value:new J(0)},opacity:{value:1}}]),vertexShader:$l.shadow_vert,fragmentShader:$l.shadow_frag}};eu.physical={uniforms:Cc([eu.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Cr},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Cr},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Cr},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Cr},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Cr},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Cr},sheen:{value:0},sheenColor:{value:new J(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Cr},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Cr},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Cr},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Cr},attenuationDistance:{value:0},attenuationColor:{value:new J(0)},specularColor:{value:new J(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Cr},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Cr},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Cr}}]),vertexShader:$l.meshphysical_vert,fragmentShader:$l.meshphysical_frag};var tu={r:0,b:0,g:0},nu=new Wr,ru=new Cr;ru.set(-1,0,0,0,1,0,0,0,1);function iu(e,t,n,r,i,a){let o=new J(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new fo(new qo(1,1,1),new Ac({name:`BackgroundCubeMaterial`,uniforms:Sc(eu.backgroundCube.uniforms),vertexShader:eu.backgroundCube.vertexShader,fragmentShader:eu.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(nu.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ru),l.material.toneMapped=Or.getTransfer(i.colorSpace)!==jn,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new fo(new gc(2,2),new Ac({name:`BackgroundMaterial`,uniforms:Sc(eu.background.uniforms),vertexShader:eu.background.vertexShader,fragmentShader:eu.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Or.getTransfer(i.colorSpace)!==jn,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(tu,Ec(e)),n.buffers.color.setClear(tu.r,tu.g,tu.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function au(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ou(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function su(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(W(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&W(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&W(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function cu(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ka,s=new Cr,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var lu=class extends Vr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ho(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new qo(5,5,5),i=new Ac({name:`CubemapFromEquirect`,uniforms:Sc(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new fo(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=dt),new Al(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},uu=256,du=3,fu=20,pu=256,mu=16,hu=3,gu=new q,_u=new J,vu=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Al(1,10,null),this._boxMesh=new fo(new qo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=gu}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(_u));let h=new Al(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Tu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(uu,mr(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?uu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=yu(e,!1,!1),n=Math.log2(e)-du;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=yu(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Tu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=wu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=xu(),this._integrationMaterial=Su());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/mu);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-hu)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(pu*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Cu());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function yu(e,t,n){return new lu(e,{minFilter:pt,generateMipmaps:t,type:xt,colorSpace:kn,depthBuffer:n})}function bu(e,t,n){return new Ac({name:e,uniforms:t,vertexShader:$l.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function xu(){return bu(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${pu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Su(){return bu(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:mu}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Cu(){return bu(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fu}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function wu(){return bu(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Tu(){return bu(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Eu(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new lu(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new vu(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new vu(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Du(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Hn(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Ou(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?ca:sa)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function ku(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Au(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:G(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ju(e,t,n){let r=new WeakMap,i=new zr;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Hr(h,p,m,u);g.type=bt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new K(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Mu(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Nu={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Pu(e,t,n,r,i,a){let o=new Vr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new xa;u.setAttribute(`position`,new la([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new la([0,2,0,0,2,0],2));let d=new jc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new fo(u,d),p=new Tl(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Vr(t,n,{type:xt,depthBuffer:!1,stencilBuffer:!1}),c=new Vr(t,n,{type:xt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Wo(t,n),a===!0&&(l.format=jt,l.type=wt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Or.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Nu[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Fu=new Rr,Iu=new Wo(1,1),Lu=new Go(1),Ru=new Hr,zu=new Ur,Bu=new Ho,Vu=[],Hu=[],Uu=new Float32Array(16),Wu=new Float32Array(9),Gu=new Float32Array(4);function Ku(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Vu[i];if(a===void 0&&(a=new Float32Array(i),Vu[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function qu(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Ju(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Yu(e,t){let n=Hu[t];n===void 0&&(n=new Int32Array(t),Hu[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Xu(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Zu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(qu(n,t))return;e.uniform2fv(this.addr,t),Ju(n,t)}}function Qu(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(qu(n,t))return;e.uniform3fv(this.addr,t),Ju(n,t)}}function $u(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(qu(n,t))return;e.uniform4fv(this.addr,t),Ju(n,t)}}function ed(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(qu(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Ju(n,t)}else{if(qu(n,r))return;Gu.set(r),e.uniformMatrix2fv(this.addr,!1,Gu),Ju(n,r)}}function td(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(qu(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Ju(n,t)}else{if(qu(n,r))return;Wu.set(r),e.uniformMatrix3fv(this.addr,!1,Wu),Ju(n,r)}}function nd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(qu(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Ju(n,t)}else{if(qu(n,r))return;Uu.set(r),e.uniformMatrix4fv(this.addr,!1,Uu),Ju(n,r)}}function rd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function id(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(qu(n,t))return;e.uniform2iv(this.addr,t),Ju(n,t)}}function ad(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(qu(n,t))return;e.uniform3iv(this.addr,t),Ju(n,t)}}function od(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(qu(n,t))return;e.uniform4iv(this.addr,t),Ju(n,t)}}function sd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function cd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(qu(n,t))return;e.uniform2uiv(this.addr,t),Ju(n,t)}}function ld(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(qu(n,t))return;e.uniform3uiv(this.addr,t),Ju(n,t)}}function ud(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(qu(n,t))return;e.uniform4uiv(this.addr,t),Ju(n,t)}}function dd(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function fd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?dd(Iu):Fu,n.setTexture2D(t||a,i)}function pd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||zu,i)}function md(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?dd(Lu):Bu,n.setTextureCube(t||a,i)}function hd(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Ru,i)}function gd(e){switch(e){case 5126:return Xu;case 35664:return Zu;case 35665:return Qu;case 35666:return $u;case 35674:return ed;case 35675:return td;case 35676:return nd;case 5124:case 35670:return rd;case 35667:case 35671:return id;case 35668:case 35672:return ad;case 35669:case 35673:return od;case 5125:return sd;case 36294:return cd;case 36295:return ld;case 36296:return ud;case 35678:case 36198:case 36298:case 36306:case 35682:return fd;case 35679:case 36299:case 36307:return pd;case 35680:case 36300:case 36308:case 36293:return md;case 36289:case 36303:case 36311:case 36292:return hd}}function _d(e,t){e.uniform1fv(this.addr,t)}function vd(e,t){let n=Ku(t,this.size,2);e.uniform2fv(this.addr,n)}function yd(e,t){let n=Ku(t,this.size,3);e.uniform3fv(this.addr,n)}function bd(e,t){let n=Ku(t,this.size,4);e.uniform4fv(this.addr,n)}function xd(e,t){let n=Ku(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Sd(e,t){let n=Ku(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Cd(e,t){let n=Ku(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function wd(e,t){e.uniform1iv(this.addr,t)}function Td(e,t){e.uniform2iv(this.addr,t)}function Ed(e,t){e.uniform3iv(this.addr,t)}function Dd(e,t){e.uniform4iv(this.addr,t)}function Od(e,t){e.uniform1uiv(this.addr,t)}function kd(e,t){e.uniform2uiv(this.addr,t)}function Ad(e,t){e.uniform3uiv(this.addr,t)}function jd(e,t){e.uniform4uiv(this.addr,t)}function Md(e,t,n){let r=this.cache,i=t.length,a=Yu(n,i);qu(r,a)||(e.uniform1iv(this.addr,a),Ju(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?dd(Iu):Fu;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Nd(e,t,n){let r=this.cache,i=t.length,a=Yu(n,i);qu(r,a)||(e.uniform1iv(this.addr,a),Ju(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||zu,a[e])}function Pd(e,t,n){let r=this.cache,i=t.length,a=Yu(n,i);qu(r,a)||(e.uniform1iv(this.addr,a),Ju(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?dd(Lu):Bu;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Fd(e,t,n){let r=this.cache,i=t.length,a=Yu(n,i);qu(r,a)||(e.uniform1iv(this.addr,a),Ju(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Ru,a[e])}function Id(e){switch(e){case 5126:return _d;case 35664:return vd;case 35665:return yd;case 35666:return bd;case 35674:return xd;case 35675:return Sd;case 35676:return Cd;case 5124:case 35670:return wd;case 35667:case 35671:return Td;case 35668:case 35672:return Ed;case 35669:case 35673:return Dd;case 5125:return Od;case 36294:return kd;case 36295:return Ad;case 36296:return jd;case 35678:case 36198:case 36298:case 36306:case 35682:return Md;case 35679:case 36299:case 36307:return Nd;case 35680:case 36300:case 36308:case 36293:return Pd;case 36289:case 36303:case 36311:case 36292:return Fd}}var Ld=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=gd(t.type)}},Rd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Id(t.type)}},zd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Bd=/(\w+)(\])?(\[|\.)?/g;function Vd(e,t){e.seq.push(t),e.map[t.id]=t}function Hd(e,t,n){let r=e.name,i=r.length;for(Bd.lastIndex=0;;){let a=Bd.exec(r),o=Bd.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Vd(n,l===void 0?new Ld(s,e,t):new Rd(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new zd(s),Vd(n,e)),n=e}}}var Ud=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Hd(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Wd(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Gd=37297,Kd=0;function qd(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Jd=new Cr;function Yd(e){Or._getMatrix(Jd,Or.workingColorSpace,e);let t=`mat3( ${Jd.elements.map(e=>e.toFixed(4))} )`;switch(Or.getTransfer(e)){case An:return[t,`LinearTransferOETF`];case jn:return[t,`sRGBTransferOETF`];default:return W(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Xd(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+qd(e.getShaderSource(t),r)}return i}function Zd(e,t){let n=Yd(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Qd={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function $d(e,t){let n=Qd[t];return n===void 0?(W(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var ef=new q;function tf(){return Or.getLuminanceCoefficients(ef),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${ef.x.toFixed(4)}, ${ef.y.toFixed(4)}, ${ef.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function nf(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(of).join(`
`)}function rf(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function af(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function of(e){return e!==``}function sf(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function cf(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var lf=/^[ \t]*#include +<([\w\d./]+)>/gm;function uf(e){return e.replace(lf,df)}function df(e,t){let n=$l[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return uf(n)}var ff=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pf(e){return e.replace(ff,mf)}function mf(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function hf(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var gf={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function _f(e){return gf[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var vf={302:`ENVMAP_MODE_REFRACTION`};function yf(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:vf[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var bf={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function xf(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:bf[e.combine]||`ENVMAP_BLENDING_NONE`}function Sf(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=_f(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=yf(n),d=xf(n),f=nf(n),p=rf(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(of).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(of).join(`
`),g.length>0&&(g+=`
`)):(h=[hf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(of).join(`
`),g=[hf(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:$l.tonemapping_pars_fragment,n.toneMapping===0?``:$d(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,$l.colorspace_pars_fragment,Zd(`linearToOutputTexel`,n.outputColorSpace),tf(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(of).join(`
`)),o=uf(o),o=sf(o,n),o=cf(o,n),s=uf(s),s=sf(s,n),s=cf(s,n),o=pf(o),s=pf(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Wd(i,i.VERTEX_SHADER,v),x=Wd(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Xd(i,b,`vertex`),n=Xd(i,x,`fragment`);G(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):W(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Ud(i,m),w=af(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Gd)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Kd++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Cf=0,wf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Tf(e),t.set(e,n)),n}},Tf=class{constructor(e){this.id=Cf++,this.code=e,this.usedTimes=0}};function Ef(e){return e===1030||e===37490||e===36285}function Df(e,t,n,r,i,a){let o=new ti,s=new wf,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&W(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=eu[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,ee=I&&b.isPMREMTexture===!0,te=!!i.aoMap,ne=!!i.lightMap,re=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ie=!!i.displacementMap,R=!!i.emissiveMap,z=!!i.metalnessMap,B=!!i.roughnessMap,ae=i.anisotropy>0,oe=i.clearcoat>0,se=i.diffuseRoughness>0,ce=i.dispersion>0,le=i.retroreflectivity>0,ue=i.iridescence>0,de=i.sheen>0,fe=i.transmission>0,pe=ae&&!!i.anisotropyMap,me=oe&&!!i.clearcoatMap,he=oe&&!!i.clearcoatNormalMap,ge=oe&&!!i.clearcoatRoughnessMap,_e=se&&!!i.diffuseRoughnessMap,V=ue&&!!i.iridescenceMap,ve=ue&&!!i.iridescenceThicknessMap,ye=de&&!!i.sheenColorMap,be=de&&!!i.sheenRoughnessMap,H=!!i.specularMap,xe=!!i.specularColorMap,U=!!i.specularIntensityMap,Se=fe&&!!i.transmissionMap,Ce=fe&&!!i.thicknessMap,we=!!i.gradientMap,Te=!!i.alphaMap,Ee=i.alphaTest>0,De=!!i.alphaHash,Oe=!!i.extensions,ke=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(ke=e.toneMapping);let Ae=ee?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,je={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Or.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:ee,envMapMaxLod:ee?Ae.length-1:null,envMapSize:ee?Ae[0].width:null,aoMap:te,lightMap:ne,bumpMap:re,normalMap:L,displacementMap:ie,emissiveMap:R,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&Ef(i.normalMap.format),metalnessMap:z,roughnessMap:B,anisotropy:ae,anisotropyMap:pe,clearcoat:oe,clearcoatMap:me,clearcoatNormalMap:he,clearcoatRoughnessMap:ge,diffuseRoughness:se,diffuseRoughnessMap:_e,dispersion:ce,retroreflection:le,iridescence:ue,iridescenceMap:V,iridescenceThicknessMap:ve,sheen:de,sheenColorMap:ye,sheenRoughnessMap:be,specularMap:H,specularColorMap:xe,specularIntensityMap:U,transmission:fe,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:De,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:te&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:re&&p(i.bumpMap.channel),normalMapUv:L&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:R&&p(i.emissiveMap.channel),metalnessMapUv:z&&p(i.metalnessMap.channel),roughnessMapUv:B&&p(i.roughnessMap.channel),anisotropyMapUv:pe&&p(i.anisotropyMap.channel),clearcoatMapUv:me&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:he&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:_e&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:V&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:be&&p(i.sheenRoughnessMap.channel),specularMapUv:H&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:U&&p(i.specularIntensityMap.channel),transmissionMapUv:Se&&p(i.transmissionMap.channel),thicknessMapUv:Ce&&p(i.thicknessMap.channel),alphaMapUv:Te&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(L||ae),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Te),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ke,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Or.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:R&&i.emissiveMap.isVideoTexture===!0&&Or.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Oe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Oe&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=eu[t];n=Dc.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Sf(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Of(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function kf(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Af(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function jf(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||kf),r.length>1&&r.sort(t||Af),i.length>1&&i.sort(t||Af)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Mf(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new jf,e.set(t,[i])):n>=r.length?(i=new jf,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Nf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new q,color:new J};break;case`SpotLight`:n={position:new q,direction:new q,color:new J,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new q,color:new J,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new q,skyColor:new J,groundColor:new J};break;case`RectAreaLight`:n={color:new J,position:new q,halfWidth:new q,halfHeight:new q}}return e[t.id]=n,n}}}function Pf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Ff=0;function If(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Lf(e){let t=new Nf,n=Pf(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new q);let i=new q,a=new Wr,o=new Wr;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(If);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Ff++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Rf(e){let t=new Lf(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function zf(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Rf(e),t.set(n,[a])):r>=i.length?(a=new Rf(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Bf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Vf=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Hf=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],Uf=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Wf=new Wr,Gf=new q,Kf=new q;function qf(e,t,n){let r=new yo,i=new K,a=new K,o=new zr,s=new Pc,c=new Fc,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Ac({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new K},radius:{value:4}},vertexShader:Bf,fragmentShader:Vf}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new xa;m.setAttribute(`position`,new oa(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new fo(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(W(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){W(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){W(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Vr(i.x,i.y,{format:Pt,type:xt,minFilter:dt,magFilter:dt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Wo(i.x,i.y,bt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=At,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ct,d.map.depthTexture.magFilter=ct}else l.isPointLight?(d.map=new lu(i.x),d.map.depthTexture=new Go(i.x,yt)):(d.map=new Vr(i.x,i.y),d.map.depthTexture=new Wo(i.x,i.y,yt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=At,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=dt,d.map.depthTexture.magFilter=dt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=ct,d.map.depthTexture.magFilter=ct);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Gf.setFromMatrixPosition(l.matrixWorld),e.position.copy(Gf),Kf.copy(e.position),Kf.add(Hf[t]),e.up.copy(Uf[t]),e.lookAt(Kf),e.updateMatrixWorld(),n.makeTranslation(-Gf.x,-Gf.y,-Gf.z),Wf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(Wf,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Vr(i.x,i.y,{format:Pt,type:xt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Jf(e,t){function n(){let t=!1,n=new zr,r=null,i=new zr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?z(e.DEPTH_TEST):B(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Wn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?z(e.STENCIL_TEST):B(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new J(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new zr().fromArray(te),L=new zr().fromArray(ne);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let R={};R[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),R[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),R[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),R[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),z(e.DEPTH_TEST),o.setFunc(3),fe(!1),pe(1),z(e.CULL_FACE),ue(0);function z(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function B(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ae(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function oe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function se(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(B(e.BLEND),g=!1);else if(g===!1&&(z(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:G(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:G(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:G(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:G(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(ce[n],ce[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function de(t,n){t.side===2?B(e.CULL_FACE):z(e.CULL_FACE);let r=t.side===1;n&&(r=!r),fe(r),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),he(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?z(e.SAMPLE_ALPHA_TO_COVERAGE):B(e.SAMPLE_ALPHA_TO_COVERAGE)}function fe(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function pe(t){t===0?B(e.CULL_FACE):(z(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function me(t){t!==k&&(N&&e.lineWidth(t),k=t)}function he(t,n,r){t?(z(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):B(e.POLYGON_OFFSET_FILL)}function ge(t){t?z(e.SCISSOR_TEST):B(e.SCISSOR_TEST)}function _e(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function V(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||R[t]),i.type=t,i.texture=n)}function ve(){let t=ee[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function ye(){try{e.compressedTexImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function be(){try{e.compressedTexImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function H(){try{e.texSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function xe(){try{e.texSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function U(){try{e.compressedTexSubImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Se(){try{e.compressedTexSubImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ce(){try{e.texStorage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function we(){try{e.texStorage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Te(){try{e.texImage2D(...arguments)}catch(e){G(`WebGLState:`,e)}}function Ee(){try{e.texImage3D(...arguments)}catch(e){G(`WebGLState:`,e)}}function De(t){return d[t]===void 0?e.getParameter(t):d[t]}function Oe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function ke(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))}function Ae(t){L.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),L.copy(t))}function je(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Me(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Ne(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,ee={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new J(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,re.set(0,0,e.canvas.width,e.canvas.height),L.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:z,disable:B,bindFramebuffer:ae,drawBuffers:oe,useProgram:se,setBlending:ue,setMaterial:de,setFlipSided:fe,setCullFace:pe,setLineWidth:me,setPolygonOffset:he,setScissorTest:ge,activeTexture:_e,bindTexture:V,unbindTexture:ve,compressedTexImage2D:ye,compressedTexImage3D:be,texImage2D:Te,texImage3D:Ee,pixelStorei:Oe,getParameter:De,updateUBOMapping:je,uniformBlockBinding:Me,texStorage2D:Ce,texStorage3D:we,texSubImage2D:H,texSubImage3D:xe,compressedTexSubImage2D:U,compressedTexSubImage3D:Se,scissor:ke,viewport:Ae,reset:Ne}}function Yf(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new K,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Ln(`canvas`)}function v(e,t,n){let r=1,i=he(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),W(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&W(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];W(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||W(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?An:Or.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,W(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function F(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function I(t,i){let a=r.get(t);if(t.isVideoTexture&&pe(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)W(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)W(`WebGLRenderer: Texture marked for update but image is incomplete`);else{B(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let te={[at]:e.REPEAT,[ot]:e.CLAMP_TO_EDGE,[st]:e.MIRRORED_REPEAT},ne={[ct]:e.NEAREST,[lt]:e.NEAREST_MIPMAP_NEAREST,[ut]:e.NEAREST_MIPMAP_LINEAR,[dt]:e.LINEAR,[ft]:e.LINEAR_MIPMAP_NEAREST,[pt]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function L(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&W(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ie(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=F(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function R(e,t,n){return Math.floor(Math.floor(e/n)/t)}function z(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=R(n.start,r.width,4),c=R(t.start,r.width,4);n.start<=i+1&&a===c&&R(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function B(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ie(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Or.getPrimaries(Or.workingColorSpace),r=o.colorSpace===``?null:Or.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=me(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);L(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===jt,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&z(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=Yl(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=Yl(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=he(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=he(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ae(t,o,s){if(o.image.length!==6)return;let c=ie(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Or.getPrimaries(Or.workingColorSpace),r=o.colorSpace===``?null:Or.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=me(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);L(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===jt,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?W(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=he(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ce(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):I(i.depthTexture,0);let u=c.__webglTexture,d=de(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function le(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ce(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ce(i.__webglFramebuffer[0],t,0):ce(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Or.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&W(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):G(`WebGLTextures: Unsupported texture color space:`,n)),t}function he(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&W(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=I,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?B(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?B(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&oe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&le(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),L(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)oe(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),L(c,a),oe(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),L(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else oe(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&le(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ue.length=0,ue.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ue.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ue))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=fe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Xf(e,t){function n(n,r=``){let i,a=Or.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Zf=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qf=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,$f=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ko(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Ac({vertexShader:Zf,fragmentShader:Qf,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new fo(new gc(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ep=class extends Gn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new $f,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new K,C=null,w=null,T=new Sl;T.viewport=new zr;let E=new Sl;E.viewport=new zr;let D=[T,E],O=new jl,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new bi,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new bi,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new bi,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&W(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?jt:At,a=_.stencil?wt:yt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Vr(d.textureWidth,d.textureHeight,{format:kt,type:mt,depthTexture:new Wo(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Vr(f.framebufferWidth,f.framebufferHeight,{format:kt,type:mt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),F(e,O,i)};function F(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Yn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let I=null;function ee(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Sl,o.layers.enable(n),o.viewport=new zr,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Ko,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}I&&I(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let te=new Zl;te.setAnimationLoop(ee),this.setAnimationLoop=function(e){I=e},this.dispose=function(){}}},tp=new Wr,np=new Cr;np.set(-1,0,0,0,1,0,0,0,1);function rp(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Ec(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(tp.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(np),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function ip(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?W(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):W(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var ap=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),op=null;function sp(){return op===null&&(op=new ho(ap,16,16,Pt,xt),op.name=`DFG_LUT`,op.minFilter=dt,op.magFilter=dt,op.wrapS=ot,op.wrapT=ot,op.generateMipmaps=!1,op.needsUpdate=!0),op}var cp=class{constructor(e={}){let{canvas:t=Rn(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=mt}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([It,Ft,Nt]),g=new Set([mt,yt,_t,wt,St,Ct]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=On;let j=0,M=0,N=null,P=-1,F=null,I=new zr,ee=new zr,te=null,ne=new J(0),re=0,L=t.width,ie=t.height,R=1,z=null,B=null,ae=new zr(0,0,L,ie),oe=new zr(0,0,L,ie),se=!1,ce=new yo,le=new xo,ue=!1,de=!1,fe=new Wr,pe=new q,me=new zr,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function _e(){return N===null?R:1}let V=n;function ve(e,n){return t.getContext(e,n)}let ye,be,H,xe,U,Se,Ce,we,Te,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,He,!1),t.addEventListener(`webglcontextrestored`,Ue,!1),t.addEventListener(`webglcontextcreationerror`,We,!1),V===null){let t=`webgl2`;if(V=ve(t,e),V===null)throw ve(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Be()}catch(e){throw t.removeEventListener(`webglcontextlost`,He,!1),t.removeEventListener(`webglcontextrestored`,Ue,!1),t.removeEventListener(`webglcontextcreationerror`,We,!1),G(`WebGLRenderer: `+e.message),e}function Be(){ye=new Du(V),ye.init(),Le=new Xf(V,ye),be=new su(V,ye,e,Le),H=new Jf(V,ye),be.reversedDepthBuffer&&d&&H.buffers.depth.setReversed(!0),O=V.createFramebuffer(),k=V.createFramebuffer(),A=V.createFramebuffer(),xe=new Au(V),U=new Of,Se=new Yf(V,ye,H,U,be,Le,xe),Ce=new Eu(T),we=new Ql(V),Re=new au(V,we),Te=new Ou(V,we,xe,Re),Ee=new Mu(V,Te,we,Re,xe),Pe=new ju(V,be,Se),je=new cu(U),De=new Df(T,Ce,ye,be,Re,je),Oe=new rp(T,U),ke=new Mf,Ae=new zf(ye),Ne=new iu(T,Ce,H,Ee,p,s),Me=new qf(T,Ee,be),ze=new ip(V,xe,be,H),Fe=new ou(V,ye,xe),Ie=new ku(V,ye,xe),xe.programs=De.programs,T.capabilities=be,T.extensions=ye,T.properties=U,T.renderLists=ke,T.shadowMap=Me,T.state=H,T.info=xe}m!==1009&&(w=new Pu(m,t.width,t.height,o,r,i));let Ve=new ep(T,V);this.xr=Ve,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let e=ye.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ye.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return R},this.setPixelRatio=function(e){e!==void 0&&(R=e,this.setSize(L,ie,!1))},this.getSize=function(e){return e.set(L,ie)},this.setSize=function(e,n,r=!0){Ve.isPresenting?W(`WebGLRenderer: Can't change size while VR device is presenting.`):(L=e,ie=n,t.width=Math.floor(e*R),t.height=Math.floor(n*R),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(L*R,ie*R).floor()},this.setDrawingBufferSize=function(e,n,r){L=e,ie=n,R=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)G(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){W(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(ae)},this.setViewport=function(e,t,n,r){e.isVector4?ae.set(e.x,e.y,e.z,e.w):ae.set(e,t,n,r),H.viewport(I.copy(ae).multiplyScalar(_e()).round())},this.getScissor=function(e){return e.copy(oe)},this.setScissor=function(e,t,n,r){e.isVector4?oe.set(e.x,e.y,e.z,e.w):oe.set(e,t,n,r),H.scissor(ee.copy(oe).multiplyScalar(_e()).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(e){H.setScissorTest(se=e)},this.setOpaqueSort=function(e){z=e},this.setTransparentSort=function(e){B=e},this.getClearColor=function(e){return e.copy(Ne.getClearColor())},this.setClearColor=function(){Ne.setClearColor(...arguments)},this.getClearAlpha=function(){return Ne.getClearAlpha()},this.setClearAlpha=function(){Ne.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Ne.getClearColor(),r=Ne.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,V.clearBufferuiv(V.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,V.clearBufferiv(V.COLOR,0,v))}else r|=V.COLOR_BUFFER_BIT}t&&(r|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&V.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,He,!1),t.removeEventListener(`webglcontextrestored`,Ue,!1),t.removeEventListener(`webglcontextcreationerror`,We,!1),Ne.dispose(),ke.dispose(),Ae.dispose(),Se.dispose(),U.dispose(),Ce.dispose(),Ee.dispose(),Te.dispose(),Re.dispose(),ze.dispose(),De.dispose(),Ve.dispose(),Ve.removeEventListener(`sessionstart`,Ze),Ve.removeEventListener(`sessionend`,Qe),$e.stop()};function He(e){e.preventDefault(),Bn(`WebGLRenderer: Context Lost.`),E=!0}function Ue(){Bn(`WebGLRenderer: Context Restored.`),E=!1;let e=xe.autoReset,t=Me.enabled,n=Me.autoUpdate,r=Me.needsUpdate,i=Me.type;Be(),xe.autoReset=e,Me.enabled=t,Me.autoUpdate=n,Me.needsUpdate=r,Me.type=i}function We(e){G(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ge(e){let t=e.target;t.removeEventListener(`dispose`,Ge),Ke(t)}function Ke(e){qe(e),U.remove(e)}function qe(e){let t=U.get(e).programs;t!==void 0&&(t.forEach(function(e){De.releaseProgram(e)}),e.isShaderMaterial&&De.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=he);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ut(e,t,n,r,i);H.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Te.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Re.setup(i,r,s,n,c);let h,g=Fe;if(c!==null&&(h=we.get(c),g=Ie,g.setIndex(h)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*_e()),g.setMode(V.LINES)):g.setMode(V.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*_e()),i.isLineSegments?g.setMode(V.LINES):i.isLineLoop?g.setMode(V.LINE_LOOP):g.setMode(V.LINE_STRIP)}else i.isPoints?g.setMode(V.POINTS):i.isSprite&&g.setMode(V.TRIANGLES);if(i.isBatchedMesh){if(ye.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?we.get(c).bytesPerElement:1,o=U.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(V,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Je(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ue===!0&&je.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ot(e,t,r),e.side=0,e.needsUpdate=!0,ot(e,t,r),e.side=2):ot(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Ae.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),de=this.localClippingEnabled,ue=je.init(this.clippingPlanes,de),ue===!0&&je.setGlobalState(this.clippingPlanes,t),D!==null&&Me.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Je(o,n,t,e),r.add(o)}else Je(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=U.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ye.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ye=null;function Xe(e){Ye&&Ye(e)}function Ze(){$e.stop()}function Qe(){$e.start()}let $e=new Zl;$e.setAnimationLoop(Xe),typeof self<`u`&&$e.setContext(self),this.setAnimationLoop=function(e){Ye=e,Ve.setAnimationLoop(e),e===null?$e.stop():$e.start()},Ve.addEventListener(`sessionstart`,Ze),Ve.addEventListener(`sessionend`,Qe),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){G(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ve.enabled===!0&&Ve.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ve.enabled===!0&&Ve.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ve.cameraAutoUpdate===!0&&Ve.updateCamera(t),t=Ve.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Ae.get(e,C.length),x.init(t),x.state.textureUnits=Se.getTextureUnits(),C.push(x),fe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?le.setFromArrayCamera(t):ce.setFromProjectionMatrix(fe,Pn,t.reversedDepth),de=this.localClippingEnabled,ue=je.init(this.clippingPlanes,de),b=ke.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ve.enabled===!0&&Ve.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&et(e,t,-1/0,T.sortObjects)}et(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(z,B),ge=Ve.enabled===!1||Ve.isPresenting===!1||Ve.hasDepthSensing()===!1,ge&&Ne.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ue===!0&&je.beginShadows();let i=x.state.shadowsArray;if(Me.render(i,e,t),ue===!0&&je.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)nt(n,r,e,i[t]);ge&&Ne.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];tt(b,e,n,n.viewport)}}else r.length>0&&nt(n,r,e,t),ge&&Ne.render(e),tt(b,e,t)}N!==null&&M===0&&(Se.updateMultisampleRenderTarget(N),Se.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Re.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],Se.setTextureUnits(x.state.textureUnits),ue===!0&&je.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function et(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?le:ce;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(fe);let i=Ee.update(e),a=e.material;a.visible&&b.push(e,i,a,n,me.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?le:ce;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ee.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),me.copy(e.boundingSphere.center)),me.applyMatrix4(e.matrixWorld).applyMatrix4(fe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,me.z,s,t)}}else a.visible&&b.push(e,i,a,n,me.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)et(i[e],t,n,r)}function tt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ue===!0&&je.setGlobalState(T.clippingPlanes,n),r&&H.viewport(I.copy(r)),i.length>0&&rt(i,t,n),a.length>0&&rt(a,t,n),o.length>0&&rt(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function nt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=ye.has(`EXT_color_buffer_half_float`)||ye.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Vr(1,1,{generateMipmaps:!0,type:e?xt:mt,minFilter:pt,samples:Math.max(4,be.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Or.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ne),re=T.getClearAlpha(),re<1&&T.setClearColor(0xffffff,.5),T.clear(),ge&&Ne.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ue===!0&&je.setGlobalState(T.clippingPlanes,r),rt(e,n,r),Se.updateMultisampleRenderTarget(a),Se.updateRenderTargetMipmap(a),ye.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,it(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Se.updateMultisampleRenderTarget(a),Se.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ne,re),d!==void 0&&(r.viewport=d),T.toneMapping=u}function rt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&it(o,t,n,s,l,c)}}function it(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function at(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ot(e,t,n){t.isScene!==!0&&(t=he);let r=U.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=De.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=De.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ce.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ge),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return lt(e,s),d}else s.uniforms=De.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=De.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=je.uniform),lt(e,s),r.needsLights=ft(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=at(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function st(e,t,n,r,i){let a=U.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ot(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ct(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Ud.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function lt(e,t){let n=U.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ut(e,t,n,r,i){t.isScene!==!0&&(t=he),Se.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Or.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ce.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=U.get(r),b=x.state.lights;if(ue===!0&&(de===!0||e!==F)){let t=e===F&&r.id===P;je.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==je.numPlanes||v.numIntersection!==je.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===at(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?st(r,t,i,s,h):ot(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(H.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){H.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(V,`projectionMatrix`,e.projectionMatrix),A.setValue(V,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(V,pe.setFromMatrixPosition(e.matrixWorld)),be.logarithmicDepthBuffer&&A.setValue(V,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(V,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(V,`sunShadowMap`,b.state.sunShadowMap,Se),b.state.directionalShadowMap.length>0&&A.setValue(V,`directionalShadowMap`,b.state.directionalShadowMap,Se),b.state.spotShadowMap.length>0&&A.setValue(V,`spotShadowMap`,b.state.spotShadowMap,Se),b.state.pointShadowMap.length>0&&A.setValue(V,`pointShadowMap`,b.state.pointShadowMap,Se)),i.isSkinnedMesh){A.setOptional(V,i,`bindMatrix`),A.setOptional(V,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(V,`boneTexture`,e.boneTexture,Se))}i.isBatchedMesh&&(A.setOptional(V,i,`batchingTexture`),A.setValue(V,`batchingTexture`,i._matricesTexture,Se),A.setOptional(V,i,`batchingIdTexture`),A.setValue(V,`batchingIdTexture`,i._indirectTexture,Se),A.setOptional(V,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(V,`batchingColorTexture`,i._colorsTexture,Se));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Pe.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(V,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=sp()),O){if(A.setValue(V,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&dt(j,k),a&&r.fog===!0&&Oe.refreshFogUniforms(j,a),Oe.refreshMaterialUniforms(j,r,R,ie,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}Ud.upload(V,ct(v),j,Se)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Ud.upload(V,ct(v),j,Se),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(V,`center`,i.center),A.setValue(V,`modelViewMatrix`,i.modelViewMatrix),A.setValue(V,`normalMatrix`,i.normalMatrix),A.setValue(V,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ze.update(n,w),ze.bind(n,w)}}return w}function dt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function ft(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=U.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),U.get(e.texture).__webglTexture=t,U.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=U.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=U.get(e);if(o.__useDefaultFramebuffer!==void 0){H.bindFramebuffer(V.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,H.viewport(I),H.scissor(ee),H.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)Se.setupRenderTarget(e);else if(o.__hasExternalTextures)Se.rebindTextures(e,U.get(e.texture).__webglTexture,U.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&U.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Se.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=U.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Se.useMultisampledRTT(e)===!1?U.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(ae).multiplyScalar(R).floor(),ee.copy(oe).multiplyScalar(R).floor(),te=se;if(n!==0&&(r=O),H.bindFramebuffer(V.FRAMEBUFFER,r)&&H.drawBuffers(e,r),H.viewport(I),H.scissor(ee),H.setScissorTest(te),i){let r=U.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=U.get(e.textures[t]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=U.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,t.__webglTexture,n)}P=-1};function ht(e){let t=U.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=be.textureFormatReadable(e.format),t.__typeReadable=be.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){H.bindFramebuffer(V.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let u=ht(o);if(u.__formatReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){G(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&V.readPixels(t,n,r,i,Le.convert(c),Le.convert(l),a)}finally{let e=N===null?null:U.get(N).__webglFramebuffer;H.bindFramebuffer(V.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=U.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){H.bindFramebuffer(V.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let d=ht(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.bufferData(V.PIXEL_PACK_BUFFER,a.byteLength,V.STREAM_READ),V.readPixels(t,n,r,i,Le.convert(l),Le.convert(u),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let p=N===null?null:U.get(N).__webglFramebuffer;H.bindFramebuffer(V.FRAMEBUFFER,p);let m=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await Un(V,m,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,a),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(f),V.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Se.setTexture2D(e,0),V.copyTexSubImage2D(V.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=Le.convert(t.format),_=Le.convert(t.type),v;t.isData3DTexture?(Se.setTexture3D(t,0),v=V.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Se.setTexture2DArray(t,0),v=V.TEXTURE_2D_ARRAY):(Se.setTexture2D(t,0),v=V.TEXTURE_2D),H.activeTexture(V.TEXTURE0),H.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,t.flipY),H.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),H.pixelStorei(V.UNPACK_ALIGNMENT,t.unpackAlignment);let y=H.getParameter(V.UNPACK_ROW_LENGTH),b=H.getParameter(V.UNPACK_IMAGE_HEIGHT),x=H.getParameter(V.UNPACK_SKIP_PIXELS),S=H.getParameter(V.UNPACK_SKIP_ROWS),C=H.getParameter(V.UNPACK_SKIP_IMAGES);H.pixelStorei(V.UNPACK_ROW_LENGTH,h.width),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,h.height),H.pixelStorei(V.UNPACK_SKIP_PIXELS,l),H.pixelStorei(V.UNPACK_SKIP_ROWS,u),H.pixelStorei(V.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=U.get(e),r=U.get(t),h=U.get(n.__renderTarget),g=U.get(r.__renderTarget);H.bindFramebuffer(V.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,U.get(e).__webglTexture,i,d+n),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,U.get(t).__webglTexture,a,m+n)),V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.DEPTH_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||U.has(e)){let n=U.get(e),r=U.get(t);H.bindFramebuffer(V.READ_FRAMEBUFFER,k),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,n.__webglTexture,i),T?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,r.__webglTexture,a),i===0?T?V.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):V.copyTexSubImage2D(v,a,f,p,l,u,o,s):V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.COLOR_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?V.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h);H.pixelStorei(V.UNPACK_ROW_LENGTH,y),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,b),H.pixelStorei(V.UNPACK_SKIP_PIXELS,x),H.pixelStorei(V.UNPACK_SKIP_ROWS,S),H.pixelStorei(V.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&V.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){U.get(e).__webglFramebuffer===void 0&&Se.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Se.setTextureCube(e,0):e.isData3DTexture?Se.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Se.setTexture2DArray(e,0):Se.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,H.reset(),Re.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Or._getDrawingBufferColorSpace(e),t.unpackColorSpace=Or._getUnpackColorSpace()}},lp=new Ds;lp.moveTo(-.468,-.069),lp.bezierCurveTo(-.483,.046,-.441,.176,-.351,.263),lp.bezierCurveTo(-.331,.311,-.322,.37,-.292,.39),lp.bezierCurveTo(-.264,.411,-.223,.366,-.174,.342),lp.bezierCurveTo(-.085,.374,.093,.37,.206,.342),lp.bezierCurveTo(.254,.365,.288,.422,.319,.397),lp.bezierCurveTo(.348,.376,.353,.329,.363,.289),lp.bezierCurveTo(.429,.243,.467,.131,.47,.016),lp.bezierCurveTo(.467,-.087,.432,-.157,.402,-.199),lp.bezierCurveTo(.48,-.233,.45,-.311,.373,-.31),lp.bezierCurveTo(.366,-.358,.302,-.38,.252,-.346),lp.bezierCurveTo(.229,-.411,.163,-.424,.102,-.386),lp.bezierCurveTo(.075,-.451,-.014,-.465,-.058,-.405),lp.bezierCurveTo(-.1,-.449,-.179,-.428,-.204,-.375),lp.bezierCurveTo(-.255,-.401,-.325,-.375,-.332,-.319),lp.bezierCurveTo(-.404,-.333,-.457,-.279,-.416,-.233),lp.bezierCurveTo(-.459,-.191,-.474,-.126,-.468,-.069),lp.closePath();var up=lp.getSpacedPoints(96).slice(0,-1),dp=.345,fp=Math.PI*2,pp=vp(),mp=new yc(.548,48,32),hp=new yc(1,12,10),gp={low:`#2464a3`,mid:`#83b2ec`,lit:`#cbdfff`,trim:`#c2eefa`,edge:`#d5f5ff`,inset:`#6598cf`,mouth:`#275173`,star:`#4e8fd2`},_p={low:`#4d912d`,mid:`#92d564`,lit:`#e0f8bd`,trim:`#d9fac5`,edge:`#f3ffdf`,inset:`#7ab35c`,mouth:`#45692c`,star:`#74b649`};function vp(){let e=[],t=[],n=up.length,r=cc.isClockWise(up);for(let i=0;i<=26;i+=1){let a=Math.PI*i/26,o=Math.max(.001,Math.sin(a));for(let[s,c]of up.entries()){if(e.push(c.x*o,c.y*o,-Math.cos(a)*dp),!i)continue;let l=(i-1)*n+s,u=(i-1)*n+(s+1)%n,d=l+n,f=u+n;r?t.push(l,d,u,d,f,u):t.push(l,u,d,d,u,f)}}let i=new xa;return i.setAttribute(`position`,new la(e,3)),i.setIndex(t),i.computeVertexNormals(),i}var yp=`
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vLocal = position;
    vec4 eyePoint = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = -eyePoint.xyz;
    gl_Position = projectionMatrix * eyePoint;
  }
`;function bp(e){return new Ac({uniforms:{low:{value:new J(e.low)},mid:{value:new J(e.mid)},lit:{value:new J(e.lit)},edge:{value:new J(e.edge)}},vertexShader:yp,fragmentShader:`
      uniform vec3 low;
      uniform vec3 mid;
      uniform vec3 lit;
      uniform vec3 edge;
      varying vec3 vLocal;
      varying vec3 vNormal;
      varying vec3 vView;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vView);
        float rim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 2.6);
        float top = smoothstep(-.02, .41, vLocal.y);
        float bottom = 1.0 - smoothstep(-.40, -.10, vLocal.y);
        float light = dot(n, normalize(vec3(-.5, .7, .9))) * .5 + .5;
        vec3 core = mix(low, mid, .55 + light * .38);
        core = mix(core, lit, .41 * top + .74 * bottom);
        float gleam = 1.0 - smoothstep(.52, 1.0, length((vLocal.xy - vec2(-.115, .263)) / vec2(.255, .085)));
        core = mix(core, edge, gleam * .47 + rim * .46);
        float skirt = 1.0 - smoothstep(-.31, -.21, vLocal.y);
        float pixels = sin((vLocal.x + vLocal.y) * 90.0) * sin((vLocal.x - vLocal.y) * 90.0);
        core = mix(core, edge, .16 * skirt * smoothstep(.1, .75, pixels));
        gl_FragColor = vec4(core, 1.0);
        #include <colorspace_fragment>
      }
    `,toneMapped:!1})}function xp(e){return new Ac({uniforms:{tint:{value:new J(e.mid)},edge:{value:new J(e.edge)}},vertexShader:yp,fragmentShader:`
      uniform vec3 tint;
      uniform vec3 edge;
      varying vec3 vLocal;
      varying vec3 vNormal;
      varying vec3 vView;

      void main() {
        vec3 n = normalize(vNormal);
        vec3 eye = normalize(vView);
        float brim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 3.0);
        float highlight = pow(max(dot(n, normalize(vec3(-.43, .58, .80))), 0.0), 40.0);
        float glow = pow(max(dot(n, normalize(vec3(.48, -.71, .52))), 0.0), 15.0);
        float presence = .026 + .67 * brim + .25 * highlight + .11 * glow;
        vec3 wash = mix(tint, edge, .35 + .6 * max(brim, highlight));
        gl_FragColor = vec4(wash, presence);
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,toneMapped:!1})}function Sp(e,t=1){return new $a({color:e,opacity:t,transparent:t<1,depthWrite:t===1,toneMapped:!1})}function Cp(e,t,n){let r=new fo(t,n);return e.add(r),r}function wp(e,t,n,r,i,a,o,s){let c=Cp(e,hp,t);return c.position.set(n,r,i),c.scale.set(a,o,s),c}function Tp(e,t){let n=Math.hypot(e,t);if(n<1e-4)return dp;let r=e/n,i=t/n,a=1/0;for(let e=0;e<up.length;e+=1){let t=up[e],n=up[(e+1)%up.length],o=n.x-t.x,s=n.y-t.y,c=r*s-i*o;if(Math.abs(c)<1e-6)continue;let l=(t.x*s-t.y*o)/c,u=(t.x*i-t.y*r)/c;l>0&&u>=0&&u<=1&&(a=Math.min(l,a))}let o=Math.min(1,n/a);return dp*Math.sqrt(1-o*o)}function Ep(e,t,n,r,i,a=42){return Array.from({length:a},(o,s)=>{let c=s*fp/a,l=Math.cos(c)*n,u=Math.sin(c)*r;return new K(e+l*Math.cos(i)-u*Math.sin(i),t+l*Math.sin(i)+u*Math.cos(i))})}function Dp(e,t,n){return Array.from({length:10},(r,i)=>{let a=Math.PI/2+i*fp/10,o=n*(i%2?.56:1);return new K(e+Math.cos(a)*o,t+Math.sin(a)*o)})}function Op(e,t,n,r=.0035){let i=[],a=[],o=t.reduce((e,t)=>e.add(t),new K).divideScalar(t.length),s=cc.isClockWise(t);for(let e=0;e<=7;e+=1)for(let n=0;n<t.length;n+=1){let{x:c,y:l}=o.clone().lerp(t[n],Math.max(.001,e/7));if(i.push(c,l,Tp(c,l)+r),!e)continue;let u=(e-1)*t.length+n,d=(e-1)*t.length+(n+1)%t.length,f=u+t.length,p=d+t.length;s?a.push(u,d,f,f,d,p):a.push(u,f,d,f,p,d)}let c=new xa;return c.setAttribute(`position`,new la(i,3)),c.setIndex(a),Cp(e,c,n)}function kp(e,t,n,r=.006,i=!1,a=`centripetal`){return Cp(e,new xc(new os(t,i,a,.35),Math.max(22,t.length*2),r,6,i),n)}function Ap(e,t,n,r,i=!1,a=.0065){return kp(e,t.map(e=>{let[t,n]=e;return new q(t,n,Tp(t,n)+a)}),n,r,i)}function jp(e,t,n,r){kp(e,n.map(([e,t])=>new q(e,t,Math.sqrt(.548**2-e*e-t*t)+.007)),t,r)}function Mp(e,t){let n=Sp(`#204159`),r=Sp(t.edge);for(let t of[-1,1])Op(e,[[.009,-.291],[.061,-.265],[.057,-.319]].map(([e,n])=>new K(e*t,n)),n,.01),Ap(e,[[t*.018,-.289],[t*.043,-.277]],r,.003,!1,.013);Op(e,Dp(.071,-.283,.013),Sp(`#e8f2b6`),.013),wp(e,n,0,-.293,Tp(0,-.293)+.008,.013,.015,.009)}function Np(e,t,{attire:n=t,goggles:r=!1,orbital:i=!0}={}){let a=new vi,o=new vi;a.add(o),Cp(o,pp,bp(e));let s=Sp(e.trim,.86),c=Sp(e.inset,.43);for(let e of[-1,1]){let t=Ep(e*.226,-.032,.139,.087,e*.21);if(Op(o,t,c),Ap(o,t,s,.0055,!0),r){let t=Ep(e*.225,-.03,.152,.101,e*.17);Op(o,t,Sp(`#446888`,.64),.01),Ap(o,t,Sp(`#22394d`),.022,!0,.014),Ap(o,t,Sp(`#ffcf7b`),.0095,!0,.03),Ap(o,[[e*.303,.007],[e*.251,.034],[e*.202,.03]],Sp(`#d1faff`,.76),.005,!1,.032)}}r&&Ap(o,[[-.072,-.04],[0,-.031],[.072,-.04]],Sp(`#d49952`),.014,!1,.028);let l=Sp(e.mouth);if(t){Ap(o,[[-.039,-.119],[-.021,-.129],[-.004,-.119],[.005,-.108],[.022,-.113],[.038,-.104],[.041,-.09]],l,.0075);let t=Dp(.064,.132,.106);Op(o,t,Sp(e.star,.65)),Ap(o,t,Sp(e.trim,.58),.0045,!0);let r=Dp(-.09,.245,.047);Op(o,r,Sp(e.star,.51)),Ap(o,r,Sp(e.edge),.005,!0),n&&Mp(o,e)}else Ap(o,[[-.019,-.103],[.002,-.088],[.03,-.108]],l,.0065);kp(o,Array.from({length:52},(e,t)=>{let n=t*fp/52;return new q(.414*Math.cos(n),-.222+Math.sin(n)*.028,.291*Math.sin(n))}),Sp(e.trim,.67),.007,!0);let u=Cp(a,mp,xp(e));u.renderOrder=4;let d=Sp(e.edge,.85);jp(a,d,[[-.442,.226],[-.411,.275],[-.373,.318],[-.323,.365],[-.263,.398]],.012),jp(a,d,[[.323,-.347],[.365,-.322],[.4,-.289]],.008),wp(a,d,-.481,.17,.21,.012,.012,.012);let f=new vi;return f.visible=i,f.rotation.set(-.37,.33,t?-.27:.34),a.add(f),Cp(f,new bc(.597,.014,8,92),Sp(e.trim,.81)).scale.set(1.07,.26,1),{group:a,actor:o,spark:wp(f,Sp(e.edge),-.595,0,.012,.024,.022,.023)}}function Pp(e,t={}){let n=e===`blue`;return Np(n?gp:_p,n,{attire:!1,...t})}function Fp({reducedMotion:e=!1}={}){let t=new vi;t.name=`蓝绿宇宙猫`;let n=Np(gp,!0),r=Np(_p,!1);n.group.scale.setScalar(1.03),r.group.scale.setScalar(.78),t.add(n.group,r.group);let i=yr.lerp,a=0,o=0;function s(t,s,c=`idle`){let l=e||!Number.isFinite(s)?0:s,u=1-Math.exp(-6*Math.min(Math.max(t,0),.2));a=i(a,+(c===`talk`),u),o=i(o,+(c===`listen`),u),n.group.position.set(-.36+.022*Math.sin(l*1.4),1.39+.06*Math.sin(l*2.1),.16),r.group.position.set(.365+.035*Math.sin(l*1.45+.5),1.84+.072*Math.sin(l*2.2+1),-.112),n.group.rotation.set(.02*Math.sin(l*1.6),-.13+.09*Math.sin(l*1.7),-.15+.035*Math.sin(l*2)),r.group.rotation.set(.04*Math.sin(l*2+1),-.24+.13*Math.cos(l*1.6),.2+.047*Math.sin(l*2.1+.9)),n.actor.scale.y=1+.035*a*Math.sin(l*5.3)-.035*o,n.actor.rotation.y=-.07*o;for(let[e,t]of[n,r].entries()){let n=l*(.73+e*.13)+e;t.spark.position.x=Math.cos(n)*.634,t.spark.position.y=Math.sin(n)*.155}}return s(0,0),{group:t,update:s}}var Ip=(e,t=.6,n=.08)=>new Mc({color:e,roughness:t,metalness:n}),Lp=e=>new Mc({color:e,emissive:e,emissiveIntensity:.65,roughness:.45,metalness:.05}),Rp=e=>yr.clamp(Number(e)||0,0,1),zp=0xd4da7b;function Bp(e,t,n,r,i,a,o=!1){let s=new fo(t,n);return s.position.set(r,i,a),s.castShadow=o,s.receiveShadow=o,e.add(s),s}function Vp(e,t,n,r,i,a,o,s){return Bp(e,new qo(a,o,s),t,n,r,i)}function Hp(e,t,n,r,i,a,o,s,c,l=!1){let u=-a/2,d=a/2,f=-o/2,p=o/2,m=Math.min(c,o/2,a/2),h=new Ds;h.moveTo(u+m,f),h.lineTo(d-m,f),h.quadraticCurveTo(d,f,d,f+m),h.lineTo(d,p-m),h.quadraticCurveTo(d,p,d-m,p),h.lineTo(u+m,p),h.quadraticCurveTo(u,p,u,p-m),h.lineTo(u,f+m),h.quadraticCurveTo(u,f,u+m,f);let g=Math.min(m*.35,s*.19),_=new dc(h,{depth:s,bevelEnabled:!0,bevelSegments:2,bevelSize:g,bevelThickness:g,curveSegments:5,steps:1});return _.translate(0,0,-s/2),Bp(e,_,t,n,r,i,l)}function Up(e,t,n,r,i,a,o,s=28){let c=Bp(e,new Yo(a,a,o,s),t,n,r,i);return c.rotation.x=Math.PI/2,c}function Wp(e,t,n,r,i,a,o){return Bp(e,new bc(a,o,8,40),t,n,r,i)}function Gp(e,t,n,r){return Bp(e,new xc(new os(n.map(([e,t,n])=>new q(e,t,n))),24,r,8,!1),t,0,0,0)}function Kp(e,t){let n=document.createElement(`canvas`);n.width=e,n.height=t;let r=n.getContext(`2d`),i=new Uo(n);return i.colorSpace=On,{canvas:n,context:r,texture:i}}function qp(e,t,n,r,i,a,o){let{context:s,texture:c}=Kp(384,96);o(s),c.needsUpdate=!0;let l=new $a({map:c,transparent:!0,depthWrite:!1,toneMapped:!1}),u=Bp(e,new gc(i,a),l,t,n,r);return u.renderOrder=2,u}function Jp(e,t,n,r,i,a=.025){Up(e,t.dark,n,r,i,a*1.13,.018,12),Up(e,t.steel,n,r,i+.012,a,.014,6);let o=Vp(e,t.ink,n,r,i+.02,a*1.12,.006,.004);o.rotation.z=.55}function Yp(e,t){return e.name=t,e.traverse(e=>{e.userData.action=t}),e}function Xp(e,t,n,r){let i=new vi;i.position.set(n,.54,.595),e.add(i);let a=Lp(5465450);Hp(i,t.ink,0,0,0,.735,.445,.075,.048),Hp(i,t.mid,0,0,.037,.7,.413,.054,.041),Hp(i,a,0,.188,.077,.48,.011,.012,.005);let o=new vi;o.visible=!1,i.add(o),Hp(o,t.ink,0,.007,.087,.602,.322,.043,.029),Hp(o,Ip(3165e3),0,.01,.114,.534,.27,.012,.014);let s=new vi,c=new vi;o.add(s,c);let l=[0xf1b564,9357026,0xc3d58b].map((e,n)=>{let r=new vi;s.add(r);let i=Lp(5663073),a=Lp(e),o=.086-.079*n;return Gp(r,a,[[-.238,o,.124],[-.153,o+.022,.137],[-.024,o-.019,.16],[.114,o+.015,.152],[.187,o,.133]],.01),Up(r,t.dark,.207,o,.129,.027,.01,12),Up(r,i,.207,o,.137,.012,.008,12),{channel:r,line:a,terminal:i,tint:e}}),u=[[-.175,.075],[.175,.075],[-.175,-.071],[.175,-.071]].map(([e,n])=>{let r=Up(c,t.steel,e,n,.139,.041,.02,10),i=Lp(5792603);return Up(c,i,e,n,.152,.028,.004,10),Vp(c,t.ink,e,n,.157,.03,.005,.003).rotation.z=e>0?-.48:.62,{head:r,led:i}});Vp(c,t.steel,0,0,.127,.066,.184,.013),Vp(c,t.brass,0,0,.139,.026,.134,.013);let d=new vi,f=new vi;f.position.set(0,-.162,.065),d.position.set(0,.162,0),f.add(d),i.add(f),Hp(d,t.panel,0,0,.02,.61,.328,.051,.035),Vp(d,t.light,0,.145,.05,.48,.009,.005),Hp(d,t.dark,0,.022,.052,.44,.107,.019,.019);for(let e=0;e<9;e+=1){let n=Vp(d,e===0?t.brass:t.mid,.175-e*.044,.022,.068,.015,.074,.006);n.rotation.z=-.28}Hp(d,t.ink,.111,-.092,.053,.165,.046,.03,.013),Hp(d,t.brass,.111,-.092,.084,.117,.025,.023,.008),Hp(d,t.ink,-.133,-.093,.049,.17,.044,.02,.012);let p=Vp(d,a,-.133,-.093,.063,.137,.017,.008);for(let e of[-1,1])Jp(i,t,e*.316,.166,.077,.016),Jp(i,t,e*.316,-.165,.077,.016);return qp(i,0,.262,.005,.527,.112,e=>{e.fillStyle=`#232b2b`,e.fillRect(0,10,384,75),e.fillStyle=`#d4da7b`,e.fillRect(0,10,11,75),e.fillStyle=`#edf0e8`,e.font=`bold 43px monospace`,e.fillText([`A / POWER`,`B / RELAY`,`C / ARRAY`][r],28,61),e.fillStyle=`#9aa99d`,e.fillRect(326,28,36,7),e.fillRect(326,55,20,7)}),{assembly:i,hinge:f,interior:o,wireBoard:s,fastenerBoard:c,wiring:l,bolts:u,lamp:a,meter:p}}function Zp(e,t){let n=new vi;n.position.set(.941,1.485,.622),e.add(n);let r=Lp(5270116),i=new vi;n.add(i),Up(n,t.ink,0,0,.013,.226,.04),Wp(n,r,0,0,.044,.21,.009);for(let e=0;e<=22;e+=1){let r=(-135+e/22*270)*Math.PI/180,i=Vp(n,e%5==1?t.brass:t.dark,Math.sin(r)*.249,Math.cos(r)*.249,.006,.011,e%5==1?.034:.02,.009);i.rotation.z=-r}Up(i,t.dark,0,0,.087,.178,.108),Up(i,t.mid,0,0,.149,.166,.035),Up(i,t.light,0,0,.178,.139,.029),Up(i,t.panel,0,0,.194,.109,.009);for(let e=0;e<24;e+=1){let n=e*Math.PI/12,r=Vp(i,t.steel,Math.sin(n)*.172,Math.cos(n)*.172,.104,.016,.02,.079);r.rotation.z=-n}return Hp(i,t.ink,0,.086,.202,.039,.071,.009,.012),Hp(i,t.brass,0,.086,.215,.018,.053,.008,.005),{assembly:n,rotator:i,light:r}}function Qp(e,t){let n=new vi;n.position.set(.94,1.107,.61),e.add(n);let r=Lp(0xe6a263);Hp(n,t.ink,0,0,0,.483,.193,.05,.035),Hp(n,t.dark,0,0,.023,.443,.156,.05,.033);let i=new vi;return i.position.z=.052,n.add(i),Hp(i,t.brassEdge,0,0,.008,.395,.117,.049,.026),Hp(i,r,0,0,.037,.367,.09,.024,.02),qp(i,0,0,.056,.305,.078,e=>{e.textAlign=`center`,e.fillStyle=`#1c1627`,e.font=`bold 61px monospace`,e.fillText(`CAPTURE`,192,69)}),{assembly:n,button:i,light:r}}function $p(e,t){Hp(e,t.dark,-.315,1.515,.606,1.835,.82,.068,.095),Hp(e,t.ink,-.315,1.515,.642,1.754,.738,.045,.062);let{context:n,texture:r}=Kp(640,272),i=new $a({map:r,toneMapped:!1});Bp(e,new gc(1.632,.67),i,-.315,1.515,.677),Vp(e,t.steel,-.315,1.858,.681,1.612,.01,.008),Vp(e,t.steel,-.315,1.171,.681,1.612,.01,.008);let a=-1,o=``;function s(e,t,{station:i,overload:s,golden:c,instability:l}){let u=Math.floor(t*22),d=Rp(e.tuning),f=Rp(e.target),p=Rp(e.progress),m=e.phase??`tutorial`,h=i!==`dark`,g=h&&[`tune`,`capture`,`story`,`done`].includes(m),_=e.spectrum??[],v=e.captured??[],y=m===`capture`||m===`tune`&&e.locked===!0,b=typeof e.hold==`number`,x=Rp(e.hold),S=b?x:m===`tune`?Rp(e.strength):p,C=Number(e.frequency??`137.500`),w=e.displayFrequency??(g?(C+(d-f)*.22).toFixed(3):C.toFixed(3)),T=t===0?[m,w,e.stage,y,i,s,c,Math.round(d*583),Math.round(f*583),Math.ceil(S*23),b,Math.round(l*8),e.inspecting,e.status,e.rareHighlight,e.lowBand,v.join(`,`),..._.map(e=>Math.round(e.position*583))].join(`:`):``;if(u===a&&T===o)return;a=u,o=T;let E=c?`#ffde8c`:s?`#ff9692`:y?`#d4da7b`:g?`#d8e7af`:`#94a9a3`,D=n.createLinearGradient(0,0,0,272);D.addColorStop(0,h?`#171f22`:`#17191e`),D.addColorStop(.5,c?`#403825`:s?`#3e262e`:h?`#1e2a2b`:`#1c2026`),D.addColorStop(1,`#171e22`),n.fillStyle=D,n.fillRect(0,0,640,272),n.strokeStyle=`#566252`,n.lineWidth=1,n.strokeRect(16,12,608,247),n.fillStyle=E,n.font=`bold 13px monospace`,n.textAlign=`left`,n.fillText(`RX–07   //   AETHER RECEIVER`,30,35),n.textAlign=`right`,n.fillText(`CH ${String((e.stage??0)+1).padStart(2,`0`)}`,609,35),n.fillStyle=`#f0f0e7`,n.font=`bold 37px monospace`,n.textAlign=`left`,n.fillText(h?w:`— — —`,28,77);let O=30+n.measureText(w).width;n.fillStyle=`#aeb9ad`,n.font=`bold 16px monospace`,h&&n.fillText(`MHz`,O+6,76),n.textAlign=`right`,n.fillStyle=y?`#f2e795`:E;let k=h?e.lowBand?`LOW BAND LATCH`:e.inspecting?`SERVICE`:b?`STABILISE`:s?`OVERLOAD`:m===`capture`?`DECODING`:c?`RESONANCE`:e.status===`recorded`&&m===`tune`?`RECORDED`:y?`LOCKED`:g?`TRACKING`:`ON STANDBY`:`NO POWER`;n.fillText(k,609,73);let A=e.rareHighlight&&_.find(e=>e.rare);if(g&&A){let e=28+Math.min(7,Math.floor(A.position*8))*583/8;n.fillStyle=`#ffca791d`,n.fillRect(e,94,583/8,124),n.fillStyle=`#ffcf857c`,n.fillRect(e,93,583/8,2)}for(let e=0;e<=16;e++)n.fillStyle=e%4==0?`#46574e`:`#2e3f3a`,n.fillRect(28+e*583/16,93,1,125);for(let e=0;e<=5;e++)n.fillStyle=e===5?`#586b60`:`#2e3f3a`,n.fillRect(28,93+e*125/5,583,1);let j=l*(t?7*Math.sin(t*2.63):4),M=28+d*583;if(g&&(n.fillStyle=y?`#d4da7b2b`:`#b5dfb318`,n.fillRect(M-14+j,93,28,125),n.fillStyle=y?`#e8ea9b`:`#99c4a8`,n.fillRect(M,93,2,125)),g){n.fillStyle=`#d2ee9077`;for(let e of _){let t=28+e.position*583;e.kind!==`noise`&&v.includes(e.index)&&n.fillRect(t-3,96,7,8)}}function N(e){let n=g?_.reduce((t,n)=>{let r=n.kind===`noise`?n.width*1.23:n.width*.78,i=n.amplitude*Math.exp(-(((e-n.position)/r)**2));return Math.max(t,i)},0):0,r=(Math.sin(e*390+t*6.5)*3+Math.sin(e*244-t*5.5)*3.5)*(1+l*.74+(s?.53:0)),i=(Math.sin(e*33+t*2)+1)*4;return 202-n*91-r-i}let P=n.createLinearGradient(0,93,0,218);P.addColorStop(0,c?`#ffdc8b9c`:s?`#ff8d8888`:y?`#d4da7ba6`:`#a7c79779`),P.addColorStop(1,`#c2d6a103`),n.beginPath(),n.moveTo(28,218);for(let e=28;e<=611;e+=2)n.lineTo(e,N((e-28)/583));n.lineTo(611,218),n.closePath(),n.fillStyle=P,n.fill(),n.beginPath();for(let e=28;e<=611;e+=2){let t=N((e-28)/583);e===28?n.moveTo(e,t):n.lineTo(e,t)}n.strokeStyle=h?E:`#46535c`,n.lineWidth=y?2.7:1.9,n.shadowColor=E,n.shadowBlur=10,n.stroke(),n.shadowBlur=0;for(let e=0;e<23;e++)n.fillStyle=h&&e/23<S?s||c||y?E:`#a7b888`:`#34473b`,n.fillRect(30+e*11,238,8,7);n.fillStyle=`#aeb9ad`,n.font=`12px monospace`,n.fillText(b?`STABILITY WINDOW`:`SIGNAL INTEGRITY`,609,245),n.fillStyle=`#00000020`;for(let e=0;e<272;e+=4)n.fillRect(0,e,640,1);r.needsUpdate=!0}return{update:s}}function em(){let e=new vi;e.name=`RX-07 Aether Receiver`;let t={ink:Ip(1185819),dark:Ip(2502708),mid:Ip(5135200),panel:Ip(0xa7b1a2),case:Ip(0xcbd0bb),light:Ip(0xe9e9d6,.46),steel:Ip(5859694,.4,.17),brass:Ip(0xf5ab63,.47),brassEdge:Ip(0x9a543a,.55),trace:Lp(0xa8b672),lamp:Lp(0xffb16a)};for(let n of[-1.065,1.065])for(let r of[-.39,.41])Hp(e,t.ink,n,.06645,r,.35,.114,.26,.027,!0);Hp(e,t.dark,0,.172,-.015,2.71,.23,1.14,.11,!0),Hp(e,t.steel,0,.259,-.004,2.61,.08,1.08,.033),Hp(e,t.dark,0,.656,-.021,2.66,.79,1.122,.113,!0),Hp(e,t.case,0,1.483,-.021,2.64,.974,1.15,.135,!0),Hp(e,t.mid,0,1.516,.51,2.562,.913,.14,.107),Hp(e,t.panel,0,1.517,.584,2.491,.85,.091,.09),Hp(e,t.light,0,2.002,-.048,2.606,.105,1.106,.048,!0),Hp(e,t.dark,0,.963,.571,2.618,.109,.12,.028),Hp(e,t.brass,-1.185,.962,.64,.098,.022,.005,.009),Hp(e,t.brass,1.185,.962,.64,.098,.022,.005,.009),Hp(e,t.case,0,.311,.562,2.47,.039,.08,.013),Vp(e,t.trace,0,.307,.611,2.264,.009,.006),Vp(e,t.steel,0,2.064,.406,2.34,.01,.012);for(let n of[-1.245,1.243])Jp(e,t,n,1.921,.635),Jp(e,t,n,1.054,.638,.019);let n=new vi;n.position.x=1.34,n.rotation.y=Math.PI/2,e.add(n),Hp(n,t.steel,.049,1.503,.029,.81,.679,.058,.072),Hp(n,t.dark,.05,1.503,.063,.757,.627,.047,.059),Up(n,t.ink,.195,1.491,.091,.204,.02),Wp(n,t.steel,.195,1.491,.096,.175,.016);let r=new vi;r.position.set(.195,1.491,.112),n.add(r);for(let e=0;e<7;e++){let n=(e+.12)*Math.PI*2/7,i=Hp(r,t.mid,Math.cos(n)*.094,Math.sin(n)*.094,0,.159,.055,.008,.023);i.rotation.z=n+.43}Up(n,t.steel,.195,1.491,.115,.056,.026);for(let e=0;e<7;e++)Vp(n,t.steel,-.19,1.681-e*.057,.091,.194,.019,.027);for(let[e,r]of[[-.287,1.75],[.389,1.75],[-.287,1.249],[.389,1.249]])Jp(n,t,e,r,.089,.019);qp(n,.048,1.079,.002,.592,.096,e=>{e.fillStyle=`#2b273d`,e.fillRect(0,0,384,96),e.fillStyle=`#f8b97c`;for(let t=-98;t<460;t+=58)e.beginPath(),e.moveTo(t,96),e.lineTo(t+24,96),e.lineTo(t+116,0),e.lineTo(t+92,0),e.closePath(),e.fill()});for(let n of[-1.36,1.36]){let r=Math.sign(n);Gp(e,t.dark,[[n,.79,-.28],[n+r*.08,.76,-.25],[n+r*.094,.72,-.006],[n+r*.08,.75,.26],[n,.79,.29]],.036),Vp(e,t.steel,n+r*.016,.79,-.284,.035,.106,.12),Vp(e,t.steel,n+r*.016,.79,.284,.035,.106,.12)}Hp(e,t.dark,.93,2.087,-.252,.348,.079,.324,.033),Hp(e,t.mid,.951,2.18,-.264,.187,.13,.207,.028),Hp(e,t.lamp,.951,2.272,-.265,.151,.071,.172,.026),Hp(e,t.brassEdge,.951,2.323,-.265,.17,.023,.187,.011),Gp(e,t.dark,[[-1.08,1.999,-.363],[-1.07,2.178,-.363],[-.943,2.295,-.363],[-.63,2.299,-.363],[-.495,2.179,-.363],[-.49,2.018,-.363]],.028),Vp(e,t.steel,-.981,2.064,-.361,.284,.029,.161),Vp(e,t.steel,-.537,2.066,-.361,.204,.031,.161);let i=$p(e,t),a=Zp(e,t),o=Qp(e,t),s=[-.8,0,.8].map((n,r)=>Xp(e,t,n,r)),c=new vi;c.position.set(0,.28,0),c.visible=!1,e.add(c);let l=new $a({color:0xffdc82,transparent:!0,opacity:.88,depthWrite:!1,toneMapped:!1});for(let[e,t]of[[1.47,.013],[1.59,.008]])Wp(c,l,0,.01,0,e,t).rotation.x=Math.PI/2;let u=new vi;c.add(u);for(let e=0;e<24;e+=1){let t=e*Math.PI/12,n=Vp(u,l,1.53*Math.cos(t),.014,1.53*Math.sin(t),.079,.009,.017);n.rotation.y=-t}let d=Kp(64,64),f=d.context.createRadialGradient(38,26,2,32,32,29);f.addColorStop(0,`#f6cfd9b8`),f.addColorStop(.54,`#cba3b66f`),f.addColorStop(1,`#b185a200`),d.context.fillStyle=f,d.context.fillRect(0,0,64,64),d.texture.needsUpdate=!0;let p=new vi;p.visible=!1,e.add(p);let m=Array.from({length:5},()=>{let e=new Ka(new Ma({map:d.texture,transparent:!0,depthWrite:!1}));return p.add(e),e}),h=Array.from({length:8},(n,r)=>{let i=Lp(4872536);return Hp(e,t.ink,-1.098+r*.099,1.081,.633,.065,.041,.016,.013),Hp(e,i,-1.098+r*.099,1.081,.649,.042,.02,.013,.008),i});qp(e,.051,1.075,.638,.628,.123,e=>{e.fillStyle=`#273333`,e.fillRect(0,18,384,58),e.fillStyle=`#e4ece3`,e.font=`bold 40px monospace`,e.fillText(`AETH / RX-07`,16,62),e.fillStyle=`#d4da7b`,e.fillRect(332,28,16,39),e.fillRect(356,28,16,39)});let g={repair0:Yp(s[0].assembly,`repair0`),repair1:Yp(s[1].assembly,`repair1`),repair2:Yp(s[2].assembly,`repair2`),tune:Yp(a.assembly,`tune`),capture:Yp(o.assembly,`capture`)};function _(e,t,n){e.color.setHex(t),e.emissive.setHex(t),e.emissiveIntensity=n}let v=new J;function y(e,n=0,d=1/60,{station:f=`normal`,san:g=100,golden:y=e.golden}={}){let b=1-Math.exp(-Math.min(d,.1)*15),x=.76+.18*Math.sin(n*3.8),S=Rp((46-g)/46),C=!!e.overload,w=f===`dark`,T=Rp(e.tuning),E=Rp(e.progress),D=e.phase===`tutorial`,O=e.phase===`tune`||e.phase===`capture`,k=e.phase===`capture`||e.phase===`tune`&&e.locked===!0,A=Rp(e.strength);a.rotator.rotation.z=yr.lerp(a.rotator.rotation.z,(.5-T)*Math.PI*1.5+S*.042*Math.sin(n*3.13),b),_(a.light,y?0xffcf67:C?0xff8e85:O?k?zp:0x99cbb1:5266518,O?.45+A:.2);let j=Rp(e.flash);_(o.light,y?0xffd484:k?0xffb363:0xc1845d,k?.75+x:.25+j*.8),o.button.position.z=yr.lerp(o.button.position.z,.052-j*.023,b),s.forEach(({hinge:t,interior:r,wireBoard:i,fastenerBoard:a,wiring:o,bolts:s,lamp:c,meter:l},u)=>{let d=Rp(e.repairs?.[u]),f=u===(e.currentRepair??(D?0:-1))&&(e.phase===`repair`||D);_(c,d>=1?y?0xffcf76:zp:f?0xffb469:5924967,f?x+.3:d>=1?.56:.12);let p=Math.max(.15,d||(f?.32+x*.13:.15));l.scale.x=p,l.position.x=-.133-(1-p)*.068;let m=f&&e.inspecting,h=e.repairKind===`screw`;if(t.rotation.x=n?yr.lerp(t.rotation.x,m?1.46:0,b):m?1.46:0,r.visible=t.rotation.x>.19,!r.visible)return;i.visible=!h,a.visible=h;let g=Math.floor(Number(e.repairStep)||0);o.forEach(({channel:t,line:n,terminal:r,tint:i},a)=>{t.visible=e.repairKind!==`wire`||a<(e.repairTotal??o.length);let s=(e.installedWires??[]).includes(a)||!e.installedWires&&a<g;_(r,s?zp:3688771,s?.85:.13),_(n,i,s?.39:.075)}),s.forEach(({head:t,led:n},r)=>{let i=(e.tightenedBolts??[]).includes(r)||!e.tightenedBolts&&r<g;_(n,i?zp:5071969,i?.91:.19),t.position.z=i?.138:.154})}),h.forEach((t,n)=>{let r=e.phase===`tune`?A:E,i=!w&&n<8*r;_(t,i?y?0xffd16e:C?0xff8177:k&&n>5?0xffbc75:zp:4542024,i?.77:.16)}),_(t.lamp,y?0xffd87b:C?0xff8171:0xffb16a,w?.18:D?x+.2:k?1.4:.52),t.case.color.lerp(v.setHex(y?0xddbb72:C?0xc69898:0xcbd0bb),b),t.panel.color.lerp(v.setHex(y?0xba9750:0xa7b1a2),b),r.rotation.z=w?0:n*(C?-6.5:D?-.9:-3.1),c.visible=!!y,u.rotation.y=n*.42,l.opacity=.76+.1*Math.sin(n*1.7),p.visible=C&&!w,p.visible&&m.forEach((e,t)=>{let r=(n*.43+t/m.length)%1,i=.16+r*.58;e.scale.set(i,i*1.3,1),e.position.set(1.33+r*.34,1.9+r*1.08,-.22-r*.28),e.material.opacity=(1-r)*.49}),i.update(e,n,{station:f,overload:C,golden:y,instability:S})}return y({currentRepair:0,phase:`tutorial`,tuning:.44,target:.7},0),{group:e,targets:g,update:y}}var tm=new yc(1,24,18),nm=new qo(1,1,1),rm=new $a({colorWrite:!1,depthWrite:!1});yr.clamp;function im(e,t=.62,n=0){return new Mc({color:e,roughness:t,metalness:n})}function am(e,t=1){return new $a({color:e,opacity:t,transparent:t<1,depthWrite:t===1,toneMapped:!1})}function om(e,t,n,r=0,i=0,a=0){let o=new fo(t,n);return o.position.set(r,i,a),e.add(o),o}function sm(e,t=0,n=0,r=0){let i=new vi;return i.position.set(t,n,r),e.add(i),i}function cm(e,t,n,r,i,a,o,s){let c=om(e,tm,t,n,r,i);return c.scale.set(a,o,s),c}function lm(e,t,n,r,i,a,o,s){let c=om(e,nm,t,n,r,i);return c.scale.set(a,o,s),c}function um(e,t,n,r,i,a,o,s,c=1){let l=om(e,new Yo(a,o,s,24),t,n,r,i);return l.scale.z=c,l}function dm(e,t){let n=[],r=[];for(let e=0;e<=60;e+=1){let t=e%60*Math.PI*2/60,i=e%5<2?.02:-.017;for(let[e,r]of[[.269+i*.35,.151],[.405+i,-.453]])n.push(e*Math.cos(t),r,e*Math.sin(t)*.77);if(!e)continue;let a=e*2;r.push(a-2,a,a-1,a-1,a,a+1)}let i=new xa;return i.setAttribute(`position`,new la(n,3)),i.setIndex(r),i.computeVertexNormals(),om(e,i,t)}function fm(e,t,n,r=.014,i=0){let a=new Ds(n.map(([e,t])=>new K(e,t))),o=Math.min(.013,r/2);return om(e,new dc(a,{depth:r,bevelEnabled:!0,bevelThickness:o,bevelSize:o,bevelSegments:2,steps:1}),t,0,0,i)}function pm(e,t,n,r,i=.55){let a=new os(n.map(e=>new q(...e))),o=[],s=[];for(let e=0;e<=16;e+=1){let t=e/16,n=a.getPoint(t),c=a.getTangent(t),l=new q(c.y,-c.x,0).normalize(),u=t<.45?yr.lerp(r[0],r[1],t/.45):yr.lerp(r[1],r[2],(t-.45)/.55);for(let t=0;t<9;t+=1){let r=t*Math.PI*2/9,a=n.clone().addScaledVector(l,u*Math.cos(r));if(a.z+=Math.sin(r)*u*i,o.push(...a.toArray()),e===0)continue;let c=(e-1)*9+t,d=c-t+(t+1)%9;s.push(c,c+9,d,d,c+9,d+9)}}let c=new xa;return c.setAttribute(`position`,new la(o,3)),c.setIndex(s),c.computeVertexNormals(),om(e,c,t)}function mm(e,t,n,r){return om(e,new xc(new os(r.map(e=>new q(...e))),21,n,6),t)}function hm(e,t,n,r,i,a){let o=lm(e,rm,0,n,.08,r,i,a);return o.name=t,o.userData.action=t,o}function gm(e,t,n,r,i,a){return om(e,new mc(a,0),t,n,r,i)}function _m(e,t){let n=new Ac({transparent:!0,depthWrite:!1,uniforms:{strength:{value:.55}},vertexShader:`
      varying vec2 shadowUv;
      void main() {
        shadowUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      varying vec2 shadowUv;
      uniform float strength;
      void main() {
        float falloff = 1.0 - smoothstep(0.1, 0.5, distance(shadowUv, vec2(0.5)));
        gl_FragColor = vec4(0.013, 0.017, 0.038, falloff * strength);
      }
    `}),r=om(e,new gc(t,t*.64),n,0,.013,.034);return r.rotation.x=-Math.PI/2,r}function vm(e){let t=sm(e);t.name=`折影 · 西装球头前辈`;let n=sm(t);_m(t,1.55);let r=im(2438992),i=im(1383984),a=im(4414588,.42),o=im(5466755),s=im(0xe8eeed),c=im(2634122,.4),l=im(0xe2c37c,.48,.48);for(let e of[-1,1]){let t=um(n,i,e*.192,.475,0,.148,.116,.91,.79);t.rotation.z=e*-.053,mm(n,o,.009,[[e*.163,.842,.09],[e*.192,.54,.102],[e*.227,.169,.09]]),cm(n,i,e*.215,.091,.091,.15,.086,.214),lm(n,a,e*.215,.039,.12,.277,.022,.29)}let u=sm(n,0,.85,0);fm(u,r,[[-.34,-.047],[.34,-.047],[.381,.482],[.495,.812],[.368,.955],[.179,.997],[-.179,.997],[-.368,.955],[-.495,.812],[-.381,.482]],.43,-.22),fm(u,s,[[-.197,.965],[.204,.965],[.087,.41],[-.03,.36]],.019,.22),fm(u,c,[[-.004,.865],[.054,.845],[.032,.775],[.059,.487],[.002,.41],[-.052,.482],[-.025,.775],[-.039,.844]],.016,.251);for(let e of[-1,1])fm(u,a,[[e*.184,.967],[e*.356,.853],[e*.355,.756],[e*.235,.769],[e*.3,.696],[e*.057,.415],[e*.102,.78]],.022,.239),fm(u,s,[[e*.142,.978],[e*.029,.92],[e*.077,.817],[e*.191,.934]],.024,.254),mm(u,o,.008,[[e*.335,.318,.247],[e*.224,.295,.248],[e*.169,.284,.247]]);cm(u,l,.053,.309,.252,.02,.02,.01),cm(u,l,.052,.185,.252,.019,.019,.01),lm(u,l,.254,.678,.267,.022,.022,.02).rotation.z=Math.PI/4,fm(u,s,[[-.321,.614],[-.271,.654],[-.236,.622],[-.196,.634],[-.183,.598],[-.323,.596]],.012,.247),lm(u,a,-.255,.587,.264,.149,.014,.02),um(n,l,0,1.84,0,.226,.243,.045,.88),um(n,i,0,1.889,0,.237,.241,.072,.89);let d=[-1,1].map(e=>{let t=sm(u,e*.41,.816,-.005);return cm(t,r,0,-.168,0,.146,.311,.138),um(t,r,0,-.404,.005,.119,.089,.29,.95),um(t,s,0,-.542,.005,.086,.081,.05),cm(t,im(0xd7e7cf),.006,-.606,.032,.077,.09,.066),cm(t,l,e*-.046,-.471,.091,.014,.014,.011),t}),f=sm(d[1],-.062,-.618,.142),p=lm(f,i,0,0,0,.245,.325,.024);p.rotation.z=.052,lm(f,s,0,-.01,.017,.198,.262,.013);for(let e=0;e<4;e+=1)lm(f,o,-.028,.069-e*.045,.028,.124-e*.011,.008,.005);lm(f,l,0,.132,.031,.078,.031,.016);let m=sm(n,0,2.384,0),h=Pp(`green`,{orbital:!1});h.group.scale.setScalar(.936),m.add(h.group),gm(m,l,0,-.477,.158,.049).scale.set(1.17,.57,.81);let g=ym(m),_=hm(t,`mentor`,1.71,1.19,2.03,.87);function v({pose:e,time:t,active:r,hallucination:i,step:a}){h.group.visible=!i,g.visible=i,n.rotation.z=yr.lerp(n.rotation.z,e===`sigh`?-.075:0,a),m.rotation.z=yr.lerp(m.rotation.z,e===`note`?-.115:e===`shock`?.12:.025,a),m.rotation.x=e===`sigh`?.091:0,m.position.y=2.384+.014*Math.sin(t*1.86),h.actor.scale.y=1+(r?.029*Math.sin(t*4.3):.01*Math.sin(t*1.8));let o=e===`note`||e===`pleased`;d[0].rotation.set(e===`tie`?-.91:-.051,0,e===`tie`?.39:-.15),d[1].rotation.set(o?-1.15:e===`shock`?-.35:-.069,0,o?-.24:.18),f.visible=e===`note`}return{root:t,hit:_,animate:v}}function ym(e){let t=sm(e,0,.12,.006),n=[[0,-.39],[.228,-.378],[.4,-.236],[.445,-.03],[.34,.209],[.19,.46],[.084,.714],[.003,.871]],r=new Nc({color:7524060,roughness:.21,metalness:.28,clearcoat:.9,transparent:!0,opacity:.84,emissive:1199974,emissiveIntensity:.75});return om(t,new hc(new Cs(n.map(e=>new K(...e))).getPoints(36),36),r),mm(t,am(0xb4fff4,.61),.014,[[-.242,-.159,.308],[-.321,.066,.272],[-.278,.224,.225],[-.178,.424,.139]]),cm(t,am(0xecffff,.75),-.13,.447,.138,.031,.056,.014),t}function bm(e){let t=sm(e);t.name=`蓝色技术猫 · 工程师兼店主`,_m(t,1.6);let n=sm(t,0,1.57,.036),r=Pp(`blue`,{goggles:!0,orbital:!0});r.group.scale.setScalar(1.05),n.add(r.group);let i=im(0xdbb06c,.43,.4),a=im(0xa8c7d7,.31,.57),o=im(1517624),s=sm(t,0,0,-.3);um(s,o,0,.539,0,.444,.535,.906,.86),um(s,a,0,1.01,0,.539,.536,.086,.85),um(s,i,0,.197,.003,.483,.504,.062,.87);let c=sm(s,-.337,1.096,.244);lm(c,i,0,0,0,.34,.086,.217),lm(c,o,0,.045,.011,.31,.025,.191),mm(c,a,.012,[[-.071,.049,0],[-.06,.098,0],[.065,.097,0],[.076,.051,0]]);for(let[e,t]of[7071190,0x99d9ff,0xccb2f3].entries()){let n=.15+e*.119;um(s,im(t,.33,.12),n,1.146,.205,.044,.053,.185),um(s,o,n,1.252,.205,.043,.043,.038)}let l=sm(n,.456,-.051,.254);fm(l,a,[[-.034,-.23],[.042,-.231],[.046,.054],[.113,.133],[.106,.239],[.062,.205],[.052,.15],[-.024,.147],[-.043,.208],[-.089,.235],[-.103,.137],[-.036,.053]],.051),lm(l,o,.006,-.152,.067,.022,.106,.01);let u=hm(t,`tech`,1.555,1.39,1.26,1);function d({pose:e,time:t,active:i}){let a=e===`cheer`||e===`smug`,o=e===`repair`;n.position.y=1.57+(a?.1:0)+.063*Math.sin(t*1.96),n.rotation.z=.05*Math.sin(t*1.4)+(a?-.172:o?.104:-.049),r.actor.scale.y=1+.034*Math.sin(t*(i?4.2:1.91)),l.rotation.z=o?-.94+.31*Math.sin(t*2.3):-.24,l.position.set(.46,o?-.14:-.047,.235),r.spark.position.x=.634*Math.cos(t*.82),r.spark.position.y=.155*Math.sin(t*.82)}return{root:t,hit:u,animate:d}}function xm(e){let t=sm(e);t.name=`羽啾 · 观测所站长`;let n=sm(t);_m(t,1.35);let r=im(0xffdfd0,.77),i=im(0xffeae1,.77);i.emissive.setHex(0xad6359),i.emissiveIntensity=.2;let a=im(2369592,.66),o=im(0xe8eaf3,.48,.04),s=im(0xf8f7fd,.32,.02),c=im(0xa5a8ca,.55),l=im(0xf4f4ea,.5),u=im(0xd0d8e5,.49),d=im(8955881,.43,.21),f=im(0xb9df7a,.54),p=im(0xffd26f,.4,.4);for(let e of[-1,1])um(n,u,e*.156,.557,0,.102,.084,.788,.9),um(n,a,e*.153,.372,.007,.104,.093,.42,.93),um(n,u,e*.155,.56,.003,.109,.109,.045,.83),cm(n,l,e*.163,.106,.079,.114,.117,.171),lm(n,a,e*.16,.039,.108,.219,.03,.282);let m=sm(n,0,1.11,.007);dm(m,l),um(m,u,0,-.446,0,.398,.401,.023,.75),um(m,l,0,.395,0,.352,.241,.63,.72),cm(m,i,0,.717,-.01,.341,.137,.232),um(m,a,0,.644,0,.355,.347,.116,.708),um(m,f,0,.668,0,.358,.357,.018,.71),um(m,a,0,.144,.001,.276,.274,.079,.744),lm(m,f,0,.148,.216,.103,.063,.03),lm(m,a,0,.147,.238,.052,.029,.017);for(let e of[-1,1])mm(m,a,.02,[[e*.164,.603,.207],[e*.123,.361,.247],[e*.101,.132,.216]]),lm(m,u,e*.132,.415,.253,.057,.035,.015);um(m,r,0,.828,-.016,.103,.101,.196,.88),um(m,d,0,.882,-.016,.11,.11,.055,.916),lm(m,l,0,.885,.092,.1,.043,.019),lm(m,d,0,.885,.105,.061,.024,.014);let h=[-1,1].map(e=>{let t=sm(m,e*.378,.587,0);cm(t,l,0,-.235,0,.138,.305,.149),um(t,a,0,-.45,.009,.104,.093,.078,.99),um(t,u,0,-.5,.009,.09,.089,.026,.98),cm(t,r,-.015,-.557,.027,.069,.104,.07);for(let n=0;n<3;n+=1)lm(t,u,e*.104,-.177-.073*n,.083,.02,.035,.018);return t}),g=sm(n,0,2.486,-.009);cm(g,c,0,.02,-.105,.459,.557,.337),cm(g,o,.018,.08,-.116,.45,.545,.32);let _=om(g,new hc(new Cs([[.001,-.363],[.136,-.333],[.239,-.261],[.304,-.155],[.347,-.032],[.366,.095],[.35,.239],[.281,.379],[.133,.444],[.001,.463]].map(e=>new K(...e))).getPoints(36),48),i,0,-.031,.058);_.scale.z=.8;for(let e of[-1,1]){let t=sm(g,e*.168,-.039,.329);t.rotation.y=e*.18,cm(t,am(5457761),0,.002,0,.118,.076,.025),cm(t,am(0xf8f5ff),0,-.009,.014,.106,.057,.024),cm(t,am(0xa9b8f5),e*-.008,-.005,.035,.052,.059,.018),cm(t,am(7829960),e*-.005,.01,.047,.044,.044,.01),cm(t,am(5132924),e*-.007,.003,.057,.018,.03,.015),cm(t,am(0xffffff),-.02,.029,.066,.019,.016,.007),cm(t,am(0xe2ebff),.02,-.028,.061,.009,.008,.006),mm(t,am(3946058),.014,[[-.116,.006,.023],[-.08,.042,.034],[0,.059,.037],[.075,.038,.036],[.112,.012,.025]]),mm(t,am(3946058),.009,[[e*.087,.026,.035],[e*.116,.048,.031],[e*.127,.068,.028]]),mm(g,am(8414846),.009,[[e*.084,.096,.338],[e*.163,.12,.328],[e*.264,.102,.297]]),cm(g,am(0xeaa39e,.36),e*.249,-.155,.276,.062,.03,.016),cm(g,r,e*.339,-.078,.034,.073,.108,.063)}cm(g,r,0,-.119,.341,.025,.029,.04);let v=sm(g,0,-.231,.307);cm(v,am(0xa65c69),0,0,0,.043,.017,.021),cm(v,am(0xf6c7c7),0,-.008,.011,.027,.006,.013);let y=sm(g);for(let[e,t]of[{points:[[-.056,.492,.08],[-.233,.421,.238],[-.253,.243,.344],[-.226,.078,.363]],widths:[.051,.112,.005]},{points:[[.022,.516,.111],[-.067,.401,.3],[-.11,.22,.356],[-.058,.035,.356]],widths:[.07,.107,.004]},{points:[[.053,.527,.096],[.107,.421,.263],[.095,.234,.354],[.143,.087,.333]],widths:[.049,.106,.004]},{points:[[.121,.491,.087],[.243,.367,.213],[.244,.235,.327],[.277,.152,.278]],widths:[.058,.108,.005]},{points:[[-.212,.419,-.002],[-.365,.207,.129],[-.378,-.103,.162],[-.282,-.37,.18]],widths:[.083,.117,.007]},{points:[[.239,.4,-.055],[.402,.162,.149],[.371,-.18,.185],[.225,-.42,.238]],widths:[.101,.13,.004]},{points:[[-.326,.246,-.096],[-.435,.021,-.086],[-.421,-.267,-.093],[-.302,-.382,-.095]],widths:[.073,.099,.009]},{points:[[.326,.24,-.086],[.442,.011,-.137],[.411,-.283,-.114],[.312,-.405,-.108]],widths:[.076,.083,.009]}].entries())pm(y,e===2||e===5?s:o,t.points,t.widths);mm(y,s,.025,[[-.027,.463,.185],[-.03,.66,.145],[.037,.752,.126],[.083,.601,.188],[.014,.467,.243]]),cm(y,d,.232,.469,.022,.034,.056,.033).rotation.z=.67,cm(y,d,-.211,.483,.016,.035,.05,.03).rotation.z=-.59,lm(y,a,.285,.219,.316,.125,.018,.021).rotation.z=-.33;let b=sm(y,.275,.282,.33);b.rotation.z=-.18,cm(b,f,0,0,0,.048,.031,.022),cm(b,f,-.032,.02,0,.015,.022,.013).rotation.z=.29,cm(b,f,.031,.02,0,.014,.021,.013).rotation.z=-.29,mm(y,d,.014,[[.29,.454,-.035],[.412,.496,-.082],[.6,.339,-.066],[.697,.223,-.073]]),gm(y,p,.697,.224,-.073,.074);function x({pose:e,time:t,active:n,step:r}){let i=e===`angry`||e===`annoyed`,a=e===`satisfied`||e===`smile`||e===`soft`,o=e===`angry`;g.rotation.z=yr.lerp(g.rotation.z,a?-.107:i?.062:.018,r),g.rotation.x=i?.117:Math.sin(t*1.42)*.019,v.scale.y=e===`smile`?1.63:n?1.1+.49*Math.sin(t*4.9):.93,h[0].rotation.set(o?-2.44:a?-.53:-.14,o?-.18:0,o?-.54:-.19),h[1].rotation.set(a?-.88:-.138,0,a?-.2:.18)}return{root:t,animate:x}}function Sm(e,t,n=!1,r=!1){let i=sm(e);if(fm(i,t,[[-.27,-.17],[-.33,-.062],[-.325,.074],[-.278,.18],[-.26,.322],[-.153,.25],[.139,.25],[.262,.333],[.299,.177],[.335,.087],[.33,-.095],[.251,-.199],[.12,-.229],[.035,-.202],[-.073,-.242],[-.143,-.216]],.013),n){let e=am(7829835,.65);mm(i,e,.01,[[-.228,.017,.034],[-.109,-.023,.035],[.058,-.011,.035],[.284,-.04,.024]]);for(let t of[-1,1])mm(i,e,.01,[[t*.182,.087,.033],[t*.126,.065,.033],[t*.077,.088,.035]]);mm(i,e,.007,[[-.034,-.088,.036],[0,-.122,.035],[.041,-.089,.035]])}if(r){let e=im(0xc5956b,.55,.4);mm(i,e,.022,[[-.386,.29,-.003],[-.26,.381,-.003],[-.035,.5,-.003],[.228,.38,-.003],[.381,.29,-.003]]),mm(i,e,.022,[[-.031,.49,-.003],[-.03,.612,-.003],[.043,.692,-.003],[.124,.643,-.003]]);for(let t of[-.21,.178])lm(i,e,t,.255,.043,.036,.092,.028).rotation.z=t*.88}return i}function Cm(e){let t=sm(e);t.name=`一般路过宇宙猫 · 值班观测员`,_m(t,1.32);let n=Pp(`green`);n.group.position.y=.95,t.add(n.group);let r=Sm(t,im(0xc5bb7a),!0,!0);r.position.y=.9;function i({pose:e,time:t,collapsed:i}){r.visible=i,n.group.visible=!i,n.actor.scale.y=(e===`thirst`?.88:e===`woozy`?.95:1)+.022*Math.sin(t*2.3),n.group.position.y=.95+.046*Math.sin(t*2.25),n.group.rotation.z=e===`woozy`?.23+.05*Math.sin(t*1.96):.07}return{root:t,animate:i}}function wm(e){let t={mentor:vm(e),chief:xm(e),tech:bm(e),rookie:Cm(e)},n=new q;function r({actor:e=null,pose:r,time:i,step:a,mobile:o,close:s,station:c,san:l,ending:u,stage:d}){let f=u===`bad`,p=c===`storm`&&l<=33,m=e==null&&!s&&!u;for(let[s,c]of Object.entries(t)){let t=e===s,l=(u===`hidden`||u===`true`||u===`normal`)&&!f&&!e&&(o?s===`chief`||s===`rookie`:s!==`rookie`),h=m&&(s===`mentor`||s===`tech`&&d>0);if(c.root.visible=f?s===`rookie`:t||l||h,!c.root.visible)continue;let g=t||f,_=s===`mentor`||s===`rookie`,v=f?-.74:g?_?o?-1.55:-2.32:o?1.88:2.42:_?o?-2.4:-3.31:s===`chief`?1.87:o?2.42:3.4,y=f?1.52:g?.6:s===`tech`?-.31:-.55;n.set(v,-.098,y),c.root.position.lerp(n,a),c.root.scale.setScalar(o&&g&&!f?.88:1),c.root.rotation.y=yr.lerp(c.root.rotation.y,_?.4:.244,a),c.animate({pose:t?r:null,time:i,active:t,hallucination:p,collapsed:f,step:a})}}return{update:r,targets:{mentor:t.mentor.hit,tech:t.tech.hit}}}var Tm=[0xd4da7b,0xa2d9e5,0xc6d48e,0xf3bc9b,9560523,0xc9a5fb,0x9ddaff,0xf2b0d1,0xb7e5a6,0xffd3a3],Em=Math.PI*2,Dm=e=>e*Math.PI/180,Om=2373444,km={dark:{sky:6581637,fog:3290691,light:1.1,key:1.29,blue:1.17,fill:5.9,grid:.36,dust:.66},normal:{sky:0xffffff,fog:4413559,light:2,key:2.4,blue:2.1,fill:11,grid:.61,dust:.37},storm:{sky:0xb54d81,fog:7026014,light:1.36,key:2.18,blue:1.88,fill:11,grid:.55,dust:.62}};function Am(e,t={}){return new Mc({color:e,roughness:.72,metalness:.17,...t})}function jm(e,t=1){return new $a({color:e,transparent:t<1,opacity:t})}function Mm(e,t,n,r,i,a){let o=new fo(t,n);return o.position.set(r,i,a),e.add(o),o}function X(e,t,n,r,i,a,o,s){return Mm(e,new qo(a,o,s),t,n,r,i)}function Nm(e,t,n,r){return Mm(e,new xc(new os(n.map(e=>new q(...e))),22,r,7,!1),t,0,0,0)}function Pm(e,t,n,r,i,a,o){return Mm(e,new bc(a,o,6,52),t,n,r,i)}function Fm(e,{text:t,subtext:n,x:r,y:i,z:a,width:o,height:s,color:c=`#88c9ee`,alpha:l=.98,background:u=null}){let d=document.createElement(`canvas`);d.width=640,d.height=187;let f=d.getContext(`2d`);u&&(f.fillStyle=u,f.fillRect(0,0,d.width,d.height)),f.textBaseline=`middle`,f.fillStyle=c,f.font=`700 62px ui-monospace, monospace`,f.fillText(t,12,72),f.font=`500 26px ui-monospace, monospace`,f.globalAlpha=.72,f.fillText(n,14,139);let p=new Uo(d);return p.colorSpace=On,Mm(e,new gc(o,s),new $a({map:p,transparent:!0,opacity:l,depthWrite:!1}),r,i,a)}function Im(e,t,n,r,i,a,o){let s=document.createElement(`canvas`);s.width=s.height=64;let c=s.getContext(`2d`),l=c.createRadialGradient(32,32,1,32,32,32);l.addColorStop(0,`#fff`),l.addColorStop(.28,`#ffffffdd`),l.addColorStop(.58,`#ffffff56`),l.addColorStop(1,`#ffffff00`),c.fillStyle=l,c.fillRect(0,0,64,64);let u=new Uo(s),d=Mm(e,new gc(a,a),new $a({map:u,color:t,opacity:o,transparent:!0,depthWrite:!1}),n,r,i);return d.rotation.x=-Math.PI/2,d}function Lm(e){let t=new vi;t.name=`副电台 · RX-B`,e.add(t);let n=Am(2502711),r=Am(7575964,{metalness:.18}),i=Am(0xe4dfb9),a=Am(0xaabbb7,{roughness:.46,metalness:.35}),o=Am(7824987),s=Am(2505533,{roughness:.39}),c=jm(4279104),l=X(t,n,0,.196,0,.432,.38,.356),u=new vi;t.add(u),X(u,o,0,.391,0,.81,.066,.548),X(u,a,0,.414,.004,.754,.022,.516),X(u,r,0,.584,0,.766,.321,.317),X(u,n,0,.444,.011,.736,.039,.313),X(u,i,0,.615,.161,.724,.211,.028),X(u,n,-.193,.611,.181,.28,.175,.018);for(let e=0;e<9;e+=1)X(u,s,-.194,.542+e*.0176,.194,.233,.009,.009);for(let e of[-.326,.327])for(let t of[.531,.704])Mm(u,new yc(.01,8,7),a,e,t,.181).scale.z=.46;X(u,n,.062,.657,.176,.201,.07,.024),Mm(u,new Yo(.052,.052,.017,20),n,.248,.591,.186).rotation.x=Math.PI/2,Mm(u,new Yo(.043,.043,.028,20),a,.248,.591,.201).rotation.x=Math.PI/2,X(u,n,.248,.614,.217,.008,.021,.004),Mm(u,new yc(.015,12,8),c,.094,.555,.197).scale.z=.41;for(let e of[.004,.042])X(u,r,e,.556,.194,.022,.036,.013);Nm(u,i,[[-.175,.716,-.001],[-.15,.815,-.001],[.123,.825,-.006],[.164,.722,-.012]],.011),X(u,n,.282,.744,-.075,.049,.041,.048),Nm(u,a,[[.277,.739,-.074],[.31,.849,-.146],[.383,1.068,-.264],[.422,1.166,-.326]],.009),Mm(u,new yc(.017,11,8),a,.422,1.166,-.326);let d=document.createElement(`canvas`);d.width=224,d.height=76;let f=d.getContext(`2d`),p=new Uo(d);p.colorSpace=On,Mm(u,new gc(.175,.058),new $a({map:p,toneMapped:!1}),.062,.657,.19),Fm(u,{text:`RX-B`,subtext:`SIDE RADIO`,x:.084,y:.61,z:.192,width:.149,height:.043,color:`#38484b`});let m=X(u,new $a({colorWrite:!1,depthWrite:!1}),0,.635,.065,.805,.461,.504);m.userData.action=`side-radio`,m.name=`side-radio`;let h;function g(e,n,r){t.position.set(e?1.65:2.77,e?-.018:-.093,e?.97:1.12),t.scale.setScalar(e?.71:1);let i=e?2.04:0;u.position.y=i,l.position.y=.196+i/2,l.scale.y=1+i/.38,t.rotation.y=e?-.01:.19;let a=r==null||r===``?`— — —`:String(r).slice(0,10),o=n?a:`STANDBY`;h!==o&&(h=o,c.color.setHex(n?0xade6c1:4279104),f.fillStyle=n?`#32514a`:`#273236`,f.fillRect(0,0,d.width,d.height),f.textAlign=`center`,f.font=`bold 41px monospace`,f.fillStyle=n?`#d3f3c5`:`#899e91`,f.fillText(o,d.width/2,53,d.width-18),p.needsUpdate=!0)}return{hit:m,update:g}}function Rm(e){let t=new vi;e.add(t);let n=Am(Om),r=Am(4545646),i=Am(5860977),a=Am(0xa5b0aa),o=Am(2505801),s=Am(8886189),c=jm(6802418),l=jm(6524860),u=jm(0xd4da7b),d=jm(0xffbb96),f=jm(5538738),p=new $a({color:0xa2aff4,fog:!1}),m=Mm(t,new gc(33,15),p,0,4.7,-12.8),h=new cl().load(`./assets/observatory-sky.webp`,e=>{e.colorSpace=On,p.map=e,p.needsUpdate=!0},void 0,()=>{p.color.set(2435945)});h.anisotropy=4,m.renderOrder=-1,X(t,r,0,-.33,.4,31,.45,21),X(t,n,0,.36,-4.76,21,1.35,.38),X(t,i,0,1.055,-4.64,23,.17,.56),X(t,n,0,4.72,-4.88,22,.98,.65),X(t,i,0,4.16,-4.6,23,.24,.44),X(t,a,0,4.28,-4.36,22,.08,.08),X(t,f,0,1.02,-4.32,21,.022,.018);for(let e of[-7.4,-3.6,.31,4.2,8.05]){let n=X(t,i,e,2.72,-4.72,.24,3.25,.43);n.rotation.z=Dm(-14),X(t,a,e+.42,4.07,-4.43,.47,.25,.25),X(t,a,e-.42,1.35,-4.44,.44,.25,.25);let r=X(t,f,e+.13,2.7,-4.49,.024,2.91,.024);r.rotation.z=Dm(-14)}let g=new Jl(30,26,8165802,5533570);g.material.transparent=!0,g.material.opacity=.61,g.position.y=-.101,t.add(g);for(let e of[-1,1]){X(t,o,e*4.25,-.085,1,.65,.047,11),X(t,l,e*4.32,-.054,1,.035,.012,10.9),X(t,f,e*4,-.052,1,.024,.012,10.9);for(let n=0;n<16;n+=1)X(t,jm(n%5?6649521:9688319),e*3.8,-.055,n*.53-3.5,.16,.015,.034)}for(let e of[-6.6,6.2]){X(t,n,e,.51,-3.58,1.46,1.09,.78),X(t,i,e,.9,-3.52,1.53,.14,.87),X(t,a,e,.22,-3.51,1.3,.08,.84);for(let n=0;n<7;n+=1)X(t,f,e-.4+n*.13,.47,-3.174,.054,.17,.015);let r=X(t,o,e,1.15,-3.63,1.3,.44,.08);r.rotation.x=-.2,Fm(t,{text:`RANGE / RX`,subtext:`CONSTELLATION BEACON`,x:e+.02,y:1.15,z:-3.57,width:1.18,height:.32})}for(let e of[-1,1]){let r=e*6.9;X(t,n,r,2.22,-.95,.35,4.7,5.5),X(t,i,r-e*.13,.62,-.85,.18,1,4.8),X(t,a,r-e*.26,2.85,-.8,.12,.09,4.85),X(t,jm(8424427),r-e*.24,3.68,-.95,.07,.048,2.95)}let _=new vi;_.position.set(-6.64,0,.07),_.rotation.y=Math.PI/2,t.add(_),X(_,a,0,1.58,.006,2.15,3,.11),X(_,o,0,1.6,.09,1.95,2.82,.12);for(let e of[-1,1])X(_,i,e*.46,1.58,.16,.9,2.67,.055),X(_,f,e*.845,1.12,.197,.026,1.26,.012),X(_,n,e*.35,2.27,.202,.6,.15,.015);X(_,u,.6,1.29,.201,.09,.24,.025),Fm(_,{text:`AIRLOCK`,subtext:`LIAISON / ENTRY`,x:.06,y:2.68,z:.22,width:1.55,height:.3,color:`#d4da7b`});let v=new vi;v.position.set(-5,.55,-.45),v.rotation.y=.29,t.add(v),X(v,n,0,.18,.03,.7,.4,.42),X(v,a,0,.186,.25,.65,.35,.038),X(v,n,0,.064,.279,.58,.091,.017);for(let e of[-1,1]){Pm(v,Am(0xb4bcc5),e*.146,.229,.281,.095,.012),Mm(v,new Jo(.076,14),o,e*.146,.229,.279),Mm(v,new Jo(.019,9),u,e*.146,.229,.285);for(let t=0;t<3;t+=1){let n=X(v,a,e*.146,.229,.287,.023,.151,.008);n.rotation.z=t*Math.PI/3}}X(v,d,.213,.065,.292,.037,.023,.006);let y=new vi;t.add(y),y.position.set(.15,-.05,.05),Mm(y,new Yo(2.37,2.51,.19,8,1),o,0,.018,0).rotation.y=Math.PI/8,Mm(y,new Yo(2.27,2.32,.068,8,1),i,0,.14,0).rotation.y=Math.PI/8,Mm(y,new Yo(1.94,2.03,.027,8,1),Am(1844036),0,.191,0).rotation.y=Math.PI/8,Pm(y,f,0,.211,0,1.87,.013).rotation.x=Math.PI/2,Pm(y,l,0,.208,0,2.15,.016).rotation.x=Math.PI/2,Pm(y,jm(3749743),0,.208,0,2.08,.008).rotation.x=Math.PI/2;for(let e=0;e<24;e+=1){let t=e*Em/24,n=X(y,e%4?f:u,2*Math.cos(t),.212,2*Math.sin(t),.106,.01,.029);n.rotation.y=-t}Im(y,395541,.17,.218,.25,3.7,.85),Im(t,723744,-1.88,-.09,1.78,1.65,.8);let b=Am(5528454),x=new vi;x.position.set(-3.65,1.64,-2.65),t.add(x),Mm(t,new Yo(.43,.59,.96,10),o,-3.65,.38,-2.65),Mm(t,new Yo(.48,.5,.13,10),a,-3.65,.9,-2.65),Mm(t,new Yo(.22,.36,.36,10),i,-3.65,1.085,-2.65);let S=new vi;x.add(S),Mm(S,new mc(.39,2),Am(5533375,{flatShading:!0,emissive:1517652,emissiveIntensity:.42}),0,0,0),Mm(S,new mc(.399,1),new $a({color:8635903,transparent:!0,opacity:.34,wireframe:!0}),0,0,0),Pm(x,f,0,0,0,.59,.012).rotation.set(.58,.48,0),Pm(x,jm(0xa994fb),0,0,0,.72,.01).rotation.set(1.2,-.35,-.44);let C=Mm(x,new mc(.056,0),d,0,0,0),w=new vi;x.add(w);let T=new $a({color:0xd4da7b,wireframe:!0,transparent:!0,opacity:.65});for(let e=0;e<6;e+=1){let t=[];for(let n=0;n<=22;n+=1){let r=Em*n/22,i=.62+.06*Math.sin(r*5+e*.6);t.push([i*Math.cos(r),.085*e-.24+.08*Math.sin(r*3),i*Math.sin(r)])}Nm(w,T,t,.013)}w.visible=!1;let E=new vi;t.add(E),E.position.set(3.91,0,-2.13),E.rotation.y=-.22,X(E,o,0,.92,0,1.2,1.97,.66),X(E,a,0,1.88,.019,1.3,.16,.75),X(E,i,0,.2,.01,1.33,.22,.82);for(let e=0;e<5;e+=1){let t=.46+e*.27;X(E,i,0,t,.368,1.03,.22,.12),X(E,n,-.175,t,.438,.51,.13,.035);for(let n=0;n<5;n+=1)X(E,n===e?d:n%2?f:l,.115+n*.055,t,.448,.026,.039,.025)}Fm(E,{text:`C / 07`,subtext:`TELEMETRY / UP`,x:.05,y:1.73,z:.369,width:1.03,height:.24,color:`#c2aafa`}),Nm(t,b,[[3.9,.15,-1.9],[3.6,.05,-1.5],[2.65,-.035,-1.25],[1.89,-.035,-.89],[1.27,.09,-.65]],.038),Nm(t,Am(4079481),[[3.67,.17,-1.9],[3.3,.05,-1.67],[2.66,-.035,-1.5],[1.93,-.035,-1.12],[1.25,.07,-.78]],.023);let D=X(t,s,-4.9,.23,-.44,.85,.51,.68);D.rotation.y=.15,X(t,o,-4.9,.48,-.42,.84,.09,.69).rotation.y=.15,X(t,d,-4.91,.34,-.08,.3,.029,.02);let O=Im(t,6776556,0,-.098,0,10.6,.23);X(t,c,-5.65,1.17,-4.24,1.58,.028,.022);let k=new xa,A=new Float32Array(180);for(let e=0;e<A.length;e+=3)A[e]=(Math.sin((e+7)*38.177)*.5+.5)*18-9,A[e+1]=(Math.sin((e+3)*7.061)*.5+.5)*4.1+.2,A[e+2]=(Math.sin((e+1)*6.653)*.5+.5)*6.5-4.1;k.setAttribute(`position`,new oa(A,3));let j=new Bo(k,new Fo({color:0xaadfff,size:.027,transparent:!0,opacity:.37,depthWrite:!1,blending:2}));t.add(j);let M=new vi;t.add(M);let N=jm(0xff6e76,.92);N.depthWrite=!1;for(let e of[-6.8,-2.5,2.5,6.8])X(M,o,e,4.105,-4.185,1.01,.116,.125),X(M,N,e,4.107,-4.109,.93,.045,.025),X(M,jm(0xffa998,.73),e,4.104,-4.092,.38,.016,.012);Fm(M,{text:`MAGSTORM`,subtext:`OBSERVATORY / ALERT`,x:2.9,y:3.55,z:-4.6,width:2.2,height:.6,color:`#ffaebd`,background:`#2d1b37df`});let P=new vi;M.add(P);let F=jm(0xff7ca9,.3);F.blending=2,F.depthWrite=!1;for(let e=0;e<7;e+=1){let t=[];for(let n=0;n<=24;n+=1){let r=-16+n*1.34,i=1.9+e*.41+.029*r*r+Math.sin(n/2.3+e*.44)*.23;t.push([r,i,-11-e*.055])}Nm(P,F,t,e%3?.012:.021)}let I=new vi;t.add(I);let ee=jm(0xebbee9,.26);ee.depthWrite=!1;for(let[e,t,n,r,i]of[[-4.65,2.14,-1.65,.19,1.12],[-5.52,1.6,-1.22,-.2,.82],[3.04,2.3,-3.33,-.15,1.24]]){let a=Sm(I,ee);a.position.set(e,t,n),a.rotation.z=r,a.scale.set(i,i*.89,i)}let te=new vi;t.add(te);let ne=jm(0xffbc73,.83);ne.depthWrite=!1;let re=new Ds;for(let e=0;e<24;e+=1){let t=e%2?.4:e%3?.64:.78,n=e/24*Em,r=t*Math.cos(n),i=t*Math.sin(n);e===0?re.moveTo(r,i):re.lineTo(r,i)}re.closePath(),Mm(te,new _c(re),ne,0,0,0),Fm(te,{text:`!`,subtext:``,x:.28,y:-.18,z:.036,width:2.75,height:.8,color:`#6c332b`});let L=new vi;L.position.set(-3.78,-.09,-.2),t.add(L);let ie=Am(0xae754e),R=Am(0xeecf92,{roughness:.43});Mm(L,new Yo(.83,.85,.14,32),ie,0,.95,0),Mm(L,new Yo(.13,.19,.91,16),o,0,.45,0);for(let e of[-.3,.26])Mm(L,new Yo(.11,.087,.21,18),R,e,1.1,.23),Mm(L,new Jo(.091,18),ie,e,1.205,.23).rotation.x=-Math.PI/2,Pm(L,R,e+.108,1.11,.23,.056,.018);Mm(L,new Yo(.143,.11,.24,12),Am(0x9c7687),0,1.13,-.31);for(let e=0;e<6;e+=1){let t=e*Math.PI/3,n=Mm(L,new yc(1,9,7),Am(e%2?8695144:5797971),.079*Math.sin(t),1.4+.046*Math.sin(e),-.31+.078*Math.cos(t));n.scale.set(.056,.178,.038),n.rotation.set(.32*Math.cos(t),t,.4*Math.sin(t))}return{orbit:S,satellite:C,stars:j,mat:O,charts:w,chartMaterial:T,skyMaterial:p,grid:g,alarm:M,alarmPaint:N,arc:P,ghosts:I,ghostPaint:ee,impact:te,burstPaint:ne,cafe:L}}function zm({canvas:e,getFrame:t,onAction:n,onTurn:r,onProjected:i,onReady:a,onError:o}){let s=new cp({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`});s.setClearColor(Om,1),s.outputColorSpace=On,s.toneMapping=4,s.toneMappingExposure=1.14;let c=new Di;c.fog=new Ei(4413559,.031);let l=new Sl(36,1,.12,55),u=new q,d=new q(0,1.3,0),f=new q,p=new q,m=new ul(0xe3eaff,4538734,2);c.add(m);let h=new Dl(0xffe1e9,2.4);h.position.set(-4.4,6,5.1);let g=new Dl(9485311,2.1);g.position.set(4,3.5,-4.3);let _=new wl(0xd4da7b,11,10,2);_.position.set(-1,2.75,2.1),c.add(h,g,_);let v=Rm(c),y=Lm(c),b=em();b.group.position.set(.2,.19,-.15),c.add(b.group);let x=Fp({reducedMotion:matchMedia(`(prefers-reduced-motion: reduce)`).matches});x.group.position.set(-5,-.09,1.42),c.add(x.group);let S=new vi;c.add(S);let C=wm(S),w=new J,T=new J,E=new K,D=new K,O=new Gl,k={...b.targets,...C.targets,"side-radio":y.hit},A=[...Object.values(b.targets),y.hit],j=Object.values(C.targets),M=new Set(Object.keys(k)),N=null,P=0,F=!0,I=0,ee=!0,te=-1/0,ne=!1,re=0,L=0,ie={width:1,height:1,mobile:!1},R=()=>{let t=e.clientWidth||1,n=e.clientHeight||1,r=matchMedia(`(max-width: 690px)`).matches;ie={width:t,height:n,mobile:r},s.setPixelRatio(Math.min(devicePixelRatio||1,r?1.35:1.6)),s.setSize(t,n,!1),l.aspect=t/n,l.updateProjectionMatrix()},z=new ResizeObserver(R);z.observe(e),R();function B(n){let r=e.getBoundingClientRect();E.set((n.clientX-r.left)/r.width*2-1,1-(n.clientY-r.top)/r.height*2),O.setFromCamera(E,l);let i=S.visible?j.filter(e=>e.parent.visible):[],a=O.intersectObjects(A.concat(i),!0).find(e=>M.has(e.object.userData.action));if(a||!ie.mobile)return a?.object.userData.action??null;let o=t().machine.phase===`tune`?[`tune`,`capture`,`side-radio`]:[`side-radio`],s=null,c=20;for(let e of o){let t=le(e);if(!t)continue;let i=Math.hypot(n.clientX-r.left-t.x,n.clientY-r.top-t.y);i<c&&(s=e,c=i)}return s}function ae(t){if(t.button!==0)return;let n=B(t);n&&(N={x:t.clientX,y:t.clientY,action:n,moved:!1},e.setPointerCapture(t.pointerId))}function oe(t){let n=e.getBoundingClientRect();if(D.set((t.clientX-n.left)/n.width-.5,(t.clientY-n.top)/n.height-.5),e.style.cursor=B(t)?`pointer`:`default`,N?.action!==`tune`)return;let i=t.clientX-N.x-(t.clientY-N.y)*.45;!N.moved&&Math.abs(i)<4||(N.moved=!0,r(i/280),N.x=t.clientX,N.y=t.clientY)}function se(e){let t=N;N=null,t&&!t.moved&&B(e)===t.action&&n(t.action)}function ce(e){B(e)===`tune`&&t().machine.phase===`tune`&&(e.preventDefault(),r(e.deltaY>0?-.019:.019))}e.addEventListener(`pointerdown`,ae),e.addEventListener(`pointermove`,oe),e.addEventListener(`pointerup`,se),e.addEventListener(`pointercancel`,()=>{N=null}),e.addEventListener(`pointerleave`,()=>D.set(0,0)),e.addEventListener(`wheel`,ce,{passive:!1});function le(e){let t=k[e];return!t||!t.parent.visible||e in C.targets&&!S.visible||(t.getWorldPosition(u),u.project(l),Math.abs(u.x)>1||Math.abs(u.y)>1||u.z>=1)?null:{x:(u.x+1)*.5*ie.width,y:(1-u.y)*.5*ie.height}}function ue(e){re=requestAnimationFrame(ue);let n=t(),r=!n.reduced&&!document.hidden;if(e-L<(r?ie.mobile?30:14:66))return;L=e;let o=e/1e3,u=Math.min(.08,o-P||.016);P=o;let E=n.tutorial>=0,O=n.station!=null,k=Object.hasOwn(km,n.station)?n.station:`normal`,A=km[k],j=Number.isFinite(n.san)?n.san:100,M=yr.clamp((46-j)/46,0,1),N=ie.mobile,R=n.camera===`detail`,z=!O&&(n.tutorial===0||n.tutorial===3);z&&ee&&!I&&(I=e);let B=n.reduced?1:yr.smoothstep(Math.max(0,e-I)/1350,0,1),ae=z?N?-1.08:-1.8:N?-1.93:-2.43,oe=n.tutorial===0?yr.lerp(-5.1,ae,B):E?ae:-5.8;if(n.ending)f.set(N?1.45:3.5,2.5,N?8.6:8.55),p.set(.08,N?1.39:1.2,-.35);else if(n.actor){let e=n.actor===`mentor`||n.actor===`rookie`;f.set(N?e?.95:1.42:e?2.85:2.11,N?2.8:3.07,N?8.9:8.3),p.set(N?e?-.47:.74:e?-.48:.89,N?1.43:1.56,-.15)}else z?(f.set(N?1.3:4.86,N?2.45:3.13,N?8.75:7.55),p.set(N?-.34:-.17,N?1:1.42,-.24)):(f.set(N?R?.35:1.39:R?.75:4.3,N?R?1.89:2.85:R?2.12:3.28,N?R?6.9:7.91:R?6.05:7.33),p.set(N?.23:R?.2:.33,N?ie.height<645&&E?1.65:1.04:R?1.36:1.26,-.12));if(r){f.x+=D.x*.31,f.y-=D.y*.16;let e=M*.073;p.x+=e*Math.sin(o*1.51),f.y+=e*.55*Math.sin(o*.86)}let se=F||n.reduced?1:1-Math.exp(-u*4.2);F&&(x.group.position.x=oe);let ce=z||n.actor?5:E&&!R?4.48:3.62,de=f.distanceTo(p),fe=N?yr.clamp(360/Math.PI*Math.atan(ce/(2*de*l.aspect)),35,71):36;l.fov+=(fe-l.fov)*se,l.updateProjectionMatrix(),l.position.lerp(f,se),d.lerp(p,se),l.lookAt(d),l.updateMatrixWorld(),x.group.position.x+=(oe-x.group.position.x)*(F||n.reduced?1:1-Math.exp(-u*7.1)),x.group.position.z=z?1.34:E?.57:.54;let pe=Math.hypot(x.group.position.x-.15,x.group.position.z-.05)<2.12?.171:-.103;x.group.position.y+=(pe-x.group.position.y)*(F||n.reduced?1:1-Math.exp(-u*11)),x.group.rotation.y+=((z?.47:E?.62:-1.35)-x.group.rotation.y)*se,x.group.visible=!O&&(E||x.group.position.x>-4.9),x.group.visible&&x.update(u,r?o:0,n.tutorial===0&&B<.91?`enter`:E?z?`talk`:`listen`:`exit`),ee=E,S.visible=O,O&&C.update({actor:n.actor,pose:n.pose,time:r?o:0,step:F||n.reduced?1:1-Math.exp(-u*7.4),mobile:N,close:R,station:k,san:j,ending:n.ending,stage:n.machine.stage}),y.update(N,!!n.radioOn,n.radioFrequency);let me=n.golden||n.machine.golden,he={bad:0xe9958f,true:0xffd885,hidden:0xffb781,normal:0x98befe}[n.ending]??(me?0xffcc68:k===`storm`?0xfa707e:Tm[n.machine.stage]);w.setHex(he||Tm[0]),_.color.lerp(w,se);let ge=n.ending===`hidden`;m.intensity=yr.lerp(m.intensity,ge?2.24:A.light,se),h.intensity=yr.lerp(h.intensity,ge?3.07:A.key,se),h.color.lerp(T.setHex(ge?0xffd2a1:k===`storm`?0xffb5b8:0xffe1e9),se),g.intensity=yr.lerp(g.intensity,n.ending===`bad`?.99:ge?.75:A.blue,se),_.intensity=yr.lerp(_.intensity,me?18:ge?16:A.fill,se),v.skyMaterial.color.lerp(T.setHex(ge?0xffd2a8:A.sky),se),c.fog.color.lerp(T.setHex(ge?7366268:A.fog),se),v.grid.material.opacity=yr.lerp(v.grid.material.opacity,A.grid,se),v.stars.material.opacity=yr.lerp(v.stars.material.opacity,A.dust,se),v.stars.material.size=k===`dark`?.05:.027,v.alarm.visible=k===`storm`&&!n.ending,v.ghosts.visible=v.alarm.visible&&M>.23,v.ghostPaint.opacity=.19+M*.36,v.cafe.visible=ge,v.charts.visible=n.machine.phase===`story`&&[2,5,8].includes(n.machine.stage),v.charts.visible&&(v.chartMaterial.color.copy(w),v.charts.rotation.set(.35,r?o*.36:.2,n.machine.stage*.15)),n.impact&&!ne&&(te=e),ne=!!n.impact;let _e=(e-te)/650;v.impact.visible=_e<1&&n.ending!==`bad`,v.impact.visible&&(v.impact.position.set(N?.64:1.01,2.19,1.64),v.impact.quaternion.copy(l.quaternion),v.impact.scale.setScalar(r?.74+Math.min(_e*2.4,.39):.96),v.burstPaint.opacity=r?.83*(1-_e*.57):.85),r?(v.orbit.rotation.y=o*.17,v.orbit.rotation.z=o*.037,v.satellite.position.set(.59*Math.cos(o*.42),.3*Math.sin(o*.42),.39*Math.sin(o*.42)),v.stars.rotation.y=.035*Math.sin(o*.12),v.mat.material.opacity=.2+.035*Math.sin(o*1.45),v.arc.rotation.z=.035*Math.sin(o*.42),v.alarmPaint.opacity=.83+.1*Math.sin(o*1.17)):(v.arc.rotation.z=0,v.alarmPaint.opacity=.93),b.update(n.machine,r?o:0,u,{station:k,san:j,golden:me}),s.render(c,l),i?.(le),F&&a?.(),F=!1}return e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),cancelAnimationFrame(re),o?.()}),e.addEventListener(`webglcontextrestored`,()=>{o?.(!0),re=requestAnimationFrame(ue)}),re=requestAnimationFrame(ue),{renderer:s,camera:l,scene:c,targets:k,project:le,dispose:()=>{z.disconnect(),cancelAnimationFrame(re),s.dispose()}}}var Bm={observation:{scale:[1,1.28,1.53],step:.125,tone:`sine`,noise:.22},fault:{scale:[1,.82,.64],step:.11,tone:`triangle`,noise:.42},mystery:{scale:[1,1.5,1.12,1.85],step:.145,tone:`sine`,noise:.18},milestone:{scale:[1,1.25,1.5,2],step:.16,tone:`sine`,noise:.15}};function Vm(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0,t/4294967296)}var Hm,Um,Wm;async function Gm(){let e=window.AudioContext||window.webkitAudioContext;if(!e)return!1;try{return Hm??=new e,Um||(Um=Hm.createGain(),Um.gain.value=.48,Um.connect(Hm.destination)),Hm.state!==`running`&&await Hm.resume(),Hm.state===`running`}catch{return!1}}function Km(){if(!Wm)return;let e=Hm.currentTime;Wm.gain.gain.cancelScheduledValues(e),Wm.gain.gain.setTargetAtTime(1e-4,e,.006);for(let[t,n]of Wm.sources)n>e&&t.stop(Math.min(e+.035,n));Wm=null}function qm(e){return Array.from(String(e??``)).reduce((e,t)=>Math.imul(e,31)+t.codePointAt(0)>>>0,17)}function Jm(e,t){if(Hm?.state!==`running`||!Um)return!1;Km();let n=Bm[e]??Bm.observation,r=qm(t),i=Vm(r*7333),a=Hm.currentTime,o=n.step*n.scale.length+.22,s=(e===`fault`?290:425)+r%169,c=Hm.createGain(),l=[];c.gain.setValueAtTime(1e-4,a),c.gain.exponentialRampToValueAtTime(.24,a+.035),c.gain.setValueAtTime(.24,a+o*.62),c.gain.exponentialRampToValueAtTime(1e-4,a+o),c.connect(Um),Wm={gain:c,sources:l};for(let[t,r]of n.scale.entries()){let o=a+.025+n.step*t,u=n.step*1.28,d=Hm.createOscillator(),f=Hm.createGain(),p=s*r*(1+(i()-.5)*.023);d.type=n.tone,d.frequency.setValueAtTime(p,o),d.frequency.exponentialRampToValueAtTime(p*(e===`fault`?.85:1.015),o+u),f.gain.setValueAtTime(1e-4,o),f.gain.exponentialRampToValueAtTime(.49-t*.025,o+.02),f.gain.exponentialRampToValueAtTime(1e-4,o+u),d.connect(f).connect(c),d.onended=()=>{d.disconnect(),f.disconnect()},d.start(o),d.stop(o+u),l.push([d,o+u])}let u=Hm.createBufferSource(),d=Hm.createBiquadFilter(),f=Hm.createGain(),p=Hm.createBuffer(1,Math.ceil(Hm.sampleRate*o),Hm.sampleRate),m=p.getChannelData(0);for(let e=0;e<m.length;e+=1){let t=.3+.7*Math.sin(e/Hm.sampleRate*16)**2;m[e]=(2*i()-1)*t}return u.buffer=p,d.type=`bandpass`,d.frequency.setValueAtTime(2150+r%800,a),d.frequency.linearRampToValueAtTime(900+r%300,a+o),d.Q.value=.8,f.gain.value=n.noise,u.connect(d).connect(f).connect(c),u.onended=()=>{u.disconnect(),d.disconnect(),f.disconnect(),c.disconnect(),Wm?.gain===c&&(Wm=null)},u.start(a),l.push([u,a+o]),!0}var Ym={static:{duration:.57,low:85,high:128,color:1380,hiss:.31},door:{duration:.3,low:122,high:55,color:260,hiss:.31},clink:{duration:.28,low:1480,high:710,color:2300,hiss:.073},impact:{duration:.23,low:98,high:47,color:350,hiss:.28},overheat:{duration:.48,low:698,high:396,color:980,hiss:.18},chime:{duration:.28,low:702,high:895,color:2900,hiss:.04},whisper:{duration:.88,low:54,high:47,color:1120,hiss:.22}};function Xm(e){if(Hm?.state!==`running`||!Um||!Ym[e])return!1;let t=Ym[e],n=Hm.currentTime,r=n+t.duration,i=Hm.createGain();i.gain.setValueAtTime(1e-4,n),i.gain.exponentialRampToValueAtTime(.18,n+(e===`whisper`?.18:.018)),i.gain.exponentialRampToValueAtTime(1e-4,r),i.connect(Um);let a=Hm.createOscillator();a.type=e===`static`||e===`overheat`?`triangle`:`sine`,a.frequency.setValueAtTime(t.low,n),a.frequency.exponentialRampToValueAtTime(t.high,r),a.connect(i),a.start(n),a.stop(r);let o=Hm.createBufferSource(),s=Hm.createBuffer(1,Math.ceil(Hm.sampleRate*t.duration),Hm.sampleRate),c=s.getChannelData(0),l=Vm(qm(e));for(let n=0;n<c.length;n+=1){let r=.4+.6*Math.sin(n/Hm.sampleRate*(e===`whisper`?15:63))**2;c[n]=(l()*2-1)*t.hiss*r}o.buffer=s;let u=Hm.createBiquadFilter();return u.type=`bandpass`,u.frequency.value=t.color,u.Q.value=.65,o.connect(u).connect(i),o.start(n),o.onended=()=>{a.disconnect(),o.disconnect(),u.disconnect(),i.disconnect()},!0}var Zm=[{id:`E01`,chapter:`earth`,type:`observation`,title:`云带从海上来`,source:`低轨气象卫星`,text:`天线刚能跟稳目标，就接到一条倾斜的灰色海岸。再扫半分钟，云带才从滚动的噪点里显出来。我把热掉色的第一张图夹在值班本里，边缘还露着一整片没扫到的海。`},{id:`E02`,chapter:`earth`,type:`fault`,title:`一圈旧油`,source:`天线北侧方位轴`,text:`方位轴每转一圈就会在正北顿一下。掀开防尘盖，凝住的旧油里嵌着一根松针。我清掉松针，给轴承换了冬用油。再把天线转回北边，谱线上跟着轴承打出来的细齿消失了。`},{id:`E03`,chapter:`earth`,type:`observation`,title:`一列看不见的火车`,source:`东南山口上空`,text:`流星从山口上方掠过时，短暂留下的电离尾迹把越过地平线的电台送进了耳机。播音员刚说完「下一站」，余音就断了。我记下那不到一秒的反射，比今晚肉眼看到的流星多一个。`},{id:`E04`,chapter:`earth`,type:`mystery`,title:`留一拍`,source:`北天校准轨`,text:`旧校准带上有一组不对称的短音，最后平白少了一拍。筹建接收站的闻岚在盒盖上划了一道铅笔线，旁边写着「留一拍，听完再说」。我把这段空白也收进了校准模板。`},{id:`E05`,chapter:`earth`,type:`observation`,title:`北边的帘子`,source:`北方电离层`,text:`入夜后北边的信标突然长出模糊的肩峰，几条原本整齐的回波挤在一起。山下气象点同步报来磁扰。我走出去，看见云底边缘浮了一道很淡的绿。回屋时，谱上的肩峰还在缓慢散开。`},{id:`E06`,chapter:`earth`,type:`fault`,title:`热水壶的频率`,source:`朝南仪器间`,text:`解调器在夜班交接时规律地起毛刺。拔掉南窗下的热水壶，整片梳状干扰一下就空了。插座烧黑了一角，得换。我把保温瓶搬上来，贴了张纸叫接班的人记得带自己的杯子。`},{id:`E07`,chapter:`earth`,type:`observation`,title:`借月面说话`,source:`月球西缘`,text:`海那边的一位业余无线电爱好者按约定发来呼号，天线刚好对准月亮。回波落在两秒多以后，薄得像纸。我把收到的那几个字母寄给对方。她回信说，那端的天也已经黑了。`},{id:`E08`,chapter:`earth`,type:`observation`,title:`下班后的信标`,source:`头顶低轨`,text:`一颗立方星过站时发来电池温度和电量，载频随着它掠过头顶慢慢滑低。遥测包的最后一个字段还在递增。值班表上，它的学生团队已经毕业两年。有人仍在大学机房接收它。`},{id:`E09`,chapter:`earth`,type:`mystery`,title:`地平线以下`,source:`北偏东地平线`,text:`和校准带一样长的空拍在夜间录音里出现了一次。那时校准开关接在假负载上，按理不会进天线。我给原始录音和开关位置各拍了一张照。云图说那一晚山口起雾，远台传播条件罕见。`},{id:`E10`,chapter:`earth`,type:`fault`,title:`倒走一秒`,source:`天顶授时天线`,text:`值班屏上的秒数跳到下一格后又退了一次。北屋授时线的接头里进了水，间歇把坏数据送进主钟。我换了线，留下受影响片段的本地时基，以便将来还能对齐那些录音。`},{id:`E11`,chapter:`earth`,type:`observation`,title:`两片关掉的广告牌`,source:`西南城郊上空`,text:`城里两块广告牌午夜同时断电，西南方向的底噪立刻降了一截。我在接收表上划出这晚难得的干净时段。下一轮值班开始前，楼下杂货店的店主把同一区域的照明时刻表送了过来。`},{id:`E12`,chapter:`earth`,type:`milestone`,title:`近地底片`,source:`四方地平线`,text:`我把城镇电器、低轨信标和天气留下的谱线一一标回原处。午夜后的干净时段终于能拼成一张完整的近地底图。那一拍暂时用铅笔圈着。天快亮时，天线从山谷上转了出去。`},{id:`E13`,chapter:`solar`,type:`observation`,title:`太阳咳了一声`,source:`太阳东北侧活动区`,text:`白天校验增益时，宽带谱图上爬过一道几秒钟的斜线。日面观测站稍后报来同一区域的耀斑。午饭前我把谱图晾在桌面上，那一小块亮痕正好越过母亲从城里寄来的菜谱。`},{id:`E14`,chapter:`solar`,type:`observation`,title:`远岸的灯`,source:`海王星轨道以外`,text:`我们和沿海两座站提前约好，把三个天线的录音在同一时钟上叠起来。外太阳系探测器的载波才露出一点尖。记录表预留了很多数据栏，整晚足够确定的只有一件事，那盏灯还开着。`},{id:`E15`,chapter:`solar`,type:`fault`,title:`冷端化霜`,source:`朝日的馈源罩`,text:`天线迎着晨光时增益一直往下滑，直到暖起来才突然跳回去。我拆下馈源罩，擦掉在进风口积了一夜的碎霜，再把冻硬的密封圈换成软胶。复测曲线在日出时只轻轻动了一下。`},{id:`E16`,chapter:`solar`,type:`mystery`,title:`日落以后`,source:`黄道以北夜间扫掠`,text:`太阳落到山脊以下，我把接收机转入夜间扫掠。谱底浮起一簇短脉冲，末尾的停顿和近地录音的空拍一样长。两套时间戳来自不同的钟，我把开机时的校准数据也一并保存。`},{id:`E17`,chapter:`solar`,type:`observation`,title:`月海起伏`,source:`月面风暴洋`,text:`我用月面扫描核对接收温度。射电图上，受晒月壤的亮区比刚收到的可见光照片平缓许多。风暴洋边缘被涂成一片低灰。值班本里，两张照片各占一页，手指翻过才对得上同一块石头。`},{id:`E18`,chapter:`solar`,type:`fault`,title:`风把壳吹响`,source:`东侧天线护板`,text:`设备一转向黄道就有低频嘎响，示波器也跟着抖。风正好从铆钉孔灌进去，把松动的护板顶得拍打机架。我和来送补给的人各扶一边，用十颗带胶垫的螺钉把板贴回去。`},{id:`E19`,chapter:`solar`,type:`observation`,title:`木星出门`,source:`木星与木卫一`,text:`低频阵列里响了一团急促爆音，随后散成断断续续的长尾。值班软件把它和木卫一的位置画在一张纸上。闻岚留的手写历表也翻到这一页，旁边画了一只尾巴炸开的猫。`},{id:`E20`,chapter:`solar`,type:`mystery`,title:`两份暗记`,source:`黄道上方的交叉观测区`,text:`沿海观测员寄来一份没有经过本站解调器的录音，同一段间隔在波形里再次出现。她还附了那晚听到的很多相似噪声，日期一长串。我给原始磁带封签，另外留了一份供她核对。`},{id:`E21`,chapter:`solar`,type:`observation`,title:`信使出影`,source:`火星上空通信轨道`,text:`山下转来的公开遥测里，火星轨道器刚从行星阴影出来，太阳翼电流就缓缓爬升。在场没人能用肉眼分辨它。站里三块闲置的太阳能板靠在门外，傍晚也留下了相反的一条斜坡。`},{id:`E22`,chapter:`solar`,type:`fault`,title:`漂了半格`,source:`西壁参考振荡器`,text:`深夜标频越来越偏，台架右边的频率计显示得很慢。参考振荡器的恒温块有一脚翘了起来。我夹紧固定片，再等箱内温度稳定。上一轮火星载波的数据仍能用新标尺重新计算。`},{id:`E23`,chapter:`solar`,type:`observation`,title:`光压账单`,source:`地月转移航线`,text:`一枚搭着反射薄膜的试验探测器按计划抛了配重。传回的载频偏移小得几乎能写进一格坐标轴。实验负责人把曲线放在公开档案里，备注是一张草稿，估算用掉了他们多少铝箔。`},{id:`E24`,chapter:`solar`,type:`milestone`,title:`日海边界`,source:`黄道北侧`,text:`最后一盘太阳系录音编完号，探测器、行星和太阳各有一页索引。和空拍有关的两份录音另夹在封底，有一张便笺写着两座台站的当地时间。天线归零后，我首次把长时段排给银河。`},{id:`E25`,chapter:`galaxy`,type:`observation`,title:`氢的地图`,source:`天鹅座银河盘面`,text:`天线缓缓扫过银河盘，氢线一度分出两个峰。把频移换算成沿视线的速度，同一页纸上就出现了两团方向相同、运动不同的气体。我没有试着给它们填颜色，只用铅笔描了两道轮廓。`},{id:`E26`,chapter:`galaxy`,type:`fault`,title:`睡着的磁盘`,source:`北面记录机柜`,text:`自动叠谱在最长的一班里丢了三块数据。更换前一周才设好的记录盘原来开启了省电休眠，每次唤醒都迟到一点。我关掉休眠，把缓存改写到测试过的盘上。散落在内存里的余段及时救回来了。`},{id:`E27`,chapter:`galaxy`,type:`observation`,title:`长跑者`,source:`狐狸座脉冲星方向`,text:`这颗脉冲星太弱，直接听只有沙声。我把几百圈旋转的录音按周期叠放，耳机里终于有了整齐的拍点。起早来送饭的人在门口听完一轮，问完它还要连敲多久，把汤放在了远离仪器的桌角。`},{id:`E28`,chapter:`galaxy`,type:`observation`,title:`千层纱`,source:`天鹰座暗云`,text:`密云挡住的那段天空在照片上快要全黑。射电观测里，几道分子谱线仍穿出来，彼此在频轴上隔得很开。我把两套数据钉在同一面墙上。新来的值班员以为我们贴反了，站着看了很久。`},{id:`E29`,chapter:`galaxy`,type:`mystery`,title:`第三把尺`,source:`天鹅座与仙王座之间`,text:`另一簇短音落在氢线边上。按星空方向而非地面钟表修正频移后，三晚的记录重叠得更齐。我给峰的位置多留了几位数字，抄到发给合作站的表格里。上一版表格只够拿来观天。`},{id:`E30`,chapter:`galaxy`,type:`fault`,title:`潮气进了抽屉`,source:`东北接线槽`,text:`连续两晚出现反相的半条谱，问题追到东北接线槽。两只接头的标记被潮气洇成同一种蓝色，换线时对错了位置。我用刻线重新标出两路，把写着临时编号的纸卷从端子缝里取了出来。`},{id:`E31`,chapter:`galaxy`,type:`observation`,title:`旧爆炸的边沿`,source:`仙后座超新星遗迹`,text:`今晚用仙后座的明亮遗迹检验增益，两套接收机给出的亮度相近。天线扫到最边缘时，剖面下降得很慢。我把那页观测纸抽出来时，顺手记下脚边墙漆的裂纹，漆是前年夏天刷的。`},{id:`E32`,chapter:`galaxy`,type:`observation`,title:`双灯塔`,source:`麒麟座脉冲星候选区`,text:`一小时的采样里，两组彼此无关的脉冲偶尔撞到同一拍。算开周期后，两个方位相近的候选源才各自露出来。我把被软件认为是坏数据的重合点都找回来，又做了一份保留它们的图。`},{id:`E33`,chapter:`galaxy`,type:`mystery`,title:`缺的总是末尾`,source:`仙王座边缘`,text:`我在合作站发来的散列波形里找到三簇候选信号。起拍可以晚一点，前面的脉冲也有长短之分。末尾空白却相差不到采样误差。我把每条记录后多保留了一段底噪，让这个空拍能完整重播。`},{id:`E34`,chapter:`galaxy`,type:`fault`,title:`不肯归零的馈源`,source:`南天极化转台`,text:`翻转馈源后，极化读数每次都差一个固定角度。拆开刻度盘才发现零位挡片前面粘着一团干蜡。清掉蜡之后，我照旧拍下每一张错位的刻度照片，重算先前几个需要精确方向的观测。`},{id:`E35`,chapter:`galaxy`,type:`observation`,title:`越过银河的光`,source:`室女座射电星系方向`,text:`天线离开银道面，指向一座更远的射电星系。今晚的接收只能看出缓慢抬升的曲线，仍然足够把它当作参考源。我把纸从记录仪里裁下来，印迹从左端到右端用了半扇夜窗。`},{id:`E36`,chapter:`galaxy`,type:`milestone`,title:`另一根针`,source:`天鹅座北缘`,text:`反复扣掉氢线的宽底之后，一根细得多的峰还留在夜空同一小块地方。我给它取了临时编号，向另外两座站报送了原始底片。回到天线下面时，仰头正好能看见那块天里的两颗星。`},{id:`E37`,chapter:`anomaly`,type:`observation`,title:`空窗实验`,source:`候选源以西视场`,text:`整晚用相同频率对照三块无人认领的天区。天线一转回候选源，几次积累之后那根细线就回来，西边三个对照窗都没有。这张表没写信号从哪来，先给它圈住了一个有边界的位置。`},{id:`E38`,chapter:`anomaly`,type:`fault`,title:`采样窗的缝`,source:`北天采样链`,text:`解码器把每次换页前最后几个采样点处理成静音。我换了连续缓存再跑旧数据，人造缺口消失，候选短音后那一拍仍在。测试表背面留着两种输出，供深夜还没睡醒的人对照。`},{id:`E39`,chapter:`anomaly`,type:`observation`,title:`两枚标签`,source:`候选源同一轴线`,text:`把两路相互垂直的极化接收同时画出来，短音在一条记录上亮，另一条只剩一点泄漏。转动馈源后，强弱跟着角度连续变化。我把两个插头分别缠上黄白色带，免得后半夜接反。`},{id:`E40`,chapter:`anomaly`,type:`mystery`,title:`半拍来客`,source:`北天短音候选区`,text:`一个偏弱的载波从空拍的中间进来，留了半拍再走。它的细微走频和前面的主载波相同，起落却刚好错开。复查数据时，我第一次在笔记里用了「接续」两个字，写完暂时没划掉。`},{id:`E41`,chapter:`anomaly`,type:`observation`,title:`坡下的控制站`,source:`山脊东侧对照方向`,text:`我和坡下观测员同时运行计时器，把他们的天线转到背向候选源的位置。地面无线电干扰按时落进两台机器，短音只留在朝向目标的那一边。第二晚我们把两套接收机对调，结果一样。`},{id:`E42`,chapter:`anomaly`,type:`observation`,title:`没有填完的圆`,source:`天鹅座北缘偏东`,text:`值班表上的候选源似乎随电离层移动。用邻近射电源重新定标以后，位置误差缩成一个小圆。我把几颗已知恒星用针点进图里。圆内还有空处，够下个月另一班人继续往里画。`},{id:`E43`,chapter:`anomaly`,type:`fault`,title:`拍到头的继电器`,source:`南北接收链切换器`,text:`切换继电器偶尔连响三声，碰上真脉冲就会盖住前半截。我把那只零件送去镇上修理铺，用一只机械备用开关做当晚的接收。原时刻照常记，等新零件回来再把空段补测。`},{id:`E44`,chapter:`anomaly`,type:`observation`,title:`干净的中午`,source:`白昼北天候选区`,text:`候选源最初只在夜班出现，因为我们只有夜里排得出观测时间。镇北工地停工那天，我从午后开始积累数据。信号在阳光里一样细。新一轮班表把白天的两个空栏也用上了。`},{id:`E45`,chapter:`anomaly`,type:`mystery`,title:`第一次偏离`,source:`天鹅座北缘窄带`,text:`那串几乎相同的短音在这次录音里少了一枚前导音，空拍依然完整。昨天备忘栏还写着「可能是旧模板串进来」。我重放测试用的模板，它依次响完了每一枚，从没漏过这一个。`},{id:`E46`,chapter:`anomaly`,type:`fault`,title:`失焦的夜`,source:`天线主反射面`,text:`整片天上的定标源都比往常低。昨天阵风推偏了主反射面后三根撑杆中的一根，白天没人注意到。趁着太阳还照在地上，我们把一个装在滑轮里的小铅坠放下来，重新找准了焦距。`},{id:`E47`,chapter:`anomaly`,type:`observation`,title:`同一束从东升起`,source:`北天候选源升起点`,text:`信号今晚比昨天更早越过东边山脊，提早量和恒星每天升起的差值相符。我把连续五日的分钟数连起来，线条平稳下斜。过去值班只能从旧日历上查它，下一班人已经会提前开机。`},{id:`E48`,chapter:`anomaly`,type:`milestone`,title:`独立底片`,source:`天鹅座北缘联合目标`,text:`内陆站寄来的原始底片上也有那串短音。我们直到核对完时间，才把本站记录给他们看。两份表里的陌生细峰可以盖在一起，留出的空拍同样长。我把两张底片夹在一块玻璃下。`},{id:`E49`,chapter:`echo`,type:`observation`,title:`东岸先听见`,source:`候选源三站测线`,text:`我们把山谷、内陆和东岸三站的钟校完，逐个对齐同一枚脉冲。东岸比本站早到一点，刚好符合当晚三座天线排开的方向。上午三个人在联络会上确认了数值，然后各自去补觉。`},{id:`E50`,chapter:`echo`,type:`fault`,title:`漂移的收音带`,source:`东向中继机房`,text:`联测第一册磁带有轻微拉伸。旧传动轮上的胶皮发亮，放四分钟就慢了一格。我用独立记录下的校准音修正原件，另给录音机换了轮。此前迟到的单个峰值也能重新参加测线了。`},{id:`E51`,chapter:`echo`,type:`observation`,title:`雨站停录`,source:`东岸台站观测线`,text:`沿海站夜里发来照片，水漫到了离机柜还有一个台阶的位置。他们高高挂起仪器，改用备用天线记了短音第一次出现的时刻。晴天后的核对表里，那一行只填了一个数字，正好能用。`},{id:`E52`,chapter:`echo`,type:`mystery`,title:`停顿里的谱线`,source:`北天候选源伴随频带`,text:`我们在低频旁带里勉强拼出第二副波形。主频停止的间隔，旁带会有规则地响一串；下一轮则由旁带腾出位置。互相接住的节奏只在保留空白的原始数据里看得清楚。`},{id:`E53`,chapter:`echo`,type:`observation`,title:`不在山里`,source:`北天三站共同视场`,text:`联测结果把强反射的近山目标排出了候选。几座台站独立收到的信号方向太接近，源至少远在这些山谷之外。气象值班员把雾的影响另画了一张薄纸，装订时紧挨着我们的主图。`},{id:`E54`,chapter:`echo`,type:`observation`,title:`多走一夜`,source:`北天检验视场`,text:`我们把预报留在封好的纸袋里，等值班员各自报完观测再撕开。四次短音都落在预测的时段内，有一次才刚碰上窗口边缘。新排出来的值班表把那个边缘又往前放宽了几分钟。`},{id:`E55`,chapter:`echo`,type:`fault`,title:`快了一圈`,source:`西侧天线编码器`,text:`垂直轴在过北时偶尔多算一圈，程序于是把微小校正压到转速上限。旋转编码器上的污迹被当作第二道刻线。我洗净刻盘，给程序补上相邻采样之间的速度上限，那点急促的回摆终于停了。`},{id:`E56`,chapter:`echo`,type:`observation`,title:`频带迁徙`,source:`北天第二组窄带`,text:`候选组各频带的漂移比例一致，低频动得少，高频动得略多。扣掉接收端地球运动，漂移仍没有归零。表上的线条托着另一个未知量。我把记录排到下个季节，交接表上公用笔刚好没墨。`},{id:`E57`,chapter:`echo`,type:`mystery`,title:`给谁留的`,source:`北天双载波候选区`,text:`把两路载波分别画在相邻纸带上，可以看见其中一条改了起拍，另一条随后把空白挪到同一个位置。我们花了三晚重复核对。深夜讨论时，有人轻声问，那道一直保留的空拍会不会也能留给我们。`},{id:`E58`,chapter:`echo`,type:`fault`,title:`定时器被白昼盖住`,source:`架向天顶的校时支路`,text:`下一轮联测偏差大到没法直接拼图。一台定时器在白昼降增益时沿用了上夜的采样参数。我和那端值班员手工恢复正确的计数标尺，对时前后各留一段参照。幸好信号本身完整地落在盘上。`},{id:`E59`,chapter:`echo`,type:`observation`,title:`盲听验收`,source:`四站天鹅座共同窗口`,text:`附近一所学校帮我们把真假录音打乱编号。四站值班员独立标出短音和空拍，于是有了第一份带误报率的统计。我们留下孩子们在寄件里夹来的名单，字段写得比我们的值班表整齐。`},{id:`E60`,chapter:`echo`,type:`milestone`,title:`三个山头同意`,source:`天鹅座联合测线`,text:`三站独立签署了这组现象的复测记录，方向、重复时段和错开的载波全可确认。发射许可和台站协调由东岸负责，我们获准安排一次短回应。家里把原定那天的聚餐改到了隔天中午。`},{id:`E61`,chapter:`contact`,type:`observation`,title:`借来的发射台`,source:`东岸联合台站`,text:`东岸的操作员把试发脉冲录给我听，听感和我们第一次的校准短音很像。确认发射时刻与接收时钟同步后，我把空拍内能放下的长度圈在纸上。剩余时段留给每座台站单独收听。`},{id:`E62`,chapter:`contact`,type:`fault`,title:`一粒静电`,source:`北天接收输入端`,text:`布线复核时，手套上的静电打穿了输入端保护件。当天的排程只剩两小时能换。我从箱里翻出封装兼容的备件，另找值班员接好分流线。旧件贴上时间放进透明袋，结束后再查寄生尖峰。`},{id:`E63`,chapter:`contact`,type:`observation`,title:`三十一格`,source:`天鹅座北缘发射测线`,text:`联合台站选了一串三十一个二进制码元作为探测脉冲，形式简单，也方便从本地复现。发射前，三位值班员各抄了一份完整码序，折好放进抽屉。回读发射端的记录时，我把原件重新摊开。`},{id:`E64`,chapter:`contact`,type:`mystery`,title:`寄出四十年前`,source:`北天候选源历史测线`,text:`校准带盒夹层里有张折起的发送卡，记着那组短音首次从东岸朝这个方向发射的日期。闻岚的签名还在。我把卡片递给算轨道的人。我们刚收到的只能是早先那批发射可能触及的东西。`},{id:`E65`,chapter:`contact`,type:`observation`,title:`先收起铅笔`,source:`北天应答等待窗口`,text:`此次发出去的码序需要时间走完全程。值过一夜，纸上只有已知脉冲星和一处电话干扰。我把发射日期标在天文历上，随后继续查阅闻岚旧带的编码和指向。站门外，送饭的车来了两趟。`},{id:`E66`,chapter:`contact`,type:`fault`,title:`给窗子加一片遮光布`,source:`北向光控记录间`,text:`压在卷帘下面的光控探头把凌晨的车灯当作白天，停了自动收录。我把探头移到看不见公路的墙外，给记录机加了一条例外排程。当晚前半段恰好有内陆站的底片，可以照常核对。`},{id:`E67`,chapter:`contact`,type:`observation`,title:`交接五分钟`,source:`四站长时段接收窗`,text:`值班制度改了，四站交接时都延长五分钟共同接收。日班结束的人从桌上拿外套，下一班先坐在另一把椅子上。我们只晚一点关灯，就能在原本各自的录音边界之间留出一条重叠带。`},{id:`E68`,chapter:`contact`,type:`mystery`,title:`折回来的短音`,source:`天鹅座北缘应答窗`,text:`从闻岚当年随发送卡附的四段测试音里，我们认出了其中一段。窄带信号保留了起拍和停顿，还在五组短音之间逐组倒排。这些变换多到不能归进前几轮观测过的传播效应。我打给东岸。`},{id:`E69`,chapter:`contact`,type:`observation`,title:`旧码对读`,source:`内陆站同时段底片`,text:`内陆站从自己那一夜的录音里交出同样的倒排码。送来核对的学生先按要求写下独立结果，然后才看本台的解码纸。三份草稿里有两处划改，最后一行匹配得一字不差。`},{id:`E70`,chapter:`contact`,type:`fault`,title:`保存第二份`,source:`北厅收档机柜`,text:`写满原始底片的旧盘报来一列坏道。读取窗口很短，我趁它稳定把新增目录送往东岸，再和内陆回传的校验表对遍。早年的校准音、整晚底噪和折回来的短音，都能从两份副本里重新找到。`},{id:`E71`,chapter:`contact`,type:`observation`,title:`收到了`,source:`天鹅座北缘窄带源`,text:`下一轮信号把倒排恢复成原样，放进闻岚四十年前留出的那一拍，随后在后面另留了一拍。四站验收的同一刻我拔下耳机，让原始录音从扬声器完整响了一遍。站外有人端着饭盒，坐下来一起听。`},{id:`E72`,chapter:`contact`,type:`milestone`,title:`留灯`,source:`地球北天联合观测网`,text:`最后一张底片入柜后，我把那晚四份独立的原始录音和旧发送卡一同公开归档。闻岚的铅笔字留在首页，扫描件连纸边发黄的样子也保留下来了。接班人来取箱里的备件，问我天线要指向哪里。我把门边的观测表递给她，里面还空着许多格。`}],Qm={E01:{text:`接收机从长串噪点里扫出一条倾斜的海岸。我把灰色云图递给折影。他拿两根爪尖撑住热纸，站到台灯下细看。「这是你们地球的海？」我说，等下个月梅雨过了，可以带他去看。`},E04:{text:`闻岚留下的校准带在短音末尾空了一拍。盒盖上有人用铅笔写过「留一拍，听完再说」。折影把纸盒翻过去，背面有两个墨点和一枚渗开的爪印。他抬起自己的右爪比了一下，没说话。`},E09:{text:`校准带录上后，我一直觉得少的那一拍只是裁磁带留下的空白。重听山口一份旧录音时，也出现了同样长的停顿。那时站里的校准开关根本没接天线，我把原带摘出来，放回自己拿得到的那层。`},E20:{text:`沿海站把相近时段的录音寄了过来。里面有一簇不同的短音，停顿却和旧磁带相差无几。折影把粗处理和全长原件分摆在两台记录机上。控制台亮起标记灯，等我决定哪一份带上远距线路。`},E48:{title:`内陆寄来的底片`,text:`内陆站寄来了同一方向的候选底片，两张图上的细峰几乎可以叠在一起。对方把收件编号和两站授时原片分开装了。折影拿着两份封套问我，先等授时核完，还是赶在天线换向之前继续跟踪？`},E60:{title:`值班签字`,text:`东岸、内陆和值班室都签收了联测材料。东岸站把一段窄带回传时段划给我们，许可只含一次短确认音。折影认真看完小字。他左边那块屏上曾经亮着功率比这个高得多的发射窗口。`},E63:{title:`三十一格`,source:`联合发射线路试算`,text:`东岸做了一段三十一个码元的短回应，在假负载上排好定时。我把它抄到一张纸上，等真正的发射决定。折影把旁边供校验的连续脉冲关掉了，说远方的值夜员也该有听清自己这边的工夫。`},E64:{title:`四十年前的发送卡`,text:`我从磁带盒夹层里取出一张发送卡，日期距今四十年，指向正是现在的天鹅座北缘。我问闻岚怎么知道会有第二声。折影说，其实她不知道。她接过一块空白排班板，照样每天都在那上面写字。`},E65:{title:`等待窗里的铅笔`,source:`北天并行接收窗`,text:`回复选择写进排班后，我把铅笔放下，天线还要再走一轮。就算有东西立刻从这里发出去，也得在路上待很多年。今夜能回来的声音，只会是更早在远处出发的那一封。我们把话筒和耳机分开摆好。`},E67:{text:`最后一轮由四站共同接收，每一站都安排两位值班员在交接时同时开着机器。折影把那件有点长的西装往膝上拢了拢。他说地球这儿最特别的地方是，上一班的人总会等下一班的人坐稳才走。`},E68:{title:`折回来的短音`,text:`等待窗里有几组短音的顺序和闻岚当年的纸卡正相反。它们出现时，主载波停了整整一拍。有人隔着电话问，是不是一封回信。我把采样位置标了出来，在签字栏旁边留了一个空格。`},E69:{text:`内陆站独立标出了相同的五组候选码，两个工作本连划改的位置都不一样。我把它们夹好，等最后一轮能否完整读出停顿前后的两路声音。折影没有看旁边那份提前拟好的通报。`},E71:{title:`最后一轮`,text:`窄带载波从耳机左边升起来，随后另一条细线抵到空拍的边缘。隔着玻璃，折影放平了原来撑在桌沿上的右爪。四站的录音机已经同时开始走纸。我看着波形穿过第一道刻线。`},E72:{title:`档案封签`,text:`我锁好旧磁带，把站里的观测底片和其他台站的副本各留一份。归档单写得很直白，听见的写进去，中间没听清的也照实记。玻璃外头亮了，下一班把自己的杯子放到闻岚过去坐的那个位置。`}},$m=new Map(Zm.map(({chapter:e,...t})=>[t.id,{...t,...Qm[t.id]}]));function eh(e){return e.map(e=>$m.get(`E${String(e).padStart(2,`0`)}`))}var th=[{id:`boot`,name:`山脊开机`,sector:`第七观测站`,frequency:`137.500`,intro:`折影理了理借来的西装，递来一张接收任务单。山下第一颗天气卫星要从站顶过境。先让电表亮起来。`,fault:`重接供电闸，让待命的接收机重新启动。`,target:.48,bands:[`供电闸`],records:eh([2,6,1,3,8,4]),decision:null},{id:`moon`,name:`借月说话`,sector:`近地到月面`,frequency:`432.100`,intro:`东岸值班员会拿月球当反射镜。合作站在等她经过月面反射的呼号。本站的时钟刚才比参考钟多走了几格。`,fault:`校准授时端，让本站和参考钟走得一样快。`,target:.58,bands:[`授时钟`],records:eh([10,11,5,7,17,23,12]),decision:null},{id:`heliopause`,name:`日落后的空拍`,sector:`太阳北侧`,frequency:`327.000`,intro:`太阳噪声一过，校准带上的那个停顿突然在另一片记录里出现。两种留档格式都可用，远距线路只能带上其中一种。`,fault:`擦掉馈源罩内的霜，再恢复稳定增益。`,target:.35,bands:[`馈源罩`,`增益级`],records:eh([15,13,18,9,22,16,20]),decision:{title:`空拍也算数据吗？`,text:`低噪副本里，人声和机械干扰明显少了。全长原件保留了底噪和空白，也有急着整理的人会删掉的坏样本。两份都能翻阅，远程解码只会使用目前选定的版本。`,options:[{id:`preserve`,label:`保留全长波形`,detail:`把原始底噪和完整空拍都带上远距线路。以后可以重算，今晚的底片整理会慢一些。`},{id:`filter`,label:`采用降噪副本`,detail:`以干净的短音做远程搜索。分辨轮廓比较容易，有些背景和空拍边缘会被格式化。`}]}},{id:`hydrogen`,name:`越过日海`,sector:`黄道外缘与银河盘`,frequency:`1420.405`,intro:`探测器最后一次校准音从海王星轨道外发来。再往前，纸上只剩遥远氢云的几条斜线。把天线转到银河盘，找一条新的参考源。`,fault:`校正天线转轴和参考频标，恢复跨频段测量。`,target:.64,bands:[`方位轴`,`参考频标`],records:eh([19,21,14,24,25,28,31]),decision:null},{id:`galaxy`,name:`银河里的针`,sector:`天鹅座以北`,frequency:`1420.731`,intro:`氢线边上还有一根细得几乎站不住的峰。折影圈住了它，顺手把因为不合预期被划掉的几个点也圈了回来。`,fault:`接通缓存盘，区分真正的细信号与采样中断。`,target:.28,bands:[`缓存盘`,`接线槽`],records:eh([26,27,29,30,32,35,36]),decision:null},{id:`check`,name:`第二双耳朵`,sector:`北天候选源`,frequency:`1420.750`,intro:`天线重新指向候选源，同一空拍又落进来。内陆站寄来一张异常相似的底片，两站的原始时钟仍要核对。`,fault:`重置极化转台并换掉会吞掉样本的旧缓存。`,target:.71,bands:[`极化转台`,`连续采样`],records:eh([34,37,38,39,41,44,48]),decision:{title:`等内陆把时钟对完吗？`,text:`等另一座站盲核结束，能区分我们看到的是同一个天上信号，还是两面接收机都撞到的地面干扰。候选源也快落下山脊了，越早开始追踪，越可能在天线离轴前收到下一轮。`,options:[{id:`verify`,label:`独立复核再追踪`,detail:`等两班观测员交换各自的结论和授时原片，保留一条彼此独立的证据链。`},{id:`rush`,label:`赶上当夜窗口`,detail:`先接受大致对齐的候选底片，趁山口还通视加入下一轮跟踪。`}]}},{id:`anomaly`,name:`无名空拍`,sector:`天鹅座北缘`,frequency:`1420.812`,intro:`一条更弱的窄带信号从停顿里露了半拍。它出现的时段有自己的节奏，值夜员都不能再把它当成坏采样。`,fault:`修继电器、主反射面与馈线，再分辨两路窄带。`,target:.21,bands:[`继电器`,`反射面`,`窄带馈线`],records:eh([43,42,46,47,33,45,40]),decision:null},{id:`baseline`,name:`四站同听`,sector:`北天联合测线`,frequency:`1667.359`,intro:`雨封住东岸站入口，观测员还在楼上的备用机边。四站把时钟接在同一条测线上，准备听清主载波沉默时另一条频带在说什么。`,fault:`修整四站联测链的计时和回录装置。`,target:.78,bands:[`回录轮`,`授时支路`,`联测端口`],records:eh([50,49,51,53,58,54,56,52]),decision:null},{id:`answer`,name:`回不回话`,sector:`许可发射频段`,frequency:`2380.000`,intro:`磁带盒夹层原来有发射记录。闻岚四十年前朝同一方向发过一轮短音。东岸今晚授权一小段回传窗口，折影把决定留给地球值班员。`,fault:`修输入保护、天线编码器和发射旁路，保留最后监听窗。`,target:.16,bands:[`编码器`,`输入保护`,`发射旁路`],records:eh([55,62,64,59,57,60,61,63]),decision:{title:`把什么放进那一拍？`,text:`三十一格确认音已经装好。可以只发获准的一次短回应，也可以把窗口全留给接收。控制台还亮着一条覆盖保护的发射旁路。折影把耳机从自己头上摘下来，放到你手边。`,options:[{id:`reply`,label:`发送一次短回应`,detail:`按许可照约发一次确认音，随即断开发射，保留第二段接收时间。`},{id:`listen`,label:`保留静默`,detail:`保持发射闸关闭，把整轮窗口留给耳机里的另一端。`},{id:`override`,label:`覆盖保护并连续呼叫`,detail:`让对方有更大机会听清地球的位置。连续发射期间，几座站将难以分辨低功率回波。`}]}},{id:`handoff`,name:`最后一拍`,sector:`天鹅座回应窗`,frequency:`2380.031`,intro:`窗外的天颜色变浅。四站都已备好最后一卷纸，旧发射台的回传与今夜的接收同步归档。折影坐在另一把椅子上等天亮。`,fault:`恢复失灵的记录机和备份，把完整接收窗交给下一班。`,target:.86,bands:[`光控探头`,`收档机柜`,`旁路电源`],records:eh([65,66,67,68,69,70,71,72]),decision:null}],nh=(e,t,n,r)=>({report:e,answer:n,rejection:r,options:[[`lower`,`降低${t}`],[`hold`,`维持${t}`],[`raise`,`提高${t}`]]});nh(`检修表实测 7 V，供电闸工作范围为 10–12 V。`,`供电电压`,`raise`,`供电仍低于工作范围。`),nh(`两只钟同时启动。每格 1 秒，授时钟比参考钟多走了 3 格。`,`时钟走速`,`lower`,`授时钟仍快于参考钟。`),nh(`馈源恢复后读数为 18 dB。目标范围 9–11 dB，过高会削平峰顶。`,`增益`,`lower`,`峰顶仍有削平，读数高于目标范围。`),nh(`参考源方位为 42°。轴编码器读数为 46°，回差已消除。`,`方位角`,`lower`,`方位读数仍大于参考值。`),nh(`标准频标是 10 MHz。低档和高档两次复测均为 9.8 MHz。`,`参考频率`,`raise`,`复测频率仍低于标准频标。`),nh(`每秒写入 96 块，缓存每秒排空 72 块。丢帧只出现在缓存满时。`,`排空速率`,`raise`,`写入仍快于排空，缓存会再次装满。`),nh(`东西极化的参考夹角为 90°。复测 106°，两路信号同时变弱。`,`极化角`,`lower`,`夹角仍超过参考值。`),nh(`输入 48 Hz，实测采样 64 Hz。记录卡要求采样至少是输入频率的两倍。`,`采样率`,`raise`,`采样不足 96 Hz，波形仍会混叠。`),nh(`回波中心在 +4°。参考镜和编码器一致，要求将偏差归零。`,`反射面仰角`,`lower`,`回波中心仍高于参考方向。`),nh(`试验带宽 24 kHz，已覆盖双载波。手册上限为 30 kHz，实测开到了 52 kHz。`,`馈线带宽`,`lower`,`宽带底噪仍压住弱峰。`),nh(`回录轮盘显示 26 格，独立时间码已走到 29 格。另两站时间码一致。`,`回录速度`,`raise`,`纸带仍落后于独立时间码。`),nh(`本站记录比三站共同参考早 2 ms，线路两次往返测试均正常。`,`授时延迟`,`raise`,`本站记录的时间仍偏早。`),nh(`目标角为 206°。参考盘为 206°，编码器读回 203°。`,`编码器补偿`,`raise`,`读回角仍落后于参考盘。`),nh(`保护门限为 4.2 V，手册上限 3.6 V。小信号 1.1 V，可保持通过。`,`保护门限`,`lower`,`保护门限仍高于手册上限。`),nh(`原始光度与备用探头一致。触发值为 18，暗场噪抗要求至少为 25。`,`触发门限`,`raise`,`触发线仍低于暗场噪声。`),nh(`主路断开时，备路从 12 V 升到 14 V。记录机工作范围为 10–12 V。`,`备路电压`,`lower`,`切换到备路时电压仍然偏高。`);var rh={6:[.68],7:[.31],8:[.65],9:[.23,.57]},ih={4:.68,5:.32,6:.46,7:.56,8:.39,9:.38};function ah(e){return Math.max(.022,.112-e*.0105)}var oh=th.map((e,t)=>{let n=ah(t);return[...[e.target,...rh[t]??[]].map((e,t)=>({position:e,width:n,amplitude:t?.72-(t-1)*.12:.94,kind:`carrier`,index:t})),...ih[t]==null?[]:[{position:ih[t],width:.081,amplitude:.96,kind:`noise`}]]});function sh(e){return oh[e]}th.reduce((e,t)=>e+t.records.length,0);var ch=[`normal`,`bad`,`quiet`,`true`],lh=new Set(th.flatMap(e=>e.records.map(e=>e.id))),uh=[`repair`,`tune`,`capture`,`story`,`done`],dh=th.flatMap((e,t)=>e.decision?[t]:[]),fh=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),ph=(e,t=0)=>Number.isFinite(e)?e:t,mh=(e,t,n)=>Math.floor(fh(ph(e,t),t,n));function hh(e=Date.now()){return{version:2,tutorialDone:!1,stage:0,phase:`repair`,elapsed:0,module:0,inspecting:!1,captured:[],tuning:.47,tuneHold:0,record:0,choices:{},archive:[],discovered:[],checkpoints:{},auto:!1,sound:!1,reduced:!1,lastAt:e,replay:!1}}var gh=(e,t)=>th[e].decision?.options.some(e=>e.id===t);function _h(e){return Object.fromEntries(dh.flatMap(t=>gh(t,e?.[t])?[[t,e[t]]]:[]))}function vh(e,t=Date.now()){try{let n=JSON.parse(e);if(n?.version!==1&&n?.version!==2)return hh(t);let r=mh(n.stage,0,th.length-1),i=uh.includes(n.phase)?n.phase:`repair`,a=Array.isArray(n.archive)?[...new Set(n.archive.filter(e=>lh.has(e)))]:[],o=Array.isArray(n.discovered)?[...new Set(n.discovered.filter(e=>ch.includes(e)))]:[],s=Object.fromEntries(dh.flatMap(e=>n.checkpoints?.[e]?[[e,_h(n.checkpoints[e])]]:[])),c=_h(n.choices),l=sh(r).filter(e=>e.kind===`carrier`).map(e=>e.index),u=[`capture`,`story`,`done`].includes(i)?l:i===`tune`&&Array.isArray(n.captured)?[...new Set(n.captured.filter(e=>l.includes(e)))].slice(0,l.length-1):[];return{version:2,tutorialDone:n.tutorialDone===!0,stage:r,phase:i,elapsed:fh(ph(n.elapsed),0,130),module:mh(n.module,0,th[r].bands.length-+(i===`repair`)),inspecting:n.version===2&&i===`repair`&&n.inspecting===!0,captured:u,tuning:fh(ph(n.tuning,.47)),tuneHold:fh(ph(n.tuneHold),0,4.5),record:mh(n.record,0,th[r].records.length),choices:c,archive:a,discovered:o,checkpoints:s,auto:n.version===2&&n.auto===!0,sound:n.sound===!0,reduced:n.reduced===!0,lastAt:Math.min(t,ph(n.lastAt,t)),replay:n.replay===!0}}catch{return hh(t)}}var Z=e=>document.getElementById(e),yh=e=>String(e).padStart(2,`0`),bh=(e,t)=>{e.textContent!==String(t)&&(e.textContent=t)},xh=`./assets/campaign/`,Sh=matchMedia(`(prefers-reduced-motion: reduce)`),Ch={book:`<path d="M3.5 5.9h6a3 3 0 0 1 2.5 1.4 3 3 0 0 1 2.5-1.4h6v12h-6a3 3 0 0 0-2.5 1.4 3 3 0 0 0-2.5-1.4h-6zm8.5 1.4v11.6"/>`,settings:`<path d="m10 3-1 2.5-2 .9-2.5-.9-1.7 3 1.9 1.9v2.2L2.8 14.5l1.7 3 2.6-.9 2 .9 1 2.5h3.8l1-2.5 2-.9 2.6.9 1.7-3-1.9-1.9v-2.2l1.9-1.9-1.7-3-2.5.9-2-.9L14 3z"/><circle cx="12" cy="11.5" r="2.7"/>`,camera:`<path d="M3 7h5l2-2h4l2 2h5v12H3z"/><circle cx="12" cy="13" r="3.3"/>`};document.querySelectorAll(`[data-icon]`).forEach(e=>{let t=e.dataset.icon===`camera`?16:19;e.innerHTML=`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${Ch[e.dataset.icon]}</svg>`});var wh=S.map(()=>document.createElement(`i`));Z(`track`).append(...wh);var Q,Th=0,Eh=!0;try{let e=localStorage.getItem(j);Q=it(e),Th=Zh(e)}catch{Eh=!1,Q=R()}var Dh=`station`,Oh=``,kh=``,Ah=0,jh=0,Mh,Nh,Ph=null,Fh=``,Ih=performance.now(),Lh=performance.now(),Rh=``,zh=``,Bh=Q.stage,Vh=Object.keys(Q.records).length,Hh=Q.warnings,Uh=``,Wh=0,Gh,Kh=0,qh=!document.hidden,Jh=l({root:document,songs:u,clips:d,assetBase:`./`,onClip(e){if(e.frequency===`031`){let e=Z(`radio-comic-pop`);clearTimeout(Gh),e.hidden=!0,requestAnimationFrame(()=>{e.hidden=!1,Gh=setTimeout(()=>{e.hidden=!0},1800)})}if(!nt(Q,e))return;let t=e.frequency===`287`?`前辈说，这台电台又串到有趣的频道了。`:e.bonus&&Q.phase!==`end`?`San +5`:``;Xh(`捕获珍贵切片 · ${e.title}${t?` · ${t}`:``}`),eg()}}),Yh=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r};function $(e,t,n=`subtle`,r=!1){let i=Yh(`button`,n,e);return i.type=`button`,i.disabled=r,i.addEventListener(`click`,t),i}function Xh(e){clearTimeout(Nh),Z(`notice`).replaceChildren(Yh(`div`,`notice-line`,e)),Nh=setTimeout(()=>Z(`notice`).replaceChildren(),3e3)}function Zh(e){try{return Number(JSON.parse(e)?.revision)||0}catch{return 0}}function Qh(){if(Ih=performance.now(),Eh)try{let e=localStorage.getItem(j);if(Zh(e)>Th){$h(e);return}localStorage.setItem(j,JSON.stringify({...Q,revision:++Th}))}catch{Eh=!1,Xh(`浏览器无法保存这一班的进度。`)}}function $h(e){Zh(e)<=Th||(Q=it(e),Th=Zh(e),Dh=`station`,Oh=``,kh=``,_g())}window.addEventListener(`storage`,e=>{e.key===`longnight-radio:campaign:v3`&&$h(e.newValue)}),window.addEventListener(`pagehide`,Qh),document.addEventListener(`visibilitychange`,()=>{qh=!document.hidden,Lh=performance.now(),qh||Qh()});function eg(e=!1){Qh(),_g(),e&&(ve(Q)?wg():Fh===`shop`?jg():Fh===`bag`?Ng():Fh===`handoff`&&kg())}function tg(){return Q.options.reduced||Sh.matches}function ng(){Dh=Dh===`station`?`detail`:`station`,Z(`view-button`).setAttribute(`aria-pressed`,String(Dh===`detail`))}function rg(e,t){e.dataset.requested!==t&&(e.dataset.requested=t,e.hidden=!1,e.setAttribute(`src`,t))}function ig(e){return e?`${Q.stage}:${e.id}:${e.page}`:``}function ag(e){Z(`dialogue`).hidden=!e;let t=ig(e);if(t===zh||(zh=t,!e))return;let{line:n,page:r,length:i,image:a,choice:o}=e,s=A[n.speaker];bh(Z(`speaker-name`),s.name),bh(Z(`speaker-role`),s.role),bh(Z(`dialogue-step`),`${yh(r+1)} / ${yh(i)}`),bh(Z(`dialogue-text`),n.text),Z(`dialogue-next`).hidden=!!o,Z(`dialogue-options`).replaceChildren(...(o?.options??[]).map((e,t)=>$(e.label,()=>{U(Q,t)&&eg()},t?`subtle`:`primary`))),bh(Z(`dialogue-next`),r+1===i?e.id===`intro`?`前往接收台`:`收起对话`:`继续`),rg(Z(`dialogue-portrait`),`${xh}portraits/${n.speaker}-${n.pose}.webp`),Z(`scene-art`).hidden=!a,a&&rg(Z(`scene-image`),`${xh}${a}.webp`);let c=n.cue??(r>0&&r%6==0?`chime`:null);c&&Q.options.sound&&Xm(c),c===`impact`&&(jh=performance.now()+650),Z(`modal`).open||(o?Z(`dialogue-options`).firstElementChild:Z(`dialogue-next`))?.focus({preventScroll:!0})}function og(){return Q.result===`bad`?`dry`:Q.result===`true`||Q.result===`hidden`?`happy`:Q.water<20?`dry`:Q.san<39?`woozy`:Q.water<50?`thirst`:Q.phase===`tune`?`listen`:`wet`}function sg(e,t,n=100){let r=Z(`${e}-meter`);r.max=n,r.value=t,bh(Z(`${e}-count`),`${Math.ceil(t)}%`)}function cg(e){let t=z(Q),n=Q.phase===`arrival`&&!e,r=!!e;Z(`game`).dataset.tutorial=n||r?`0`:`-1`,Z(`game`).dataset.scene=r?`dialogue`:``,Z(`game`).dataset.mood=rt(Q),Z(`game`).dataset.distortion=Q.san<25?`severe`:Q.san<45?`low`:`none`,Z(`game`).dataset.impact=String(performance.now()<jh),document.documentElement.dataset.reduced=String(tg()),Jh.setMix(rt(Q)===`storm`||e?.line.pose===`angry`||performance.now()<jh),Z(`arrival`).hidden=!n,Z(`objective`).hidden=n||r,Z(`inbox`).hidden=n||r,Z(`console`).hidden=n||r,Z(`handoff-open`).disabled=Q.phase===`end`||n||r,Z(`shop-open`).hidden=Q.stage<1,Z(`shop-open`).disabled=Q.phase===`end`||r,Z(`bag-open`).disabled=n||r;let i=document.querySelector(`.skip`);i.href=r?e.choice?`#dialogue-options`:`#dialogue-next`:n?`#start-shift`:`#console`,bh(i,r?`跳到对话`:n?`跳到报到按钮`:`跳到操作台`),bh(Z(`track-title`),Q.result?`本班已结束`:`${yh(Q.stage+1)} / ${S.length} 关`),wh.forEach((e,t)=>{e.dataset.state=t<Q.stage||Q.phase===`end`&&Q.result!==`bad`?`complete`:t===Q.stage?`current`:`pending`}),bh(Z(`archive-count`),Q.known.length),bh(Z(`pending-count`),fe(Q).length),bh(Z(`wallet`),`${Q.coins} 星币`),bh(Z(`warnings`),`查岗失手 ${Q.warnings} / 3`),sg(`water`,Q.water),sg(`san`,Q.san),sg(`stability`,Q.stability,se(Q)),rg(Z(`player-image`),`${xh}portraits/rookie-${og()}.webp`),bh(Z(`objective-index`),`CH ${yh(Q.stage+1)}`),bh(Z(`objective-code`),t.zone),bh(Z(`stage-title`),t.name),bh(Z(`stage-intro`),t.brief??``),Z(`stage-intro`).hidden=!t.brief,bh(Z(`stage-frequency`),t.frequency.toFixed(3)),bh(Z(`stage-count`),`${Q.working.filter(e=>pe(Q).includes(e)).length} / ${pe(Q).length} 已录`);let a=t.review;if(Z(`review-summary`).hidden=!a,a){let e=Q.reviews[t.id],n=Math.max(0,Math.ceil(a.deadline-Q.work));bh(Z(`review-summary`),e?`本轮查岗 ${e.passed?`达标`:`未达标`}`:`查岗 ${Math.floor(n/60)}:${yh(n%60)} · 已交 ${de(Q)} / ${a.quota}`)}}function lg(e){Pe(Q,e)&&(kh=``,Oh=``,Ah=performance.now()+350,eg(),Z(`repair-options`).querySelector(`button`)?.focus({preventScroll:!0}))}function ug(e){let t=B(Q);if(!t)return;let n=Fe(Q,e);Oh=``,kh={wrong:t.kind===`screw`?`顺序错了，压板松开。按报告的顺序重新固定。`:`复测未通过，检查对应读数或插口标识。`,progress:t.kind===`wire`?`接线通路确认。`:`压板固定一处。`,fixed:``,linked:`这一路已经接好。`}[n]??``,n===`fixed`&&(Ah=performance.now()+420,Xh(z(Q).storm&&Q.module===1?`低频互锁已解除 · 继续修复拾音链`:`${t.name} · 通过复测`),Q.options.sound&&Jm(`fault`,`relay`)),eg(),n===`fixed`&&(Z(`repair-controls`).hidden?Z(`dial`):Z(`module-row`).querySelector(`button:not(:disabled)`))?.focus({preventScroll:!0})}function dg(){let e=z(Q),t=B(Q),n=Q.module;if(Z(`module-row`).replaceChildren(...e.repairs.map((e,t)=>{let r=$(t<n?`✓ ${e.name}`:e.name,()=>lg(t),`module`,t!==n);return r.dataset.state=t<n?`complete`:t===n?`current`:`waiting`,r})),Z(`repair-button`).hidden=Q.openBay,Z(`repair-report`).hidden=!Q.openBay,!Q.openBay||!t)return;bh(Z(`diagnosis`),t.prompt),bh(Z(`repair-feedback`),kh);let r=Z(`repair-options`),i=Z(`repair-connections`);if(i.hidden=t.kind!==`wire`,r.dataset.kind=t.kind,t.kind===`wire`){let e=t.steps.map(e=>e.split(` → `)),n=Q.connected;i.replaceChildren(...e.map(([e,t])=>Yh(`span`,``,n.includes(`${e} → ${t}`)?`✓ ${e} → ${t}`:`${e} → …`)));let a=Yh(`div`,`connector-row`);for(let[t,r]of e){let e=$(t,()=>{Oh=t,hg(!0)},`subtle`,n.includes(`${t} → ${r}`));e.setAttribute(`aria-pressed`,String(Oh===t)),a.append(e)}let o=Yh(`div`,`connector-row`);for(let t of[...e.map(([,e])=>e).reverse(),`TEST`]){let e=!Oh||n.some(e=>e.endsWith(` → ${t}`));o.append($(t,()=>ug(`${Oh} → ${t}`),`subtle`,e))}r.replaceChildren(a,o)}else if(t.kind===`screw`)i.hidden=!1,i.replaceChildren(Yh(`span`,``,`已拧紧 ${Q.repairStep} / ${t.steps.length}`)),r.replaceChildren(...[`左上`,`右上`,`左下`,`右下`].map(e=>$(e,()=>ug(e),`subtle`,t.steps.slice(0,Q.repairStep).includes(e))));else{let e=t.steps.map((e,n)=>t.steps[(n+Q.stage+Q.module+1)%t.steps.length]);r.replaceChildren(...e.map(e=>$(e,()=>ug(e))))}}var fg={search:`搜索中`,locked:`窄峰已锁定`,noise:`宽峰干扰`,logged:`此路已捕获`};function pg(){let e=He(Q),t=Z(`dial`),n=Math.round(Q.tuning*1e3);Number(t.value)!==n&&(t.value=n);let r=z(Q),i=r.frequency+(tt(Q).tuning-r.carriers[0].position)*.22;bh(Z(`dial-reading`),`${i.toFixed(3)} MHz`),bh(Z(`signal-label`),`${fg[e.status]} · ${Math.round(e.strength*100)}%`),bh(Z(`capture-button`),Q.lock?`取消锁定`:`捕获信号`),Z(`capture-button`).disabled=!Q.lock&&![`locked`,`noise`].includes(e.status),bh(Z(`phase-status`),Q.lock?`稳频 ${Q.lock.progress.toFixed(1)} / ${Q.lock.seconds.toFixed(1)} s`:Q.recovery?`补录频段`:`${Q.working.filter(e=>pe(Q).includes(e)).length} / ${pe(Q).length} 路`),bh(Z(`control-copy`),Q.lock?`跟住窄峰，直到这次录音完成。`:Q.recovery?`对准这段回放中的窄峰。录好后回到原波段。`:`调谐对准窄峰后按捕获，保持锁定。宽峰是干扰。`),Z(`work-progress`).value=tt(Q).progress*100}function mg(e,t){if(t.choice===`leak`)bh(Z(`control-copy`),`冷却液正漫向接收机。你要先护住电路，还是先补水？`),e.append($(`先救机器 · 含水量 −12`,()=>Sg(`protect`),`primary`),$(`先补水 · 稳定度 −30`,()=>Sg(`drink`)));else if(Q.stage===7){let t=ce(Q);bh(Z(`control-copy`),t?`解码器与稳频条件齐备，可以尝试跟踪漂移的奇异窄峰。`:`奇异波段需要解码器、镀金旋钮或散热涡轮，以及至少 72% 稳定度。`),e.append($(`尝试奇异波段`,()=>Sg(`attempt`),`primary`,!t),$(`只录常规信号`,()=>Sg(`skip`)),$(`补找数字线索`,Pg))}else if(Q.stage===9){let t=ue(Q);bh(Z(`control-copy`),t<24?`终播至少需要交齐 24 条常规底片。已交 ${t} 条。`:`总闸已就位。可以发送终极广播，也可以输入隐藏波段。`),e.append($(`开始终极广播`,()=>Sg(`broadcast`),`primary`,t<24),$(`输入隐藏波段`,Fg),$(`交剩余底片`,kg,`subtle`,!fe(Q).length))}}function hg(e=!1){let t=z(Q),n=JSON.stringify([Q.phase,Q.stage,Q.module,Q.openBay,Q.repairStep,kh,Oh,Q.recovery,Q.deep,Q.capturedStrange,Q.clues.length,Q.working.length,Q.submitted.length,Q.reviews[t.id],Q.stability>=72,Q.owned.length,Q.result,Q.queue.length]);if(Q.phase===`tune`&&pg(),n===Rh&&!e)return;Rh=n,Z(`repair-controls`).hidden=Q.phase!==`repair`,Q.phase!==`repair`&&(Z(`repair-report`).hidden=!0),Z(`tune-controls`).hidden=Q.phase!==`tune`;let r=Z(`task-actions`);if(r.replaceChildren(),bh(Z(`phase-label`),{arrival:`第七观测站`,repair:`接收机检修`,tune:`频率捕获`,choice:`值班决定`,ready:`收工简报`,end:`值班结束`}[Q.phase]),Q.phase!==`tune`&&(bh(Z(`phase-status`),Q.phase===`repair`?`${Q.module} / ${t.repairs.length}`:``),Z(`work-progress`).value=Q.phase===`repair`?Q.module/t.repairs.length*100:0),Q.phase===`repair`)bh(Z(`control-copy`),Q.openBay?`${B(Q).name} · 检修记录`:t.storm&&Q.module===0?`磁暴互锁：主机卡在低频。先修滤波件。`:`打开亮起的检修仓，按报告操作。`),dg();else if(Q.phase===`choice`)mg(r,t);else if(Q.phase===`tune`){if(Q.recovery)r.append($(`返回主波段`,()=>{Ye(Q),eg()}));else{Q.stage===7&&(Q.clues.length<h.length&&r.append($(`补找数字线索`,Pg)),Q.deep===`attempt`&&!Q.capturedStrange&&r.append($(`改录常规信号`,()=>{Xe(Q),eg()})));let e=t.review;e&&!Q.reviews[t.id]&&de(Q)>=e.quota&&r.append($(`请羽啾核对回执`,()=>{Ae(Q),eg()})),he(Q)&&r.append($(`交信号给前辈`,kg,`subtle`,!fe(Q).length),$(Q.stage===9?`准备终极广播`:`收起本关频段`,()=>{et(Q)&&eg()},`primary`,!me(Q)))}}else Q.phase===`end`&&(bh(Z(`control-copy`),`已抵达「${C[Q.result]?.name??`值班结束`}」。`),r.append($(`回看结局`,()=>{Te(Q),eg()}),$(`开始下一班`,Gg,`primary`)))}function gg(){let e=Object.keys(Q.records).length,t=Object.keys(Q.records).slice(-3).reverse(),n=t.join(`|`)+`:`+Q.submitted.length;Z(`inbox-list`).dataset.last!==n&&(Z(`inbox-list`).dataset.last=n,Z(`inbox-list`).replaceChildren(...e?t.map(e=>{let t=Yh(`li`),n=$(``,()=>Lg(e),`inbox-record`);return n.append(Yh(`small`,``,Q.submitted.includes(e)?`已验收`:`待交接`),Yh(`b`,``,ae(e).title)),t.append(n),t}):[Yh(`li`,`inbox-empty`,`接收盘暂无底片`)]))}function _g(){let e=ve(Q);ag(e),cg(e),hg(),gg()}function vg(e){let t=Z(`marker`);if(Z(`modal`).open||Q.queue.length){t.hidden=!0;return}let n=tt(Q),r=Q.phase===`repair`&&!Q.openBay?`repair${n.currentRepair}`:Q.phase===`tune`?n.locked&&!Q.lock?`capture`:`tune`:null,i=r?e(r):null;if(t.hidden=!i,!i)return;let a=Z(`world`).getBoundingClientRect(),o=Z(`game`).getBoundingClientRect();t.style.left=`${i.x+a.left-o.left}px`,t.style.top=`${i.y+a.top-o.top}px`,bh(Z(`marker-copy`),r.startsWith(`repair`)?B(Q).name:r===`capture`?`捕获`:`调谐`)}function yg(e){Z(`modal`).open||(e===`side-radio`?Jh.show(!0):Q.queue.length||(e===`mentor`?kg():e===`tech`&&Q.stage>0?jg():e.startsWith(`repair`)?lg(Number(e.slice(-1))):e===`capture`?xg():e===`tune`&&bg(Q.tuning+(Q.tuning>.975?-.022:.022))))}function bg(e){!Z(`modal`).open&&Ue(Q,e)&&pg()}function xg(){if(Z(`modal`).open)return;let e=Ge(Q);e===`tracking`?(Ah=performance.now()+500,Q.options.sound&&Jm(`observation`,`tracking`)):e===`noise`&&performance.now()-Kh>1800?(Kh=performance.now(),Q.options.sound&&Jm(`fault`,`interference`),Ig()):e===`unstable`&&Xh(`机器状态不足，请恢复稳定度再试。`),eg()}function Sg(e){Me(Q,e)&&eg()}function Cg(e,t,n,r){let i=Z(`modal`),a=!i.open,o=Z(`modal-template`).content.cloneNode(!0),s=o.querySelector(`#modal-body`);bh(o.querySelector(`#modal-kicker`),e),bh(o.querySelector(`#modal-title`),t),n(s),a&&(Ph=document.activeElement),Z(`modal-content`).replaceChildren(o),Fh=r,a&&i.showModal(),i.scrollTop=0,Z(`modal-title`).focus({preventScroll:!0})}function wg(){Z(`modal`).open&&Z(`modal`).close()}Z(`modal`).addEventListener(`close`,()=>{Fh=``,Lh=performance.now();let e=ve(Q);e?(e.choice?Z(`dialogue-options`).firstElementChild:Z(`dialogue-next`))?.focus({preventScroll:!0}):Ph?.isConnected&&!Ph.disabled&&Ph.focus({preventScroll:!0})});function Tg(e,t){e.append(Yh(`p`,``,t))}function Eg(e,t,n=``){let r=Yh(`img`,`modal-art`);r.src=`${xh}${t}.webp`,r.alt=n,e.append(r)}function Dg(e,t,n){e.append(Yh(`h3`,`archive-header`,t));let r=Yh(`div`,`campaign-list`);r.append(...n),e.append(r)}function Og(e,t,n){n&&[`开启`,`关闭`,`购买`,`使用`].includes(n.textContent)&&n.setAttribute(`aria-label`,`${n.textContent}${e.replace(/ · .*$/,``).replace(/ × .*$/,``)}`);let r=Yh(`div`,`campaign-row`),i=Yh(`div`);return i.append(Yh(`strong`,``,e),Yh(`span`,``,t)),r.append(i),n&&r.append(n),r}function kg(){ve(Q)||[`arrival`,`end`].includes(Q.phase)||Cg(`RX–07 / 验收台`,`交信号给西装前辈`,e=>{let t=fe(Q),n=oe(Q,`antenna`)?` · 增幅天线 +30%`:``;Tg(e,`本轮已交 ${de(Q)} 条有效底片 · 共交 ${ue(Q)} 条${n}`),t.length?Dg(e,`待验收`,t.map(e=>Og(ae(e).title,Q.records[e]===`perfect`?`精准录制`:`稳定录制`,$(`交这一条`,()=>Ag([e]))))):Tg(e,`前辈把空验收袋推回来。录好新的底片再找他。`),e.append($(`交全部底片`,()=>Ag(t),`primary`,!t.length))},`handoff`)}function Ag(e){let t=Ze(Q,e);t.accepted&&(Xh(`前辈已验收 ${t.accepted} 条 · +${t.paid} 星币`),eg(!0))}function jg(){Q.stage<1||Q.phase===`end`||ve(Q)||Cg(`蓝色猫的百货摊`,`技术猫商店`,e=>{Tg(e,`${Q.coins} 星币 · 限量改装已买 ${Q.owned.length} / ${f.length}`),Dg(e,`常驻补给`,p.map(e=>Og(`${e.name} · ${e.price} 星币`,`${e.effect} ${e.flavor}`,$(`购买`,()=>Mg(e.id),`subtle`,Q.coins<e.price)))),Dg(e,`限量改装`,f.map(e=>{let t=oe(Q,e.id),n=Q.stage+1<e.chapter,r=t?`SOLD OUT`:n?`第 ${e.chapter} 关解锁`:`购买`;return Og(`${e.name} · ${e.price} 星币`,`${e.effect} ${e.flavor}`,$(r,()=>Mg(e.id),`subtle`,t||n||Q.coins<e.price))}))},`shop`)}function Mg(e){Qe(Q,e)&&eg(!0)}function Ng(){Cg(`RX–07 / 随身行囊`,`补给与纸条`,e=>{let t=[...p,m[0]].filter(e=>Q.stock[e.id]);t.length?Dg(e,`随身补给`,t.map(e=>Og(`${e.name} × ${Q.stock[e.id]}`,e.flavor??e.effect,$(`使用`,()=>{$e(Q,e.id)&&eg(!0)},`subtle`,Q.phase===`end`)))):Tg(e,`随身补给用完了。`),Dg(e,`神秘数字纸条`,h.map(e=>Og(e.source,Q.clues.includes(e.id)?`${e.code} · ${e.clue}`:`尚未录到`))),Q.notebook&&Dg(e,`调频笔记`,[Og(`奇异信号特征图谱`,`低底噪间有两段错拍。第八关见到漂动的窄峰时，用解码器保住原始触发点与尾段。纸角 0417。`)]),Q.owned.length&&Dg(e,`已安装改装`,f.filter(e=>oe(Q,e.id)).map(e=>Og(e.name,e.effect)))},`bag`)}function Pg(){Cg(`CH 08 / 原频回听`,`查漏补录`,e=>{let t=h.filter(e=>!Q.clues.includes(e.id));t.length?Dg(e,`尚未收集`,t.map(e=>Og(e.source,e.clue,$(`切回该频段`,()=>{Je(Q,e.id)&&(wg(),eg())})))):Tg(e,`四张纸条已收齐。`)},`recovery`)}function Fg(){Cg(`CH 10 / 加密频段`,`输入隐藏波段`,e=>{if(Tg(e,`已收到 ${Q.clues.length} / ${h.length} 张纸条。按来源先后输入，保留开头的零。`),Q.clues.length!==h.length)return;Eg(e,`code`,`接收机的加密波段界面`);let t=Yh(`form`,`band-form`),n=Yh(`label`,``,`四组波段数字`),r=Yh(`input`);r.setAttribute(`inputmode`,`numeric`),r.setAttribute(`autocomplete`,`off`),r.setAttribute(`maxlength`,`20`),r.id=`code-field`,n.htmlFor=r.id;let i=Yh(`button`,`primary`,`试播`);i.type=`submit`;let a=Yh(`p`,`repair-feedback`);a.setAttribute(`role`,`status`),t.append(n,r,i,a),t.addEventListener(`submit`,e=>{e.preventDefault(),Ne(Q,r.value)?(wg(),eg()):bh(a,`没有回音。核对四张纸条的顺序和前导零。`)}),e.append(t)},`code`)}function Ig(){Cg(`RX–07 / 未识别宽峰`,`宇宙串台`,e=>{Eg(e,`glitch`,`接收机意外串台`),Tg(e,`「您的重力场外送即将到达管道顶端。」杂波太宽，验收台不会把它计入有效底片。`),e.append($(`回接收台`,wg,`primary`))},`glitch`)}function Lg(e){let t=ae(e);t&&Cg(`CH ${yh(t.stage+1)} / 接收底片`,t.title,n=>{Tg(n,t.text),t.clue&&Tg(n,`这段里的数字已夹进随身纸条。`),n.append($(`试听电波`,async()=>{await Gm()&&Jm(t.san?`mystery`:`observation`,e)}),$(`返回档案`,Rg))},`record`)}function Rg(){Cg(`RX–07 / 观测档案`,`信号档案`,e=>{Tg(e,`已记入 ${Q.known.length} / ${L.length} 条信号 · ${Q.discovered.length} / ${Object.keys(C).length} 个结局`);let t=Yh(`div`,`task-actions`);t.append($(`结局图鉴`,Hg),$(`演出图鉴`,Wg),$(`副电台切片`,zg)),Bg().length&&t.append($(`上一版观测档案`,Vg)),e.append(t);for(let[t,n]of S.entries()){let r=L.filter(e=>e.stage===t&&Q.known.includes(e.key));r.length&&Dg(e,`${yh(t+1)} · ${n.name}`,r.map(e=>Og(e.title,Q.submitted.includes(e.key)?`本班已验收`:`已收录`,$(`查看底片`,()=>Lg(e.key)))))}},`archive`)}function zg(){Cg(`RX–B / 广播图鉴`,`副电台切片`,e=>{let t=d.filter(e=>Q.heardRadio.includes(e.id));Tg(e,`已捕获 ${t.length} / ${d.length} 段直播切片。听到一次后会记录在这里。`),t.length&&Dg(e,`已收藏频率`,t.map(e=>{let t=Yh(`a`,`subtle radio-source-link`,`原始出处 ↗`);return t.href=e.source,t.target=`_blank`,t.rel=`noopener noreferrer`,Og(`FM ${(Number(e.frequency)/10).toFixed(1)} · ${e.title}`,e.description,t)})),e.append($(`打开副电台`,()=>{wg(),Jh.show(!0)}),$(`返回档案`,Rg))},`radio-gallery`)}function Bg(){try{return vh(localStorage.getItem(`longnight-radio:observatory:v2`)??localStorage.getItem(`longnight-radio:observatory:v1`)).archive}catch{return[]}}function Vg(){let e=new Set(Bg());Cg(`上一版 / 长夜频率`,`旧观测档案`,t=>{Tg(t,`共保留 ${e.size} 条旧底片。`);for(let n of th){let r=n.records.filter(t=>e.has(t.id));r.length&&Dg(t,n.name,r.map(e=>Og(e.title,e.text)))}t.append($(`返回本班档案`,Rg))},`legacy`)}function Hg(){Cg(`RX–07 / 结局`,`结局图鉴`,e=>{Dg(e,`四种结局`,Object.entries(C).map(([e,t])=>{let n=Q.discovered.includes(e);return Og(n?t.name:`${t.kind} · 未解锁`,n?`已抵达`:`等下一班发掘`,n?$(`回看`,()=>Ug(t)):null)})),e.append($(`返回信号档案`,Rg),$(`重开值班`,Gg))},`endings`)}function Ug(e){Cg(e.kind,e.name,t=>{for(let n of e.art)Eg(t,n,e.name);for(let n of e.lines)Tg(t,`${A[n.speaker].name}：${n.text}`);t.append($(`返回结局图鉴`,Hg))},`ending`)}function Wg(){Cg(`RX–07 / 观测图鉴`,`演出图鉴`,e=>{Tg(e,`已解锁 ${Q.gallery.length} / ${ie.length}`);let t=Yh(`div`,`campaign-gallery`);for(let e of Q.gallery)Eg(t,e);e.append(t,$(`返回信号档案`,Rg))},`gallery`)}function Gg(){Cg(`RX–07 / 交班`,`重开值班？`,e=>{Tg(e,`将从入职重新开始，信号图鉴和已解锁结局可继续查看。`),e.append($(`继续本班`,wg),$(`确认重开`,()=>{Q=R(Q),Dh=`station`,wg(),eg()},`primary`))},`restart`)}function Kg(){Cg(`RX–07 / SETTINGS`,`值班设置`,e=>{Tg(e,`对话、菜单和离开页面期间暂停生存计时。进度保存在此浏览器。`),Dg(e,`播放与显示`,[Og(`电波音效`,`捕获提示、异常电波与试听使用合成音。`,$(Q.options.sound?`关闭`:`开启`,async()=>{Q.options.sound=!Q.options.sound,Q.options.sound?(Q.options.sound=await Gm(),Q.options.sound&&Jm(`observation`,`test`)):Km(),eg(),Kg()})),Og(`减少动效`,`平滑调谐指针与警报演出。`,$(Q.options.reduced?`关闭`:`开启`,()=>{Q.options.reduced=!Q.options.reduced,eg(),Kg()}))]),Tg(e,`羽啾 chu2u 非官方同人游戏 · 免费游玩`),e.append($(`重开值班`,Gg))},`settings`)}function qg(){clearTimeout(Mh),Z(`station-transition`).dataset.state=`idle`}function Jg(e){if(tg()||!qh)return;qg();let t=Z(`station-transition`);t.dataset.motion=`switch`,bh(Z(`transition-mode`),`connect`),bh(Z(`transition-title`),`CH ${yh(e+1)}`),bh(Z(`transition-detail`),S[e].name),t.dataset.state=`playing`,Mh=setTimeout(qg,760)}function Yg(){Z(`station-transition`).dataset.motion===`boot`&&qg()}function Xg(){let e=performance.now(),t=Math.min(.25,(e-Lh)/1e3);if(Lh=e,!qh)return;Q.san<39&&!Q.queue.length&&!Z(`modal`).open&&e>=Wh&&Q.options.sound&&(Xm(`whisper`),Wh=e+10500),Z(`modal`).open||je(Q,t);let n=Object.keys(Q.records).length;if(n>Vh){Ah=e+400;let t=ae(Object.keys(Q.records).at(-1));Xh(`底片已录 · ${t.title}`),Q.options.sound&&Jm(t.san?`mystery`:`observation`,t.key),Qh()}Vh=n,Q.warnings>Hh&&(jh=e+820,Q.options.sound&&Jm(`fault`,`review`),Qh()),Hh=Q.warnings,Uh!==Q.events.join(`|`)&&(Uh=Q.events.join(`|`),Q.events.at(-1)===`lost`&&Xh(`波形滑出锁定区。重新对准后再试。`)),Q.stage!==Bh&&(Bh=Q.stage,Dh=`station`,Jg(Q.stage),Qh()),_g(),e-Ih>1800&&Q.phase!==`arrival`&&Qh()}Z(`archive-open`).addEventListener(`click`,Rg),Z(`settings-open`).addEventListener(`click`,Kg),Z(`shop-open`).addEventListener(`click`,jg),Z(`bag-open`).addEventListener(`click`,Ng),Z(`handoff-open`).addEventListener(`click`,kg),Z(`start-shift`).addEventListener(`click`,()=>{ye(Q)&&eg()}),Z(`dialogue-next`).addEventListener(`click`,()=>{xe(Q)&&(kh=``,Oh=``,eg(),Z(`dialogue`).hidden&&Z(`console`).focus({preventScroll:!0}))}),Z(`repair-button`).addEventListener(`click`,()=>lg(Q.module)),Z(`view-button`).addEventListener(`click`,ng),Z(`dial`).addEventListener(`input`,e=>bg(Number(e.currentTarget.value)/1e3)),Z(`capture-button`).addEventListener(`click`,xg),Z(`world`).addEventListener(`keydown`,e=>{e.key.toLowerCase()===`e`&&yg(Q.phase===`repair`?`repair${Q.module}`:`capture`)}),Z(`dialogue-portrait`).addEventListener(`error`,e=>{e.currentTarget.hidden=!0}),Z(`scene-image`).addEventListener(`error`,()=>{Z(`scene-art`).hidden=!0}),Z(`player-image`).addEventListener(`error`,e=>{let t=e.currentTarget;t.src.endsWith(`orb-cats.webp`)||(t.src=`./assets/orb-cats.webp`)}),document.addEventListener(`click`,()=>{Q.options.sound&&Gm()},{capture:!0,once:!0}),Sh.addEventListener(`change`,_g),_g(),Mh=setTimeout(Yg,1500);try{zm({canvas:Z(`world`),getFrame:()=>{let e=ve(Q);return{machine:{...tt(Q),flash:performance.now()<Ah},tutorial:Q.phase===`arrival`?0:-1,camera:Dh,reduced:tg(),actor:e?.line.speaker??null,pose:e?.line.pose??null,station:rt(Q),san:Q.san,impact:performance.now()<jh,ending:Q.result,golden:Q.clearance,radioOn:Jh.powered(),radioFrequency:Jh.frequency()}},onAction:yg,onTurn:e=>bg(Q.tuning+e*We(Q)),onProjected:vg,onReady:Yg,onError:e=>{Z(`webgl-note`).hidden=!!e}})}catch(e){Z(`webgl-note`).hidden=!1,console.error(`WebGL 初始化失败`,e),Yg()}setInterval(Xg,125);