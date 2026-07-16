# Rainy London

```yaml
id: XdSGDc
name: Rainy London
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XdSGDc
local_folder: assets/love-top-1000/000124-XdSGDc-Rainy_London
thumbnail: assets/love-top-1000/000124-XdSGDc-Rainy_London/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

## 视觉理解

这是一个单 pass 雨夜伦敦街景，核心是手写 SDF 城市模型、投影纹理、湿地二次反射、雨幕拾光和多光源叠加。它应归入 rainy urban SDF scene / 大型场景组织，而不是太空、云体积或抽象图案。

原始标签包括：3d, raymarch, rain, rainylondon, soundcloud, raining。

原始描述线索：Thanks to P_Malin for doing the model locations. I've re-used quite a lot of that code to start this, and added some furniture. Uses rain sheets that catch the light sources, note the orange rain when near the bollard. Plus distance blurring of texture.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::选择性材质门控的低预算二次反射

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标状态：四维输入；z>0 表示按下并开启命中点网格调试
    投影街景图：iChannel0，mipmap+repeat 的 RGB 纹理；同时用作开场原图
    雨纹噪声图：iChannel3，mipmap+repeat 的 RGBA 纹理
    外部雨夜音乐流：iChannel1，线性过滤且 clamp；GLSL 从未读取

输出
    最终颜色：RGBA，显示空间；雨景合成先钳制到 0..1，再经过网格与开场图混合，A=1

核心数据
    主射线：记录<世界空间起点, 单位方向>；原始方向另存给雨幕
    街景场值：带符号近似距离，世界单位；混合非严格盒距离、负尺寸与平滑并集
    主命中点：三维位置，世界空间；追踪不返回有效标志，预算耗尽或超距结果也继续使用
    投影UV：二维纹理坐标，由世界位置直接透视投影；模糊 texel 尺寸错误借用 iChannel3 分辨率
    灯光表：11 条当前像素内重复初始化的记录<世界位置, 锐度, RGB颜色>

顶层流程
    [1] 街景查询器 = f查询固定伦敦街景距离；组合地面、建筑壳、街具、车辆与路面
    [2] 追踪器 = f在街景场中推进射线；最多50步，场值<=0.01或行程>=150停止，但不返回有效命中状态
    [3] 表面投影器 = f按世界位置读取九点投影图；远处向正 x/y 单侧扩散
    [4] 灯光表 = f初始化十一盏固定灯；每盏同时服务视线辉光、表面照明和雨幕拾光
    相机位置, 主射线 = f建立摆动且上下颠簸的街景相机(当前像素, 屏幕尺寸, 时间, 观察目标=(-1,颠簸高度,25))
    原始方向 = 主射线.方向
    主行程 = f在街景场中推进射线(主射线)
    主命中点 = 主射线.起点 + 主行程*主射线.方向
    主颜色, 主法线 = f渲染投影贴图与十一灯(主射线, 主命中点, 投影街景图, 灯光表)
    [5] 如果 主法线.y > 0.3:
        反射射线 = f由湿路法线生成带噪反射射线(主射线, 主命中点, 时间)
        反射行程 = f在街景场中推进射线(反射射线)
        反射点 = 反射射线.起点 + 反射行程*反射射线.方向
        反射颜色, 被覆盖的法线 = f渲染投影贴图与十一灯(反射射线, 反射点, 投影街景图, 灯光表)
        湿度权重 = f由两层地面噪声法线朝向和反射行程计算湿度(主命中点, 主法线, 反射行程)
        主颜色 = mix(主颜色, 反射颜色, 湿度权重)
    [6] 主颜色 = f叠加十二层灯光雨幕(主颜色, 相机位置, 原始方向, 主命中点, 雨纹噪声图, 灯光表, 时间)
    主颜色 = clamp(主颜色, 0, 1)
    [7] 通道事实 = iChannel1音乐流未被读取；视觉没有音频驱动，也没有 Buffer、反馈或上一帧状态
    如果 鼠标.z > 0: 主颜色 = f叠加命中点三维网格调试(主颜色, 主命中点)
    [8] 主颜色 = mix(f读取竖直翻转开场原图(投影街景图, 当前像素), 主颜色, smoothstep(2.25,4,时间))
    最终颜色 = (主颜色, 1)

关键子过程
    函数 f查询固定伦敦街景距离(世界点: 三维位置<世界空间>) -> 带符号近似距离<世界单位>
        候选距离 = 地面平面、两段圆柱建筑壳、bollard圆角盒、fence盒
        候选距离 += cab两段平滑并集、bus、bus shelter、railings、central pavement
        返回逐项最小值；仅 cab 第二体块用半径1.5的平滑最小值

    函数 f在街景场中推进射线(射线: 记录<世界空间起点,单位方向>) -> 标量行程<世界单位>
        行程 = 0.1；局部 hit = false
        最多循环 50 次:
            场值 = f查询固定伦敦街景距离(射线.起点 + 行程*射线.方向)
            如果 场值 <= 0.01 或 行程 >= 150:
                局部 hit = true
                结束循环
            行程 += 场值
        局部 hit 此后从未读取；50步耗尽也直接返回当前行程
        返回行程

    函数 f渲染投影贴图与十一灯(...) -> 记录<RGB颜色,单位法线_世界>
        法线 = f由六次街景查询估计法线(命中点)
        投影UV = 0.5*命中点.xy/命中点.z + (-0.5,-0.62)；投影UV.y = 1-投影UV.y
        模糊间距 = 0.4*sqrt(max(命中点.z-射线.起点.z-20,0))/iChannel3分辨率
        对 y 从0到2，对 x 从0到2: 累加投影街景图(投影UV + (x,y)*模糊间距)
        颜色 = 累加值/9 * 3/pow(命中点.z,0.7)
        对十一盏灯: 累加视线方向辉光与命中点漫反射反平方光照，不发射阴影射线
        返回 (min(颜色,1), 法线)

    函数 f叠加十二层灯光雨幕(...) -> RGB颜色
        雨层距离 = 1
        固定循环 12 层:
            雨层点 = 相机位置 + 原始方向*雨层距离
            如果 雨层点.z < 主命中点.z:
                雨强 = f用两次噪声读取和29次幂生成细雨丝(当前像素, 时间, 雨层距离)
                雨亮 = (0.25,0.25,0.25)
                对十一盏灯: 雨亮 += f计算灯到雨层点的紧邻域贡献()
                主颜色 += 雨亮*雨强
            雨层距离 += 3.5
        返回主颜色
```

