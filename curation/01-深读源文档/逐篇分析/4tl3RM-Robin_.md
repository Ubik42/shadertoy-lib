# Robin

```yaml
id: 4tl3RM
name: Robin
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4tl3RM
local_folder: assets/love-top-1000/000254-4tl3RM-Robin_
render_sample: artifacts/render-samples/4tl3RM-Robin_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

## 视觉理解

截图是一只程序化建模的知更鸟站在木桩上，灰色身体、橙色胸口、张开的嘴和柔和背景都很清楚。画面有体积感、软阴影和环境光，像一个小型 raymarched 角色场景，而不是 2D 图标。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 用 SDF 拼出完整场景。`Map` 中组合了球体、圆柱、线段、圆角盒和 smooth min：身体、头、翅膀、尾巴、鸟嘴、腿、脚趾和木桩都是距离场组件。`Colour` 根据命中的部位给不同材质色，`DoLighting` 叠加太阳光、cubemap 环境光、specular 和阴影。

`Scene` 使用 raymarch 和逐步 alpha 累积来获得柔和边缘。Sound pass 也不是占位：`TweetVolume` 和 `Tweet` 合成多段鸣叫，`mainSound` 再混入背景声，让这个 shader 同时包含画面和声音的完整小场景。

### 教学拆解建议

- 教学书中放入“procedural character scene”章节，和纯几何 SDF、纯 Sound pass 分开讲。
- 可补“动画状态如何同时驱动 SDF 造型和声音包络”的示意。
- 前端标签建议补 sdf-character、sound-pass-scene、soft-sphere-tracing、noncommercial-license。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：音频、鼠标、键盘与交互控制、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

学习要点：
- 小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。
- 材质色可由 Map 返回的对象 id/部位信息驱动，不需要纹理。
- 简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。
- Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

练习方向：
- 第一阶段搭小鸟部件 SDF。用 sphere、segment、round box、cylinder 和 smooth min 做身体、头、翅膀、鸟嘴、腿、脚趾和木桩，并让 `Map` 返回距离与部件 ID。
- 第二阶段做材质 ID 调试。为每个部件输出纯色调试图，确认红胸、羽毛、鸟嘴、眼睛、腿和木桩的 ID 稳定，再切换到真实配色和简单漫反射。
- 第三阶段拆角色比例：身体椭球、头部大小、翅膀位置、腿长度和脚趾角度分别调试。SDF 小角色的可爱感来自比例和轮廓，不只是 smooth min。
- 第四阶段加入局部角色动画。给胸口鼓起、点头、张嘴、跳跃等动作绑定局部坐标变换或 primitive 参数，理解 SDF 角色动画通常不是骨骼网格驱动。
- 第五阶段联动 Sound pass。用同一个张嘴/鸣叫包络驱动图像里的嘴部开合和 Sound pass 中的 `Tweet` 节奏，输出波形/debug 值确认声音与表演同步。
- 第六阶段实现柔边命中栈。记录多个近表面 alpha/距离样本，再逐个求法线、材质和光照，对比一次命中的硬边、柔边 sphere tracing 和后处理 AA。
- 第七阶段补完整微场景。加入 cubemap 环境光、太阳光、阴影、木桩、雪地/背景和后期调色，观察环境光如何让简单 primitive 角色变得有体积。
- 第八阶段标注学习边界：它是手调 SDF 小鸟场景和 sound pass 联动案例，不是通用动物生成器；源码 CC BY-NC-SA，前端展示应标出音频支持。

### 学习拆解与前端展示补充

- 增加 SDF character part inspector。分部件显示身体、头、翅膀、尾巴、鸟嘴、眼睛、腿、脚趾、木桩的 primitive、smooth min 和 Map 返回的部位 ID。
- 做 animation-state debugger。显示 `animParts`、胸口鼓起、头部倾斜、点头、张嘴、跳跃、转身和局部坐标变换，说明 SDF 角色动画不是骨骼蒙皮。
- 建 soft-sphere-tracing panel。对比一次命中硬边、柔边命中栈、最多 8 次 alpha/距离记录、重新求法线/材质/光照和最终 AA/景深感。
- 做 image-sound sync lab。显示 `TweetVolume`、嘴部开合、Tweet phrase、warble、背景风噪、左右声道应答鸟叫和 Sound pass 支持状态。
- 前端展示建议：提供 part-ID toggles、primitive breakdown、animation envelope graph、soft-hit stack viewer、lighting/cubemap controls、sound waveform monitor、CC BY-NC-SA badge 和“SDF 小鸟微场景含程序音频非通用动物生成器”提示。

## 其他信息

### 可复用技巧

- 小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。
- 材质色可由 `Map` 返回的对象 id/部位信息驱动，不需要纹理。
- 简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。
- Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

### 局限

- 源码标注 CC BY-NC-SA 3.0。
- 模型是手调 SDF 结构，扩展到其他姿态或动画需要大量重新建模。
- 声音合成和画面共享部分函数，移植时要注意 pass 之间的依赖。

### 二次复查记录

Robin 是这批里很适合放入“完整小场景”章节的例子：它不是单个 SDF 物体，而是角色建模、材质分区、环境光、柔边 sphere tracing、动画状态和 Sound pass 合成同时成立的作品。学习价值不只在知更鸟造型，而在于它展示了 Shadertoy 如何把视觉和声音做成一个有情绪的微型场景。

图像侧的 `Map` 用 `Sphere`、`RoundBox`、`Cylinder`、`Segment` 和 `sMin` 组合身体、头、翅膀、尾巴、鸟嘴、眼睛、腿、脚趾与木桩。`animParts` 和 `body` 是全局动画状态：胸口鼓起、头部倾斜、点头、张嘴、跳跃和转身都在距离函数采样前修改局部坐标。它说明 SDF 角色动画往往不是骨骼动画，而是“局部坐标变换 + primitive 参数变化”。

渲染侧最值得讲的是柔边命中。`Scene` 不是简单命中一次就返回，而是把随距离增大的 `SphereRadius(t)` 当成相机发出的采样球，记录最多 8 次 alpha 与距离栈；之后再逐个栈元素重新求法线、材质和光照。这是一种用 sphere tracing 做近似景深/柔边/抗锯齿的思路。`Colour` 根据部位距离混合羽毛、红胸、鸟嘴、眼睛、木桩和腿部颜色；`DoLighting` 加太阳光、cubemap 环境光、阴影和 specular。

Sound pass 也有独立学习价值。`TweetVolume` 用 `NoiseSlope` 和高频正弦控制鸣叫包络，`Tweet` 按三种 phrase 生成不同音高运动和 warble，`mainSound` 再叠加 FBM 树叶风噪以及左右声道延迟的应答鸟叫。图像中的 `animParts.w` 也调用同类 `TweetVolume` 控制张嘴，因此声音和表演在节奏上是相互呼应的。

复用时应把它当作 SDF 角色场景参考，而不是通用动物生成器。它的造型高度手调，改成其他鸟或其他姿态成本较高；源码是 CC BY-NC-SA 3.0，商业复用和再分发需要遵守非商业与相同方式共享条款。

### 质量审计记录

审计结论：这篇应归入 SDF 程序角色小场景，同时也是 sound pass 与图像表演联动的代表。它不是单个鸟模型展示，而是把角色造型、姿态动画、柔边 sphere tracing、cubemap 环境光和程序鸟鸣组合成完整微场景。

教学手册里建议把图像侧拆成“primitive 组合建模、局部坐标动画、材质分区、柔边命中栈、环境光与后期”五段。`animParts.w = TweetVolume(gTime)*.8+.02` 同时影响张嘴，Sound pass 里的 `TweetVolume` 和 `Tweet` 生成鸣叫包络与高频音高运动，这一点能说明视觉动画和声音节奏可以共享同一套状态逻辑。

质量边界：源码 CC BY-NC-SA 3.0，且依赖 cubemap/texture 与 sound pass；前端展示应标出 sound 支持。它适合作为 SDF 角色场景学习参考，不适合当通用动物生成器，因为造型和姿态都高度手调。
