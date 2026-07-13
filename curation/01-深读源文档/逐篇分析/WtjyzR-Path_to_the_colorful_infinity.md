# Path to the colorful infinity

```yaml
id: WtjyzR
name: Path to the colorful infinity
author: benoitM
source_url: https://www.shadertoy.com/view/WtjyzR
local_folder: assets/love-top-1000/000165-WtjyzR-Path_to_the_colorful_infinity
render_sample: artifacts/render-samples/WtjyzR-Path_to_the_colorful_infinity.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个缩放层按时间推进叠加，形成通向无限的彩色路径。

## 视觉理解

截图是柔和的粉紫、蓝色云状分形层，像穿过彩色雾状海绵结构。画面没有硬边几何，重点是层层推进和色彩渐变。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，代码很短。`tex(vec3 p)` 把输入点扩展为 `vec4 o`，其中 w 受时间正弦影响；`dec` 是随时间轻微变化的 4D 偏移。循环 `ITER=23` 次执行 `o.xzyw = abs(o/dot(o,o)-dec)`，这是典型的反演/折叠分形迭代，输出 `o` 的 xyz 作为颜色信号。

主函数把屏幕坐标归一化后循环 `NUM_LAYERS=16` 层。每层的深度 `d=fract(i+t)` 随时间推进，scale 从 5 到 0.5 变化，fade 用 `d*smoothstep(1,.9,d)` 控制层出现/消失。每层调用 `tex(vec3(uv*s,i*4.))`，把不同 z 切片叠到同一画面，最后按层数平均、偏紫色放大、平方根 gamma。

### 教学拆解建议

- 标签建议：fractal inversion、4D fold、layer compositing、pseudo flight、abstract texture、non-raymarch depth。
- 手册中建议和 Mandelbox/体积分形 raymarch 区分，强调本条是层叠切片。
- 可补充参数实验：`NUM_LAYERS` 提高会更密，但成本和糊感也会增加。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、星空、星云、行星与宇宙尺度。难度 2，定位：案例样本。

学习说明：

一个极简分形层叠飞行 shader。它用 4D 反演折叠函数生成彩色纹理，再把多个缩放层按时间推进叠加，形成通向无限的彩色路径。

学习要点：
- 这篇不是体积 raymarch，而是“分形纹理函数 + 多层缩放切片”的伪飞行合成。
- `tex(vec3 p)` 内部的 `abs(o/dot(o,o)-dec)` 是 4D 反演折叠，输出的是颜色信号，不是可求交表面。
- `NUM_LAYERS=16` 用不同 scale 和 z 切片叠加空间密度，`fract(i+t)` 让每层循环推进并首尾衔接。
- `fade = d*smoothstep(...)` 负责层的出现/消失，避免简单缩放叠加产生跳变。
- 平方根校正和偏紫色放大负责柔和雾光；没有遮挡、法线或命中深度时，调色承担了很大空间感。

练习方向：
- 先写一个只返回 RGB 的 4D inversion fold 纹理函数，把 z/w 切片固定住，观察 `ITER` 从 4、8、16、23 增加时细节如何变密。这个阶段不要做飞行镜头，只研究 `p = abs(p)/dot(p,p) - dec` 这类折叠如何把局部空间反复拉伸、翻转并映射成彩色纹理。
- 单独调 `dec` 和 w 的时间扰动，记录偏移量如何改变分形纹理的稳定性、对称感和颜色层次。`dec` 可以理解成折叠之后的偏置中心，w 切片则像是在 4D 纹理体里换一层样本。二者变化太快会产生漂亮但不稳定的花纹，变化太慢则更像静态壁纸。
- 保留一层切片，逐步增加到 4、8、16 层，分别输出每层 scale、颜色贡献和 fade。这个 shader 的“无限彩色通道”主要来自多层 z 切片叠加，而不是沿光线寻找实体表面；层数越多，画面越有隧道密度，也越容易变糊和过曝。
- 把 `fract(i+t)`、scale、fade 分别可视化成灰度图，确认伪深度循环来自层级合成。`fract(i+t)` 让每层在时间上循环进入和离开，scale 负责近大远小的空间错觉，fade 负责隐藏循环接缝。读懂这三个量，就能把它改成星门、能量管道或抽象飞行背景。
- 试做一个真正 raymarch 版本：沿视线多次采样同一个 `tex`，用距离或密度累积颜色，再和原版层叠切片比较。对比重点不是谁更好看，而是遮挡关系、采样成本、时间连续性和空间可信度。原版优势是低成本、强节奏、容易循环；真实 raymarch 优势是空间一致性更强，但需要处理步长、透明度和噪声闪烁。
- 增加 4D fold inspector。显示每次 `abs(o/dot(o,o)-dec)` 迭代后的长度、颜色向量和局部变化，帮助区分反演折叠纹理与距离估计分形。
- 做层贡献条带。16 层分别输出 scale、z slice、fade、颜色贡献和最终混合前后差值，解释“通向无限”来自循环层叠。
- 建时间循环诊断。标出 `fract(i+t)` 在接缝附近的层淡入/淡出，确保前后循环不会突然跳变。
- 做真实 raymarch 反例/对照。使用同一个 `tex` 采样密度积分，展示成本、遮挡和连续性差异，强化本例不是体积云或 SDF。
- 前端展示建议：提供 fold iteration viewer、layer stack scrubber、time-loop seam check、raymarch comparison、palette/gamma controls 和“伪飞行层叠”标签。

## 其他信息

### 可复用技巧

- 低成本飞行感可以由多层 2D/3D 切片缩放叠加实现，不一定需要真正 raymarch。
- `abs(p/dot(p,p)-offset)` 这种反演折叠能用很短代码产生丰富分形纹理。
- 分层时用 `fract(i+t)` 控制深度循环，可以自然实现首尾连续推进。

### 局限

- 没有明确几何深度和遮挡，画面更接近抽象分形贴片。
- 参数很少，风格调整主要靠迭代偏移和色彩缩放。

### 二次复查记录

这条应放进“分形纹理、层叠切片与伪飞行”章节。它的核心不是 raymarch，而是 `tex(vec3 p)` 里的 4D 反演折叠：`o.xzyw = abs(o/dot(o,o)-dec)` 迭代 23 次，把一个输入点变成丰富的彩色分形信号。

飞行感来自层叠，而不是真实相机穿越体积。主函数按 `NUM_LAYERS=16` 取多层缩放切片，用 `fract(i+t)` 让层深循环推进，用 `smoothstep` 控制层的出现和淡出，再把不同 z 切片平均叠加。最终的平方根校正和偏紫色放大负责柔和的发光质感。

教学上它适合说明“空间感可以由时间循环的多层 2D/3D 切片制造”。它比体积 raymarch 便宜、代码短、节奏连续，但没有真实遮挡和几何命中点；学习者应把它归为抽象分形合成，而不是云、雾或隧道 SDF。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的抽象分形层叠案例。它用 4D inversion/fold 函数生成颜色信号，再用多层缩放切片制造伪飞行，代码短但非常适合讲“非 raymarch 的空间感”。

教学拆解应把 `tex(vec3 p)` 和主函数分开：前者执行 `abs(o/dot(o,o)-dec)` 的 4D 折叠迭代，后者用 `NUM_LAYERS`、`fract(i+t)`、scale 和 fade 把多个 z 切片叠成前进感。`ITER` 决定纹理复杂度，`NUM_LAYERS` 决定空间密度和成本。

质量边界：没有真实遮挡、命中表面或体积积分，画面深度来自层级合成。它应与 Mandelbox、体积分形 raymarch 和云雾案例分开，作为抽象纹理/伪空间案例讲解。