### 逻辑梳理

一句话心智模型：先用近似距离场找到固定街景表面，把一张照片投影并用十一灯照亮，再只为朝上的湿路追加反射，最后沿视线铺十二层拾光雨丝。

1. **确认输入与死通道。** 唯一 Image Pass 读取投影街景图、雨纹噪声图、时间和鼠标，并声明一条外部音乐流；GLSL 完全不读取音乐，因此视觉没有音频驱动，也没有反馈状态。投影图既是三维表面材质，也是开场转场原图。
2. **把街具合成近似场。** 世界点分别进入地面、两段建筑圆柱壳、车辆和多组平移旋转盒，取最小值得到街景场值；只有 cab 两个体块平滑融合。负盒尺寸和非严格距离公式表明它是为固定镜头调出的近似场，产出不含对象或材质 ID。
3. **推进但不验证命中。** 主射线从 0.1 单位开始，最多 50 次消费场值并增加行程，在场值不大于 0.01 或行程达到 150 时停止。局部 `hit` 同时把命中与超距记为 true 且从未被消费，预算耗尽也继续输出位置，所以后续拿到的是“最终采样点”而非可靠命中。
4. **投影照片并叠加灯光。** 最终采样点用世界空间 `xy/z` 生成投影 UV，九次纹理读取产生随距离增大的单侧模糊；其 texel 尺寸错误地取自通道 3 分辨率。十一灯再同时输出视线方向辉光和无阴影表面照明，形成主颜色与法线。
5. **只为朝上表面支付反射。** 主法线 y 大于 0.3 时，命中点生成第二条最多 50 步的射线；同一噪声值被重复用于 x/z 扰动，两尺度地面噪声、法线朝向和反射距离共同产生湿度权重。该结果混回主颜色，使路面呈镜面湿亮，删除它仍保留街景、灯和雨。
6. **沿主视线叠加雨幕。** 十二个采样平面从相机前 1 单位开始、间隔 3.5 单位，只有 `雨层点.z < 主命中点.z` 才可见；每层两次噪声采样生成细丝并遍历十一灯拾光。这个 z 比较依赖当前镜头大致朝正 z，不是通用深度遮挡。
7. **完成调试与开场转场。** 鼠标按下时，主命中点生成三维格线覆盖；合成颜色先钳制，再在 2.25 到 4 秒之间从竖直翻转的投影原图过渡到完整雨夜。最终输出闭合了照片、三维场、反射和雨层的数据链。

