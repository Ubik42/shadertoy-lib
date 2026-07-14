# Jump Flooding

```yaml
id: 4syGWK
name: Jump Flooding
author: paniq
source_url: https://www.shadertoy.com/view/4syGWK
local_folder: assets/love-top-1000/000144-4syGWK-Jump_Flooding
thumbnail: assets/love-top-1000/000144-4syGWK-Jump_Flooding/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_jfa_distance_transform
```

## 简介

Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图像 SDF 预计算和 shader feedback buffer 的算法结构。

## 视觉理解

Jump Flooding 是一个 Jump Flooding Algorithm 距离变换可视化。缩略图中白色像素猫轮廓作为种子/边界，外部是彩虹同心距离场，左侧还可以显示最近点方向梯度。它不是 3D 几何场景，而是一个 2D image-to-distance-field 的算法演示。

原始标签包括：jump, flooding, jfa。

原始描述线索：作者说明它演示使用 Jump Flooding 做图像 distance transform，也适合观察 SDF ground truth；拖动鼠标可以看 gradient / distance information。

## 代码理解与教学拆解

### 完整带中文注释源码

完整教学源码已迁移到 [中文注释源码/4syGWK-Jump_Flooding](../中文注释源码/4syGWK-Jump_Flooding/)。

| Pass | 完整中文注释源码 |
|---|---|
| Buffer A | [buffer_a.glsl](../中文注释源码/4syGWK-Jump_Flooding/buffer_a.glsl) |
| Buffer B | [buffer_b.glsl](../中文注释源码/4syGWK-Jump_Flooding/buffer_b.glsl) |
| Image | [image.glsl](../中文注释源码/4syGWK-Jump_Flooding/image.glsl) |

### 当前代码阅读

代码结构为 Buf A + Buf B + Image，复杂度 medium。Buf A 是核心 JFA 迭代 buffer，自读上一帧；Buf B 根据当前演示阶段保存某一步快照；Image 把最近种子坐标转换成方向或距离颜色。

主要技术归类为：jump flooding algorithm、distance transform、2D SDF ground truth、self-feedback buffer、nearest seed propagation、gradient visualization、distance ring visualization。

- GLSL 行数：132
- GLSL 字节数：3693
- 主要函数名：`load0`, `load1`, `store`, `mainImage`

- bufferReads: 0
- textureSamples: 6
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:texture /media/a/cbcbb5a6cfb55c36f8f021fbb0e3f69ac96339a39fa85cd96f2017a2192821b5.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |

核心链路：

- Buf A 每 13 帧循环一次，`iter = mod(iFrame,13)`。
- 当 `iter < 0.5` 时，Buf A 从输入 sprite atlas 取当前帧图像，亮度低于阈值的像素写入自己的 `fragCoord`，其他像素写零。这个 buffer 存的是“最近种子像素坐标”。
- 后续 12 步中，Buf A 计算 `stepwidth = 2^(11-level)`，在当前像素周围 3x3、间距为 stepwidth 的候选点读取上一轮 nearest coordinate。
- 每个像素选择距离自己最近的非零种子坐标写回，完成从大步长到小步长的 nearest seed propagation。
- Buf B 的作用是演示快照：根据 `frame = mod(iTime,15)`，在指定 JFA iter 到来时复制 Buf A，否则保持上一张快照。
- Image 从 Buf B 读取 nearest seed 坐标，计算当前像素到最近点的方向 `normalize(uv-p)` 和距离 `d`。
- 前 12 秒/阶段显示 nearest coordinate 调试色；后续阶段用鼠标 x 作为左右分隔：一侧显示方向梯度，另一侧显示彩虹距离环和白色零距离轮廓。

### 教学拆解建议

- 可作为 SDF ground truth、distance transform、多 pass 反馈 的核心算法样本。
- AI 调用时适合提炼成“输入 mask -> seed coords -> JFA propagation -> distance visualization”流程。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

Jump Flooding 是一个多 buffer 的 2D 距离场生成演示。它把输入像素图中的轮廓点初始化为种子坐标，再通过 12 轮 3x3 大步长传播快速得到每个像素的最近种子点，最终可视化为方向场或彩虹距离场。适合学习 JFA、图像 SDF 预计算和 shader feedback buffer 的算法结构。

学习要点：
- 距离变换 buffer 不必直接存距离，存最近种子坐标更容易后续算方向、距离和轮廓。
- JFA 的步长从大到小指数递减，少量 pass/帧就能覆盖大分辨率。
- 用第二个 buffer 保存某一步快照，适合做算法教学动画。
- Image pass 只负责展示，可在同一最近点数据上切换梯度、距离环、边界等多种可视化。

