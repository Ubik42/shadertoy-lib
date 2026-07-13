# Industry II (sound)

```yaml
id: Xd2GW3
name: Industry II (sound)
author: srtuss
source_url: https://www.shadertoy.com/view/Xd2GW3
local_folder: assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_
thumbnail: assets/love-top-1000/000136-Xd2GW3-Industry_II_sound_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound
```

## 简介

Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。

## 视觉理解

Industry II (sound) 是一个黑白工业剪影/漫画分层场景，同时带有程序合成音。缩略图里能看到前景粗黑管道、齿轮、吊塔、行走人物/机械、远景工厂轮廓和地面透视网格；风格像 19 世纪蒸汽朋克地下基地的剪影动画。

原始标签包括：tech, art, comic, industry。

原始描述线索：作者设定为 1892 年欧洲某处的秘密地下基地和蒸汽动力机甲，是早期 Industry shader 的 follow-up 草稿。

画面和声音都完全由 GLSL 生成，没有外部媒体输入。Sound pass 会生成带机械噪声、低频敲击和 echo 的工业音景。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Image + Sound，复杂度为 medium/high。Image 用多个 2D SDF/距离函数组成不同深度的平面剪影层，再用简单相机投影把这些层叠在一起；Sound 用噪声振荡器、相位包络和多 tap echo 生成机械节奏。

主要技术归类为：2D SDF silhouettes、parallax layer composition、inverse kinematics walk cycle、procedural pipes/gears/mech、Voronoi masking、procedural sound synthesis、noise percussion、echo delay。

- GLSL 行数：654
- GLSL 字节数：15237
- 主要函数名：`circuit`, `echo`, `engine1`, `f1`, `gear`, `guy`, `hash`, `invk`, `layerA`, `layerB`, `layerC`, `layerD`, `mainImage`, `mainSound`, `mech`, `nse`, `phase`, `pip1`, `pip2`, `pip3`, `pipeset`, `plane`, `rand11`, `rand22`, `res`, `rotate`, `s`, `sig`, `tri`, `voronoi`, `walkw`, `wf2`, `wlk`

- bufferReads: 0
- textureSamples: 0
- loops: 3
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |
| Sound | sound | `sound.glsl` | - | - |

核心链路：

- Image 中的 `plane(ro, rd, n, d, out its)` 不是 raymarch，而是把相机射线与若干固定深度平面求交；每个平面再调用一个 2D layer 函数返回 mask。
- `layerD` 画最近的粗黑管道，`pipeset` 由横管、竖管、弯管和圆点组合而成。
- `layerA` 是前景人、齿轮、桁架和平台。`guy` 用多个旋转矩形拼出行走人物；`gear` 用极坐标齿形；`circuit` / `voronoi` 用于生成工业纹理和区域裁剪。
- `mech` 使用 `invk` 做两段腿的反向运动学，`wlk` / `walkw` 给脚步周期，构成 `layerB` 中行走机械的剪影。
- `layerC` 重复绘制远景桥架/工厂轮廓，两个不同 z 平面混合成灰度远景。
- 主相机 `ro` 随时间沿 x 移动，z 和方向有轻微摆动，并加入短促的随机 shake；多个平面按远近用不同灰度覆盖，得到 parallax scrolling。
- 地面用 `circuit(r.xz*0.04).y` 的距离值做网格/线路纹理，并随距离衰减。
- Sound 的 `nse` 是一维平滑噪声，`engine1` 以高频 fract/noise 生成发动机底噪。
- `phase` 和 `wf2` 生成带加速/刹停的调制噪声音色；`s(t)` 混合发动机、金属噪声、周期低频 thump 和短噪声击打。
- `echo(t)` 用一串不同 delay、左右声道交换和反馈符号累加，把单声部工业噪声扩展成双声道空间感；`mainSound` 输出 `echo(t)*0.35`。

### 教学拆解建议

- 本地 viewer 可把这篇作为 sound pass 支持的样本，检查音频按钮、静音控制和生成时长。
- 适合放入 audio-sound、patterns-geometry、visual-composition 和 procedural animation 专题。
- 如果后续录制，建议同时保存视频和音频片段，单张截图无法表达行走和工业节奏。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。

学习说明：

Industry II (sound) 是一个“分层 2D 剪影 + 程序工业音景”的 audiovis 样本。它用简单平面求交组织远近层次，再在每层内部用 SDF 拼管道、齿轮、人物和机甲；声音侧用噪声和 echo 合成蒸汽机械感。适合作为程序动画、漫画剪影和 sound pass 的学习条目。

学习要点：
- 多个固定深度平面加 2D SDF mask，可以低成本做出类 3D 的 parallax 场景。
- 人物/机械步态可由旋转矩形和简单 IK 拼出，不需要骨骼系统或模型资源。
- 灰度层级比真实光照更适合剪影漫画风格：近景黑、远景浅灰即可建立空间。
- 程序音频中可用噪声、指数包络和周期 thump 快速塑造机械/工业质感。

