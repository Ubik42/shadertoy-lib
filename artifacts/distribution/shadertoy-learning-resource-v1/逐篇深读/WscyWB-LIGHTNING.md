# LIGHTNING

```yaml
id: WscyWB
name: LIGHTNING
author: alro
source_url: https://www.shadertoy.com/view/WscyWB
local_folder: assets/love-top-1000/000162-WscyWB-LIGHTNING
render_sample: artifacts/render-samples/WscyWB-LIGHTNING.png
deep_status: reviewed_code_local_preview_issue_lightning_cloud
```

## 简介

一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。

## 视觉理解

本地截图接近白屏/过曝，没有稳定显示源码描述中的雷电和云层结构。结合代码看，它依赖 Buffer A 相机状态、噪声纹理、蓝噪声和雷击时间窗口；当前样本标记为本地预览异常，源码按完整逻辑整理。

## 代码理解与教学拆解

### 完整带中文注释源码

完整教学源码位于 [中文注释源码/WscyWB-LIGHTNING](../中文注释源码/WscyWB-LIGHTNING/)。Image 的原始 639 行逻辑完整保留，中文注释标出状态、闪电、云体积和最终合成的函数边界。

| Pass | 完整中文注释源码 |
|---|---|
| Buffer A | [buffer_a.glsl](../中文注释源码/WscyWB-LIGHTNING/buffer_a.glsl) |
| Image | [image.glsl](../中文注释源码/WscyWB-LIGHTNING/image.glsl) |

### Pass 与数据流

| 阶段 | 源码文件 | 作用 | 这里真正保存的状态 |
|---|---|---|---|
| 相机状态表 | `buffer_a.glsl` | 只写前四个 texel，记录鼠标方向、相机位置、分辨率变化和按下状态 | 这是一张跨帧小型状态表，不是把上一帧画面拿来做视觉反馈。 |
| 雷暴主渲染 | `image.glsl` | 生成闪电 SDF/glow、雷云密度、云内闪光、天空与 tone map | 从 Buffer A 取稳定相机；从蓝噪声纹理获得体积采样起点偏移。 |

这条案例的阅读入口是 `Buffer A 的 4 个状态 texel -> Image.mainImage -> getSDF / distanceToScene -> mainRay -> clouds / lightRay`。它属于火焰/闪电分类，是因为“随时间生成并在三维空间传播的发光电弧”是核心；云是让电弧有尺度、遮挡和云内照明的承接介质，而不是分类主体。

### 核心函数与带注释代码

`getSDF(p)` 把每一条闪电当作一根由 fBM 扭曲的 capped cylinder。每条 bolt 先由时间窗口和 hash 决定是否出现，再计算从云底向下的 `progress`，最后用随高度变化的 x/z 偏移弯折圆柱。这里没有把随机折线直接画在屏幕上，所以它能进入 raymarch，也能和云层建立前后关系。

`distanceToScene()` 刻意把 SDF 步长减半，因为扭曲后的圆柱不再是严格距离场：

```glsl
vec3 p = cameraPos + depth * rayDir;
dist = 0.5 * getSDF(p);                 // 保守步进，避免跨过被噪声扭曲的细 bolt
glow += getGlow(dist, 0.01, 0.8) * boltColour;
if (dist < EPSILON) return depth;       // 命中电弧核心
depth += dist;
```

这段同时产出两种信息：`depth` 是几何命中距离，`glow` 是沿视线累积的电光。后者没有深度，因此 `mainImage()` 必须比较云底平面距离 `t` 与云体首个有效样本距离 `d`，再决定把 glow 加在云前还是云后。这个合成顺序是雷电能穿进雷云而不是浮在云贴图前面的关键。

云首先用 AABB 限定可采样范围，`getCloudIntersection()` 给出 ray 在盒内的起止距离。`clouds(p, cloudHeight)` 用上下半球骨架、按高度变化的圆角和 Perlin 噪声得到 anvil cloud 密度；`mainRay()` 只在这个盒内积分：

```glsl
float density = clouds(p, cloudHeight);
float sampleSigmaE = (sigmaS + sigmaA) * density;
float transmittance = exp(-sampleSigmaE * stepS); // 当前小段的 Beer-Lambert 透射
colour += totalTransmittance
    * (luminance - luminance * transmittance) / sampleSigmaE;
totalTransmittance *= transmittance;
```

`totalTransmittance` 是到当前样本为止剩余可见光，`luminance` 不只含太阳光。代码还从 `getSDF()` 保存的 `bolt0/1/2` 位置构造云底局部蓝白光源，并加入随机云心闪光。这样闪电并非独立的亮线，而会把附近云密度染亮。它是视觉近似，不能把它误读为全局光照求解。

蓝噪声与时间序列负责低步数体积积分的稳定性：

```glsl
float blueNoise = texture(iChannel1, fragCoord / 1024.0).r;
offset = fract(blueNoise + float(iFrame % 32) * goldenRatio);
distToStart += stepS * offset;
```

每个像素从不同的采样相位进入云盒，连续帧再轮换相位，条带会变成可接受的噪点。它与 Buffer A 的相机状态分工不同：前者改善体积采样，后者保证交互相机在时间窗口内稳定。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