练习方向：
- 第一阶段先准备输入 mask。用简单文字、圆形或手绘轮廓生成种子像素，Buffer A 首帧把种子写成自己的 `fragCoord`，非种子写零；强调 buffer 存的是最近种子坐标，不是距离。
- 第二阶段实现指数递减步长。按 `stepwidth = 2^(11-level)` 或按分辨率推导步长，每轮在 3x3 候选点中选择距离当前像素最近的非零 seed；输出当前 stepwidth、候选 seed 和选中 seed。
- 第三阶段做传播过程动画。用 Buffer B 冻结某一轮传播快照，展示从大步长到小步长的最近点扩散过程；不要只看最终结果，否则很难理解 jump flooding 的名字。
- 第四阶段从 seed 坐标派生可视化。Image pass 用最近 seed 计算方向场、距离彩虹环、零距离白色边界、Voronoi cell id 和左右分屏对照；同一份 nearest-seed field 可以支持多种显示。
- 第五阶段比较 JFA 与严格 EDT。用小分辨率 CPU/手写严格距离结果做对照，标出误差区域、边界错位和斜线轮廓误差；明确 JFA 是近似最近点传播。
- 第六阶段测试帧序和重置。改变初始化帧、step level、feedback 重置和分辨率，记录未迭代完成、历史污染和 seed 坐标错位的典型错误。
- 第七阶段迁移用途。把输出距离场用于描边、发光、膨胀/腐蚀、2D 阴影和碰撞近似；理解它是图像 SDF 预计算基础算法，而不是最终视觉特效。
- 最后固化标准流程：输入 mask -> seed coords -> JFA propagation -> distance/gradient visualization。前端展示应能看中间轮次和最终距离。

### 学习拆解与前端展示补充

- 增加 seed-coordinate buffer viewer。显示输入 mask、首帧种子坐标、非种子零值、当前像素保存的 nearest seed 和是否已初始化。
- 做 JFA iteration stepper。逐轮展示 `stepwidth`、3x3 候选点、候选 seed 坐标、距离比较、选中 seed 和 12 轮传播进度。
- 建 Buffer B snapshot 面板。显示冻结的某一轮 Buffer A、当前演示阶段、nearest-seed field、方向场、彩虹距离环和边界轮廓。
- 做近似误差对照。比较 JFA 与小分辨率严格 EDT、误差热力图、斜边/尖角错误、帧序未完成和历史污染样例。
- 前端展示建议：提供 mask-to-seed initialization viewer、JFA step-by-step propagation、snapshot iteration slider、distance/gradient visualization toggles、EDT error compare 和“最近种子场算法演示非普通视觉特效”提示。

## 其他信息

### 可复用技巧

- 距离变换 buffer 不必直接存距离，存最近种子坐标更容易后续算方向、距离和轮廓。
- JFA 的步长从大到小指数递减，少量 pass/帧就能覆盖大分辨率。
- 用第二个 buffer 保存某一步快照，适合做算法教学动画。
- Image pass 只负责展示，可在同一最近点数据上切换梯度、距离环、边界等多种可视化。

### 局限

- JFA 是近似最近点传播，不等同严格 EDT；对某些几何可能有局部误差。
- 算法依赖帧序和 feedback buffer，静态截图要等迭代稳定。
- 当前 demo 使用输入 sprite atlas，不是通用 UI 工具；换图需要改输入资源或初始化逻辑。

### 二次复查记录

这条应放在“shader 里的算法与数据流”章节，而不是普通视觉特效章节。它的核心教学价值是把 Jump Flooding Algorithm 拆成可观察的 buffer 状态：Buffer A 不存最终距离，而是存“当前像素认为最近的种子坐标”；每 13 帧循环一次，第一帧从输入图初始化种子，后续 12 轮以 `2^(11-level)` 的大到小步长检查 3x3 邻居，把最近种子坐标传播到整张图。

Buffer B 的作用也很重要，它不是算法必需，而是教学演示必需：根据当前时间抓取某一轮 Buffer A 快照，让 Image pass 可以稳定展示某个迭代阶段。Image 再从最近种子坐标计算 `normalize(uv-p)` 和距离 `d`，所以同一份 JFA 数据既能显示方向场，也能显示彩虹距离环和边界。这个结构非常适合讲“中间数据比最终颜色更重要”：颜色只是调试视图，核心资产是最近点场。

学习者需要注意 JFA 是近似距离变换，适合实时和教学，不等同严格欧氏距离变换。它依赖反馈 buffer 和帧序，截图或本地 viewer 必须等待迭代完成。可迁移用途包括字体/图标 SDF 预计算、2D mask 边界距离、UI 外发光、流场初始化等。手册中应把它作为“mask -> seed coords -> jump propagation -> distance/gradient visualization”的标准流程页。

### 质量审计记录

审计结论：这是 Jump Flooding Algorithm 的 2D 距离变换可视化案例，源码没有明确统一许可证。它应放在 shader 算法/数据流章节，而不是视觉特效章节。

教学拆解应按 buffer 状态讲：Buffer A 首帧从输入 mask 初始化种子坐标，后续以指数递减步长在 3x3 邻域传播“最近种子坐标”；Buffer B 用来冻结某一轮迭代快照，方便教学；Image 从最近点坐标计算距离、方向场、彩虹距离环和边界。核心资产是 nearest-seed field，不是最终颜色。

质量边界：JFA 是近似距离变换，不等同严格 EDT；依赖 feedback 帧序，截图需等待迭代完成。手册中应固化为 “mask -> seed coords -> jump propagation -> distance/gradient visualization” 标准流程。