### 关键算法

**1. 固定街景的手写距离组合。** 地面是 `y+3.2`，建筑用 xz 圆柱及半空间裁切，bollard/cab/bus/shelter/railings/pavement 用平移、Y 旋转后的盒距离。`RoundBox` 的 radius 固定减 0.5，部分尺寸甚至为负，属于为当前镜头调出的近似场；函数只返回标量，不携带对象或材质 ID。

**2. 追踪停止没有有效命中状态。** 循环每轮查询一次，场值小于等于 0.01 或当前距离已到 150 即退出，否则加场值；最多 50 次。`bool hit` 在命中和超距两种情况下都置 true，之后完全未使用。若 50 步耗尽但距离仍小于 150，代码仍把当前位置交给法线和纹理渲染，因此复杂边缘可能出现伪命中。

**3. 世界空间投影纹理与非对称9 tap模糊。** UV 为 `.5*hit.xy/hit.z+offset`，不基于相机局部坐标；9 个偏移是 `(0..2,0..2)` 而非以中心对称。采样对象是 `iChannel0`，但 texel 尺寸除以 `iChannelResolution[3]`，即借用了噪声图分辨率。距离小于 20 时 9 次读取落在同一点，远处则向正 x/y 单侧扩散。

**4. 十一灯同时服务表面和屏幕方向辉光。** 每灯先用 `pow(max(dot(normalize(lightPos-rayOrigin),rayDir),0),power)` 形成极窄视线光斑，再按命中法线与 `2.5/distance²` 加局部照明。没有阴影射线；灯的遮挡关系主要由构图、雨幕和曝光伪装。

**5. 湿地反射是一次有噪镜面追踪。** 这是[选择性材质门控的低预算二次反射](../公共逻辑/选择性材质门控的低预算二次反射.md)的湿路版本：条件仅看 `normal.y>.3`，通过门控后才支付第二条最多 50 步的射线。反射起点等于命中点但追踪从 t=0.1 开始，避免立即自交。`Noise(vHitPos.xz*37+animate)` 被完全相同地调用两次，所以 x/z 扰动相等；混合权重为两尺度噪声的 0.3 次幂、反射距离衰减和朝上法线 smoothstep 的乘积。删掉这段后街景、灯和雨仍在，路面会从湿镜面退成贴图表面。

**6. 雨幕是视线分层而非体积积分。** 12 层固定距离为 `1+3.5*i`；每层用两次 `iChannel3` 读取，取绝对值后 29 次幂与 140 倍增益生成稀疏细丝，再遍历 11 灯按极窄距离核着色。最坏雨纹理读取 24 次、灯评估132次；z 比较只适合当前大致朝 +z 的镜头，不是通用深度遮挡。

