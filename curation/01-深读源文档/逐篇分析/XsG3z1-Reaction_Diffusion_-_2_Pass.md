# Reaction Diffusion - 2 Pass

```yaml
id: XsG3z1
name: Reaction Diffusion - 2 Pass
author: Shane
source_url: https://www.shadertoy.com/view/XsG3z1
local_folder: assets/love-top-1000/000186-XsG3z1-Reaction_Diffusion_-_2_Pass
render_sample: artifacts/render-samples/XsG3z1-Reaction_Diffusion_-_2_Pass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。

## 视觉理解

截图是紫红到橙色渐变底上的反应扩散纹理，大片圆形/细胞状结构互相挤压，边缘有浅色高光，局部出现密集条纹。它看起来像显微组织、化学反应膜或流体细胞。

左下角显示 `image:buffer, buffer:buffer`，说明图案来自跨帧反馈，不是一次性噪声。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 是自反馈模拟，Image pass 是显示/着色。Buffer A 中 `blur` 做 3x3 加权模糊，X 通道保存 reaction diffusion 当前值，Y 通道保存模糊后的值。每帧读取上一帧 buffer，加入静态噪声扰动，用模糊场梯度和 `dot(tx(...).xy, vec2(1,-1))` 更新新值。

Image pass 读取 buffer 的模糊/反应值，做反相、导数/偏移采样和颜色映射，强化边缘高光与橙紫渐变。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。

学习要点：
- 将原值和 blurred value 分通道保存，可避免额外 buffer。
- 反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。
- 用模糊场梯度做 bump/高光，可以把二维模拟场变得更有材质感。
- 两 pass 是较低成本的 RD 教学结构，适合和单 pass 近似法对比。

练习方向：
- 第一阶段拆 Buffer A 状态通道。分别显示 `x` 原始反应值和 `y` 的 3x3 加权 blur，确认一个 buffer 内双通道即可保存当前值与扩散值。状态通道要先可视化。
- 第二阶段观察初始化和沉淀。前 10 帧用 hash 噪声初始化，之后进入反馈更新；录制 1 秒、5 秒、10 秒、30 秒状态，理解图案依赖时间积累、初始化和参数稳定。
- 第三阶段逐项加入更新项。分别加入 blur 梯度偏移、原值/模糊值差异注入、微弱噪声和衰减；每加一项都保存截图，区分扩散平滑、局部增长、流动偏移和整体耗散。
- 第四阶段测试参数敏感性。系统调 blur 半径、差异注入强度、噪声强度、衰减和反馈比例，记录稳定斑图、过度扩散、冻结、爆亮和噪声化五种状态。反应扩散类 shader 对参数很敏感。
- 第五阶段拆 Image pass 显示层。把反相、偏移采样高光、紫橙调色、对比度强化和 gamma 做成开关，说明显微材质感来自显示层，Buffer A 只存标量场。
- 第六阶段和其它 RD 对照。与严格 Gray-Scott、单 pass 近似和纯 blur feedback 保持相同初始化/调色，只替换更新公式，比较视觉相似但数学含义不同的地方。
- 第七阶段做运行回归。记录帧数、初始化帧、反馈顺序、分辨率变化和暂停/重置行为；截图必须标注处于早期、过渡期还是稳定期。
- 第八阶段写复现边界。它是反应扩散视觉近似和 feedback 标量场教学，不是物理化学模拟；源码未见明确许可证且受上游示例影响，复用需谨慎。

## 其他信息

### 可复用技巧

- 将原值和 blurred value 分通道保存，可避免额外 buffer。
- 反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。
- 用模糊场梯度做 bump/高光，可以把二维模拟场变得更有材质感。
- 两 pass 是较低成本的 RD 教学结构，适合和单 pass 近似法对比。

### 局限

- 截图依赖已积累的帧数，不同 settle 时间会得到不同图案阶段。
- 算法是视觉化 reaction diffusion，不是严格 Gray-Scott 参数模型。
- 自动截图无法证明长期稳定性，后续可补多帧演化对比。

### 二次复查记录

这篇适合放在“反馈标量场 / 反应扩散入门”的章节。它的价值是结构很小：一个自反馈 Buffer A 负责生成图案，一个 Image pass 负责把标量场渲染成有材质感的细胞纹理。和复杂流体或粒子系统相比，它更适合解释 Shadertoy feedback 的最小闭环。

Buffer A 的状态只有两个关键通道：`x` 保存当前 reaction-diffusion 值，`y` 保存 `x` 的 3x3 加权 blur。`blur()` 对四角、四边和中心分别加权，相当于廉价扩散项；下一帧再用上一帧 `y` 通道做梯度差分，`uv = uv + lap*pw*3.0` 让采样坐标沿模糊场梯度偏移，形成细胞边界的推进和挤压。

更新公式很短但效果明显。`newReactDiff` 从上一帧 `x` 开始，加一点噪声扰动和固定衰减，避免全屏无限增亮；随后 `dot(tx(uv + noiseOffset).xy, vec2(1,-1))*0.145` 把原值与模糊值的差异重新注入，形成“局部增长 + 扩散平滑 + 衰减”的循环。它不严格等同 Gray-Scott 方程，但保留了反应扩散图案所需的竞争关系。

Image pass 的工作是把模拟场变成可读材质：读取 buffer 值后做反相、偏移采样和颜色映射，强化边缘高光、颗粒和紫橙渐变。因此最终图像像显微组织或化学膜，并不是 Buffer A 中直接存了颜色。这个分层对学习很重要：模拟通道尽量保持简单，视觉风格放到显示阶段。

手册中应把它作为 `Raymarched reaction-diffusion` 的前置。先在本篇理解 `x/y` 双通道自反馈如何长出二维图案，再看后者如何把 `y` 通道映射到球面、作为 SDF 半径扰动和色相输入。这样学习者能看到同一个反馈纹理从 2D 材质到 3D 形体的迁移。

### 质量审计记录

审计结论：这篇应归入 two-pass feedback scalar-field simulation / reaction-diffusion visual approximation / buffer-channel state packing。它是反应扩散纹理的最小 Shadertoy 闭环，不是严格 Gray-Scott 方程复现。

教学手册中建议按状态通道讲：Buffer A 的 `x` 是当前反应值，`y` 是 `x` 的 3x3 加权 blur；前 10 帧用 hash 噪声初始化，之后每帧先 `blur(uv)` 得到扩散场，再用上一帧 `y` 的差分 `lap` 推动采样坐标，最后把原值、模糊值差异 `dot(..., vec2(1,-1))`、微弱噪声和衰减合成 `newReactDiff`。Image pass 只负责把 `y` 通道反相、做偏移高光和紫橙调色。

质量边界：源码未见明确许可证，且作者明确说它基于 Flexi 的反应扩散示例。图案依赖帧数积累，约 10 秒才进入稳定阶段，截图不能代表所有演化状态。知识库应把它作为反馈系统和标量场材质教学，不把它标为物理化学模拟。