练习方向：
- 先用 `plane(ro, rd, n, d)` 把相机射线投到多个固定深度平面，建立 2D 剪影视差骨架。每一层本质上仍是平面图案，但相机移动时不同深度平面产生不同位移，形成低成本 parallax 空间。
- 分别实现 `layerD` 粗黑管道、`layerA` 人物/齿轮/桁架、`layerB` 机甲、`layerC` 远景工厂，并用灰度区分深度。近景黑、远景浅灰比真实光照更适合漫画剪影风格；学习时要先让层级读得清楚，再考虑细节装饰。
- 用 `guy()` 的旋转矩形和 `mech()` 的 `invk` 两段腿做步态，比较人物和机械行走周期。人物可以用少量旋转矩形拼出手脚摆动，机甲腿则用反向运动学维持脚点和膝盖弯折。二者都不是骨骼系统，但足够表达剪影动画。
- 加入相机横向移动、轻微 z 摆动和短促随机 shake，再观察近黑远灰的漫画空间如何成立。横向移动强化视差，z 摆动制造推进感，shake 提供工业机械的重量。过度 shake 会破坏可读性，需要和剪影层级一起调。
- Sound pass 单独拆 `engine1/nse` 底噪、`phase/wf2/s` 敲击和 `echo` 多 tap delay，确认声音和画面是风格同步而非精确状态同步。声音侧用噪声、包络、周期 thump 和延迟塑造蒸汽机械空间；它不严格读取画面中每个齿轮或机甲状态，但能在风格上和工业剪影形成一致的 audiovis 体验。
- 增加分层剪影检查器。每个 `layerA/B/C/D` 输出为独立灰度图，并叠加当前平面深度、灰度权重和遮挡顺序，帮助学习“2D 图层如何被镜头投成 3D 感”。
- 做步态骨架面板。把 `guy` 的矩形肢体轴线、`mech` 的 IK 关节、脚点轨迹和周期相位画出来，区分“拼形状”和“解两段腿”的不同动画思路。
- 建 Sound pass 频谱/波形拆解。分别播放 engine、thump、noise hit、echo wet/dry，并显示包络曲线，便于前端确认本地音频生成是否真的工作。
- 做音画关系注释。用同一时间轴标出视觉 shake、机甲步态、低频 thump 和 echo 事件，明确它们是风格同步，不要误写成逐对象状态同步。
- 前端展示建议：提供 layer solo、parallax depth slider、walk-cycle debugger、sound stem mixer、audio on/off A/B 和“sound pass 核心样本”标记。

## 其他信息

### 可复用技巧

- 多个固定深度平面加 2D SDF mask，可以低成本做出类 3D 的 parallax 场景。
- 人物/机械步态可由旋转矩形和简单 IK 拼出，不需要骨骼系统或模型资源。
- 灰度层级比真实光照更适合剪影漫画风格：近景黑、远景浅灰即可建立空间。
- 程序音频中可用噪声、指数包络和周期 thump 快速塑造机械/工业质感。
- echo 通过左右声道交替和多 tap delay 能显著增强空间感。

### 局限

- Image 和 Sound 没有共享状态；画面节奏和声音只是风格一致，不是严格音画同步。
- 所有物体都是 2D mask 叠层，无法自由改变视角或做真实遮挡排序。
- Sound pass 需要本地 viewer 的 WebAudio/离线音频生成支持；静态截图只能验证视觉。
- 原作是草稿性质，部分函数和层级命名偏实验，后续教学应按 layer 结构重画示意图。
- no external media dependency detected

### 二次复查记录

这个条目应作为“GLSL 直接合成声音”的核心案例。它不是 music/audio texture 可视化，而是 Sound pass 通过 `mainSound` 自己生成工业噪声、低频敲击、金属质感和 echo。对本工程音频支持来说，它比普通 music 输入更能验证 sound pass 管线。

视觉侧也很适合教学，因为它不是 raymarch，而是多平面剪影。`plane(ro,rd,n,d)` 把相机射线投到固定深度平面，每层再用 2D SDF 函数画管道、齿轮、人物、机甲和工厂远景。近黑远灰的层级足以建立空间，不需要真实光照。

声音侧应拆成三个概念：`engine1/nse` 提供机械底噪，`phase/wf2` 提供随时间启动和停顿的音色，`echo` 用多 tap delay 和左右声道交替制造空间感。手册里要明确它和画面只是风格同步，不共享精确状态；但作为“同一 shader 同时生成视觉和声音”的教材非常重要。

### 质量审计记录

审计结论：这是分层 2D 工业剪影动画与程序工业音景组合案例，源码没有明确统一许可证。它应放在 composition.style-illustration / parallax silhouette，同时和 systems.audio-interaction 的 sound-pass 节点交叉引用。

教学拆解应分视觉和声音：视觉侧用 `plane` 把相机射线投到多个固定深度平面，各 layer 函数用 2D mask 绘制管道、齿轮、人物、机甲和远景工厂，近黑远灰建立 parallax 空间；声音侧 `engine1/nse` 生成机械底噪，`phase/wf2/s` 组织敲击和启动停顿，`echo` 用多 tap delay 与左右声道交替制造工业空间感。它展示的是同一 shader 内并列生成画面和声音。

质量边界：Image 和 Sound 不共享精确状态，只是风格同步；所有物体都是 2D 平面剪影，不能自由改变视角。手册中应把它作为 sound pass 支持和 2D 分层插画的联合验证样本。