**7. 通道与死路径边界。** `iChannel1` musicstream 只存在于 `shader.json`，GLSL 没有 `texture(iChannel1,...)`、频谱或波形读取，因此声音只是播放背景。视觉纹理成本最坏为主 Render 9 + 反射 Render 9 + 雨24 + 开场原图1，共43次；两次 Render 还各遍历11灯。

**8. 开场原图是显式转场资源。** 最后一行在时间 2.25 前完全显示 `iChannel0(q.x,1-q.y)`，2.25..4 秒平滑过渡，之后才完全显示程序合成。它说明同一 JPG 既是开场底图又是命中点投影材质；移除转场不影响三维场景，只改变开头的揭示方式。

### 难点效果怎样形成

雨夜可信度来自互相补偿的低成本层：粗略 SDF 只负责遮挡和轮廓，投影照片补足建筑/路面细节，11 个手工灯位给画面明确色源，湿地二次追踪复制这些亮部，12 层雨幕再把灯色拉到空气中。相机颠簸与远距模糊掩盖了世界投影和近似几何的错位。

删层验证：删除 musicstream 不会改变任何像素；关闭湿地二次追踪后雨丝与所有灯仍在，但地面不再复制远处光源；关闭雨幕后场景仍可读为湿夜街景，空气中的彩色线状颗粒消失；把 3×3 投影采样替换为常量色，SDF 轮廓、反射路径和雨灯逻辑仍运行，但建筑与路面的照片级细节会立即丢失；去掉11灯的视线辉光只保留表面灯光，灯源本身更难定位。

## 其他信息

### 可复用技巧

- `MapToScene()` 将 pavement、bollard、fence、cab、bus shelter 等对象拆成手写 SDF 模块，适合学习街景组织。
- 地面朝上时发二次 raymarch 反射，再用噪声扰动方向，可低成本模拟湿路面。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和标志色光。
- 视角投影 3x3 纹理模糊能给墙面/地面补细节，同时避免近处纹理过硬。
- musicstream 更像雨声背景，不是视觉驱动；场景价值在反射、雨幕和局部灯光。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：356
- GLSL 字节数：11102
- 主要函数名：`GetCameraRay`, `GetCameraRayLookat`, `GetDistanceBox`, `Hash`, `MapToScene`, `Noise`, `Normal`, `Raymarch`, `Render`, `RotateY`, `RoundBox`, `mainImage`, `sMin`

- bufferReads: 0
- textureSamples: 6
- loops: 6
- noiseMentions: 10
- raymarchMentions: 3
- sdfMentions: 0
- lightingMentions: 11
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:musicstream https://soundcloud.com/j_lofi/rainy-night-in-london | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Rainy London 是一个单 pass 雨夜伦敦街景 shader。`MapToScene` 用手写 SDF/box 组合 pavement、bollard、fence、cab、bus、bus shelter 和 railings，`Render` 使用视角投影纹理模糊、多光源、湿地二次反射和 12 层 rain sheets 组成雨夜氛围。musicstream 更像雨声背景，核心学习价值是 SDF 城市模型、湿路反射、雨幕拾光和局部灯光组织。

学习要点：
- `MapToScene` 将 pavement、bollard、fence、cab、bus shelter、railings 等街景对象拆成手写 SDF/box 模块。
- 湿地面通过二次 raymarch 反射和噪声扰动方向获得，不需要多 pass feedback。
- 12 层 rain sheets 沿视线叠加，让雨丝拾取路灯、车灯和 Underground 标志的彩色光。
- 视角投影 3x3 纹理模糊能补墙面/地面细节，同时避免近处纹理过硬。

