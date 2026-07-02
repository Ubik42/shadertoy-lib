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

## 视觉判断

截图是紫红到橙色渐变底上的反应扩散纹理，大片圆形/细胞状结构互相挤压，边缘有浅色高光，局部出现密集条纹。它看起来像显微组织、化学反应膜或流体细胞。

左下角显示 `image:buffer, buffer:buffer`，说明图案来自跨帧反馈，不是一次性噪声。

## 代码理解

两 pass：Buffer A 是自反馈模拟，Image pass 是显示/着色。Buffer A 中 `blur` 做 3x3 加权模糊，X 通道保存 reaction diffusion 当前值，Y 通道保存模糊后的值。每帧读取上一帧 buffer，加入静态噪声扰动，用模糊场梯度和 `dot(tx(...).xy, vec2(1,-1))` 更新新值。

Image pass 读取 buffer 的模糊/反应值，做反相、导数/偏移采样和颜色映射，强化边缘高光与橙紫渐变。

## 重写简介

一个两 pass 自反馈反应扩散 shader。Buffer A 把当前值和模糊值分别存在不同通道，用邻域模糊、噪声和梯度反馈更新图案；Image pass 再把模拟场转成带高光的彩色细胞纹理。

## 可复用技巧

- 将原值和 blurred value 分通道保存，可避免额外 buffer。
- 反应扩散类 shader 对初始化和参数很敏感，文档应记录自反馈依赖。
- 用模糊场梯度做 bump/高光，可以把二维模拟场变得更有材质感。
- 两 pass 是较低成本的 RD 教学结构，适合和单 pass 近似法对比。

## 局限

- 截图依赖已积累的帧数，不同 settle 时间会得到不同图案阶段。
- 算法是视觉化 reaction diffusion，不是严格 Gray-Scott 参数模型。
- 自动截图无法证明长期稳定性，后续可补多帧演化对比。
