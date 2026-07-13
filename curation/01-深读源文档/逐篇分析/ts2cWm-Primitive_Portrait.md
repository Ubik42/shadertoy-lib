# Primitive Portrait

```yaml
id: ts2cWm
name: Primitive Portrait
author: yx
source_url: https://www.shadertoy.com/view/ts2cWm
local_folder: assets/love-top-1000/000140-ts2cWm-Primitive_Portrait
thumbnail: assets/love-top-1000/000140-ts2cWm-Primitive_Portrait/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码图像”的案例，而不是普通后处理或滤镜。

## 视觉理解

本地缩略图是灰白墙面上的人像剪影，像用一组几何体投影出的肖像。画面不是云天空，也不是普通后处理滤镜；它更接近 Kumi Yamashita 式“物体阴影形成肖像”的程序图形实验。视觉重点是柔和阴影、灰泥墙质感、单色肖像和极简几何物体之间的关系。

原始标签包括：exegfx。

原始描述线索说明它来自 Revision 2020 的 4k Executable Graphics compo。`common.glsl` 里还标明灵感来自 Kumi Yamashita 的 light and shadow 作品，所以知识库应把它归为 executable graphics、primitive shadow portrait、SDF path tracing、temporal accumulation。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 self-feedback buffer + image，复杂度为 medium。`Buffer A` 做低样本路径追踪/时间积累，`Image` 把累积结果转为灰度肖像并叠加暗角、曝光、gamma 和小 logo。

主要技术归类应收敛为：SDF primitives、path traced shadows、temporal accumulation、executable graphics minified scene、procedural portrait、plaster wall texture、postprocess tonemapping。

- GLSL 行数：384
- GLSL 字节数：9100
- 主要函数名：`bokeh`, `getConeSample`, `getSampleBiased`, `hash2`, `mainImage`, `ortho`, `primTransform`, `rotate`, `scene`, `sdDodecahedron`, `sdIcosahedron`, `sdOctahedron`, `sdRect`, `sdf`, `sky`, `trace2`, `trace5`

- bufferReads: 2
- textureSamples: 2
- loops: 5
- noiseMentions: 1
- raymarchMentions: 0
- sdfMentions: 15
- lightingMentions: 2
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

核心链路：

- `buffer_a.glsl` 用 `sdIcosahedron`、`sdOctahedron`、`sdDodecahedron` 定义多面体 SDF；`icosa`、`dodec`、`octah` 三组硬编码数组给出每个几何体的位置、大小和旋转。
- `scene` 同时包含灰泥墙和几何体：墙面距离是 `-p.z`，在接近墙面时采样噪声纹理做轻微凹凸；几何体只在有限边界内求 SDF，减少开销。
- `trace5` 做 sphere tracing 命中，`trace2` 做最多 5 次反弹/采样，把直接光、天光和阴影写入颜色通道。每帧采样会叠加到上一帧 buffer，形成渐进式收敛。
- `mainImage` 读取 Buffer A，用 alpha/sample count 归一化后把 RGB 三个“光源通道”按权重合成灰度，再做暗角、曝光、指数 tonemap、gamma 和黑位提升。
- 鼠标点击时会重置积累，适合调试相机或采样抖动后的收敛效果。

### 教学拆解建议

- 截取收敛前/收敛后的差异，说明 temporal accumulation 对画质的影响。
- 把 primitive 数组和最终肖像区域对照标注，帮助人类学习“几何参数如何变成阴影肖像”。
- 如果后续做 AI 生成参考，应提示模型优先保留“几何投影肖像”机制，而不是只模仿灰度墙面。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。

学习说明：

Primitive Portrait 是一个用少量多面体和路径追踪阴影生成肖像的 executable graphics shader。它的画面看起来像灰泥墙上的人像摄影，但实现方式是把一组 icosahedron/dodecahedron/octahedron SDF 摆放到特定位置，让光照和阴影在墙面上合成肖像。知识库中应把它作为“用几何投影/阴影编码图像”的案例，而不是普通后处理或滤镜。

学习要点：
- 人像不是纹理，也不是后处理滤镜，而是硬编码的 `icosa/dodec/octah` primitive 数组在墙面上投下的阴影组合。
- Buffer A 的 `scene/primTransform/sdf` 把多面体摆放到墙前，墙面本身只是极简平面加微弱灰泥纹理。
- `trace5/trace2` 组织短程 sphere tracing、路径采样和阴影贡献，每帧低样本，再通过 feedback buffer 渐进收敛。
- RGB 通道可暂存不同光照方向或采样类别，Image pass 再按权重合成单色肖像，说明中间通道不一定对应最终颜色。
- 这篇适合学习“把目标图像转译成几何参数”的 executable graphics 思路，不适合当通用照片转几何算法。

练习方向：
- 先只显示墙面和一个多面体遮挡物，观察阴影如何投到墙上，并调节光源大小、物体到墙距离和墙面灰泥噪声。这个最小实验要建立“几何遮挡 -> 墙面图像”的基本关系。
- 给 `icosa/dodec/octah` 数组画编号调试图，对照最终肖像区域理解每组 primitive 的贡献。可以把单个 primitive 开关显示，帮助学习者看到硬编码数组其实就是肖像数据。
- 输出收敛第 1、8、64、256 帧，说明 temporal accumulation 如何把噪声阴影变成柔和肖像。练习时记录鼠标点击或相机改变后为什么必须重置积累。
- 单独显示 RGB 中间通道，再展示 Image pass 灰度合成权重。重点理解 RGB 在 Buffer A 中是采样/光照类别的临时容器，不等于最终彩色画面。
- 用 5 到 10 个自定义 primitive 做一个简单字母/图标阴影，复用“几何投影编码图像”的结构。这个小练习比直接复刻人像更可控，能说明换图像需要重新布置几何。
- 做一版 primitive 数量扫描。分别用少量、中等、完整几何数量观察肖像识别度、噪声和渲染成本。这个实验能说明 executable graphics 里的“数据”就是参数数组和采样预算。
- 分析墙面材质贡献。关闭灰泥噪声、暗角、曝光和 gamma，只看纯阴影，再逐层叠回最终画面。这样能分清肖像编码来自几何阴影，摄影质感来自后期和墙面。
- 做一个工程边界说明：它不是照片转几何的通用算法，也不是贴图投影。复用时应学习“目标图像转译为 primitive 参数”的思路，而不是期待替换一张输入图就生成新肖像。

## 其他信息

### 可复用技巧

- 用少量 SDF primitive 的位置/旋转/大小数组编码复杂视觉目标，比直接画图更适合 4k/exegfx 场景。
- 把多个光照方向或采样类别暂存在 RGB 通道，最终 pass 再按权重合成目标单色画面。
- Buffer feedback 可用于渐进式 path tracing：每帧只加一个有抖动的低成本样本，长时间积累后得到柔和阴影。
- 墙面只需要非常弱的纹理扰动，就能让纯灰背景获得真实材料感。
- 最终灰度合成、暗角和黑位提升对“墙面肖像”观感很关键，可作为类似视觉的后处理模板。

### 局限

- 它强依赖硬编码的 primitive 布局，换一个肖像就需要重新优化几何体参数，不能直接泛化成通用图像转换器。
- 画面需要时间积累；低帧数或刚重置时会有采样噪声。
- 视觉效果来自光影错觉，复用时要同时控制几何体、相机、墙面位置和光源方向。

### 二次复查记录

这篇应放在“用几何和光影编码图像”的章节。它不是把一张人像纹理贴到墙上，也不是做灰度后处理，而是用一组硬编码的 icosahedron、dodecahedron 和 octahedron 作为遮挡物，让它们在墙面上的阴影组合成肖像。教学重点是：图像可以被转写成一组 primitive 的位置、尺度、旋转和采样权重，这正是 executable graphics 里很有价值的思路。

Buffer A 的 `scene()` 同时包含墙面和多面体阵列。墙面是 `-p.z` 这类极简距离场，并在靠近表面时用纹理噪声做灰泥起伏；多面体由 `primTransform()` 把世界点变换到每个 primitive 的局部坐标，再调用 `sdIcosahedron()`、`sdDodecahedron()`、`sdOctahedron()` 求距离。primitive 数组本身就是“肖像数据”，它不像通用图像算法，而像人工/优化后的光影装置参数。

`trace5()` 做短程 sphere tracing，`trace2()` 则组织路径采样和阴影贡献。它每帧只取较低样本，通过上一帧 Buffer A 累积逐步收敛，Image pass 再按 sample count 归一化，把 RGB 三个中间光照通道合成最终灰度。这里很适合讲 temporal accumulation：单帧的阴影会有噪声，但随着帧数增加，墙面上的肖像才变得柔和稳定。

它的独特亮点是“图像不像图像数据，而像几何布置”。如果要复用这种思路，应该先保留三层关系：墙面材质要足够朴素，primitive 只负责投影轮廓，最终调色把所有复杂度收束成单色肖像。局限也同样明确：换一张人脸不是替换纹理，而是重新求一组遮挡物布局；所以它更适合作为程序艺术/4k 场景的结构参考，而不是通用肖像生成器。

### 质量审计记录

审计结论：这是用几何遮挡和路径追踪阴影编码肖像的 executable graphics 案例，源码授权需要单独确认。它应放在 composition.performance-codegolf / primitive shadow portrait 节点，并与 SDF primitive、temporal accumulation、程序艺术编码章节交叉引用。

教学拆解应强调“数据在哪里”：人像不是纹理，而是硬编码的 `icosa/dodec/octah` primitive 数组；Buffer A 的 `scene/primTransform/sdf` 把这些几何体放到墙面前，短程 path tracing 让它们投下柔和阴影，并把低样本结果累积到反馈 buffer。Image pass 再按样本数归一化，把 RGB 中间光照通道合成灰度肖像，加暗角、曝光和 gamma。

质量边界：它不是通用照片转几何算法，换肖像需要重新优化 primitive 布局；低帧时噪声明显，必须解释时间积累。手册中应把它作为“把图像目标转译成几何参数”的结构范例，而不是可复用素材。