练习方向：
- 先把 `MapToScene` 里的 pavement、bollard、fence、cab、bus shelter、railings 分别输出调试距离。大型 SDF 城市场景最怕所有物体混在一个 `min` 里看不清来源；逐对象输出能帮学习者确认每个模块的位置、尺度和边界。
- 做材质/对象 ID 调试色，确认街道模型、家具和车辆没有在距离场里互相抢命中。对象 ID 不只是为了上色，也关系到纹理投影、反射、灯光响应和材质粗糙度。复杂街景中，距离命中正确但 ID 错误会导致很隐蔽的材质错乱。
- 实现湿地二次 raymarch 反射，并用噪声扰动反射方向，对比干地、平滑湿地和破碎湿地。干地只依赖局部漫反射，平滑湿地会像镜面，破碎湿地通过噪声扰动反射方向得到雨后路面的斑驳感。这个层是雨夜氛围成立的关键。
- 单独显示 12 层 rain sheets 的累积结果，观察雨丝如何拾取路灯、车灯和 Underground 标志色光。雨幕不是简单白线，而是沿视线多层采样并混入场景灯色；把雨层单独输出，能看清它如何把局部灯光扩散成整幅画面的湿冷空气感。
- 复刻视角投影 3x3 纹理模糊，比较无纹理、硬纹理、距离模糊纹理三种墙面/地面细节。投影纹理能补足手写 SDF 的表面信息，3x3 模糊则避免近处纹理过硬或远处闪烁。它是大型单 pass 场景里常见的“几何简化 + 纹理补细节”策略。
- 标注 musicstream 更像雨声背景而非视觉驱动；缺音频不影响街景 SDF、湿地反射和雨幕光照学习。分类时应把它放在雨夜城市氛围和大型场景组织，而不是音频可视化。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的雨夜伦敦街景，不是太空或星云类效果。核心由 SDF/raymarch 城市模型、投影纹理、湿地反射、雨幕和多光源叠加组成。
- 关键实现：`MapToScene` 用 floor、建筑圆弧、bollard、fence、cab、bus、bus shelter、railings、pavement 等 SDF/box 组合出街道模型；`Raymarch` 最多 50 步求交，`Normal` 用中心差分估算法线，`Render` 做基于视角投影的 3x3 纹理模糊和 11 个灯光贡献。
- 雨与反射：命中地面且法线朝上时会反射二次 raymarch，并用 `Noise` 扰动反射方向模拟湿路面；随后沿原始视线叠加 12 层 rain sheets，使用噪声纹理生成雨丝，并让雨幕拾取路灯、车灯、Underground 标志和 bollard 附近的彩色光。
- 资源与预览：Image pass 需要两张纹理和一个 SoundCloud `musicstream`。源码没有把 musicstream 纳入主要视觉公式，雨声更像背景音；当前本地预览如果缺音频，仍可分析雨幕、灯光和反射主体。
- 学习价值：适合作为“低多边形城市 SDF + 纹理投影 + 雨幕光照”的案例。后续做雨夜街道、车灯湿路、城市橱窗反射时优先索引。

### 质量审计记录

审计结论：这是单 pass 雨夜伦敦街景案例，应放在 composition.large-scene-organization / rainy urban SDF scene 节点。机器初稿中的太空/云/抽象分类应被覆盖；核心是 SDF 城市模型、纹理投影、湿地二次反射、雨幕拾光和多光源叠加。

教学拆解应按场景层级讲：`MapToScene()` 用 box/round box 和若干对象函数组合 pavement、bollard、fence、cab、bus、bus shelter、railings 等街道模型；`Raymarch()` 找首交，`Render()` 使用视角投影 3x3 纹理模糊给墙面/地面补细节，并累积 11 个路灯/车灯贡献。地面朝上时会发二次 raymarch 反射，并用噪声扰动方向模拟湿路面；随后沿视线叠 12 层 rain sheets，让雨丝拾取路灯、车灯、Underground 标志和 bollard 的彩色光。

质量边界：musicstream 更像雨声背景，不是主要视觉驱动；模型和家具高度手写。手册中应把它作为“雨夜城市氛围如何由反射、雨幕和局部灯光组成”的案例。