一个雷暴体积云 shader。它用噪声扭曲的 capped cylinder 表示闪电主干，用 glow raymarch 累积电光，再在 anvil cloud 体积 raymarch 中加入雷击出口点和内部闪光照明。

学习要点：
- 这是事件型体积效果：雷击有时间窗口、推进进度、落点记忆和曝光风险，不能只按静态云 shader 理解。
- 闪电主干用沿高度变化的 fbm 扭曲 capped cylinder，比屏幕折线更容易进入 SDF march 和 3D glow 累积。
- `progress` 控制 bolt 从云层向下推进，接触瞬间半径与 glow 变化决定雷击的爆发感。
- 体积云用 AABB、anvil density、Perlin 噪声、Beer-Lambert、powder term 和 Henyey-Greenstein 组合成雷云。
- 云内闪光来自 bolt exit point 和随机内部光源的局部衰减，是视觉近似，不是真实全局照明。

练习方向：
- 第一阶段实现一条垂直 capped cylinder 闪电，再用高度相关 1D fBM 扭曲 xz 偏移，并输出扭曲前后 SDF 距离。这样能看清闪电主干是可进入 3D march 的形体，不是屏幕空间折线。
- 第二阶段给闪电加入 `progress` 参数，导出雷击前、推进中、接触瞬间三帧，观察事件窗口、半径变粗和 glow 爆发的时序。事件型效果不能只靠随机时间截一张。
- 第三阶段只渲染 bolt glow，不画云。调半径、亮度、步数、距离衰减和曝光，先确认电光本体在空间中可读，再放进雷云。
- 第四阶段单独渲染云密度场，再逐步加入太阳散射、Beer-Lambert 透射、powder term、内部随机闪光和 bolt exit point 局部光。每一层都保存灰度或彩色调试图。
- 第五阶段用蓝噪声和时间 golden-ratio offset 对比 24 步体积采样中的条带、噪点和收敛感；同时调试 AABB 云层边界，确认 raymarch 只在云盒内采样。
- 第六阶段把云和闪电合成，单独开关 bolt exit point 局部光和随机内部光源，观察云内闪光如何让雷击与云体发生视觉关联。
- 第七阶段做禁用 glow、禁用云、固定曝光、自动曝光、固定雷击时间的对照，定位本地白屏/过曝问题来源。
- 第八阶段写清它是事件型体积雷暴案例。预览失败常来自时间窗口、曝光和 Buffer A 状态，而不是算法必然无效；它不是普通静态云 shader。

## 其他信息

### 可复用技巧

- 闪电可以用沿高度变化的 1D fbm 偏移 cylinder，比直接画折线更容易参与 SDF march。
- 体积云内部光源不必真实求全局照明，按 bolt 落点和随机源位置加入局部衰减即可产生闪光感。
- 蓝噪声加时间 golden-ratio offset 能降低低步数体积采样的条带。

### 局限

- 本地预览过曝/白屏，当前样本不能证明最终视觉。
- 雷击是强时间窗口事件，截图时刻和 buffer 初始化都会显著影响能否看到主体。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 pass 反馈、volumetric cloud/lightning 主题和时间窗口事件；需要记录雷击触发、相机状态和体积云链路。
- Pass / 状态结构：Buffer A 在前四个像素保存 mouse、camera position、resolution changed 和 mouse-down，默认相机围绕 `(0,20,0)` 云层。Image 用 `getSDF` 生成最多 3 条噪声扭曲 capped-cylinder bolt，`progress` 控制从云层向下推进，`distanceToScene` 32 步保守 march 并累积 glow。云层用 AABB、anvil cloud density、Perlin noise、`lightRay`、Beer-Lambert、powder term 和 Henyey-Greenstein；`mainRay` 把太阳散射、内部随机闪光、bolt exit point 光源和背景天空合成。
- 资源判断：没有模型资源；依赖 Buffer A 相机状态和 blue-noise texture。没有外部媒体缺口。
- 预览边界：白屏/过曝可能来自雷击时间窗口、曝光、Buffer A 状态或 blue-noise 初始化；需要按固定时间点导出多帧。
- 调试建议：导出雷击前/推进中/接触瞬间三帧，另导出禁用 glow 和禁用云层对照；知识库拆“noise-warped cylinder lightning SDF”“volumetric cloud internal lightning lighting”“time-window event preview strategy”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类可以保留“宇宙与科幻 / 能量场_激光_等离子”，但教学主线应放在“火焰、闪电与能量线”并强关联“云、雾、烟与体积积分”。画面主体是从雷云中劈出的闪电：闪电 SDF/glow 和 anvil cloud 内部照明缺一不可。

技术标签保留“SDF_Raymarching”“体积渲染”“fBM_多层噪声”“Domain Warping”“Bloom_Glow”“蓝噪声/抗锯齿”“多 Pass 管线”“反馈 Buffer”“鼠标”。这里的多 pass 只是相机状态 Buffer A + Image，核心不是历史累积，而是让相机状态稳定地跨帧读取。

教学定位：这条应作为“事件型体积效果”的案例。普通云 shader 只需要稳定积分；这条还要处理雷击的时间窗口、bolt 位置记忆、云内局部光源和截图时刻。前端本地样张白屏时，应提示它是曝光/事件窗口/状态初始化问题，而不是把 shader 误判为纯白抽象图。
