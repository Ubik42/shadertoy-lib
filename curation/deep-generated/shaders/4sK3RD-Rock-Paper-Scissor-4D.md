# Rock-Paper-Scissor-4D

```yaml
id: 4sK3RD
name: Rock-Paper-Scissor-4D
author: Flexi
source_url: https://www.shadertoy.com/view/4sK3RD
local_folder: assets/love-top-1000/000385-4sK3RD-Rock-Paper-Scissor-4D
render_sample: artifacts/render-samples/4sK3RD-Rock-Paper-Scissor-4D.png
deep_status: reviewed_visual_and_code_multibuffer_rps_reaction_diffusion_quality
```

## 视觉判断

截图是高密度的反应扩散/流体纹理：橙色、蓝色、白色和黑色斑块互相吞噬，边界像带电的细胞膜或液体裂纹。它没有固定物体，重点是动态状态场的生长、卷曲和竞争。

## 代码理解

这是多 pass 反馈系统。Buffer A/B 保存四通道反应状态，Buffer C/D 做多尺度高斯模糊金字塔，Image pass 再从不同模糊层级和梯度中取色。名字里的 Rock-Paper-Scissor 指 cyclic reaction：RGBA 状态之间按循环关系互相增强或压制，形成持续变化的占领边界。

`vortex_pair_warp` 根据鼠标速度制造一对相反旋涡，用来揉动画面且避免单旋涡快速抵消。`warpFilter` 和 `vortex_warp` 对历史状态做平面变形，reaction-diffusion 更新再叠加扩张项和梯度项。Image pass 的颜色不是直接显示状态，而是混合 `BlurA`、`BlurB`、`GradientA` 这些不同尺度的结果，所以画面同时有大块流动和锐利边缘。

## 重写简介

一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。

## 可复用技巧

- 反馈 shader 的“智能”常在状态更新规则里，而不在最终 Image pass。
- 多尺度 blur 能同时控制大形体流动和局部边缘细节。
- 鼠标交互适合以速度场/旋涡对注入，而不是直接涂颜色。

## 局限

- 效果依赖历史帧；单张截图只能看某个演化阶段。
- 不是物理流体，参数是视觉导向的反应/扩散/形变系统。
- 若本地环境清空 buffer 或丢帧，早期图案会与原站运行状态不同。

## 二次复查记录

这个 shader 的学习价值在于把多个“反馈纹理技巧”组合成一个稳定的动态系统：RGBA 四通道保存竞争状态，Buffer A/B 交替推进状态，Buffer C/D 额外构建多尺度高斯模糊金字塔，Image pass 再把状态、模糊层和梯度重新着色。它不是标准 Gray-Scott 反应扩散，也不是物理流体，而是 Milkdrop 风格的视觉反应系统。

Buffer C/D 的金字塔布局尤其值得讲。代码用 `upper_left/lower_left/lower_right` 这类 UV 分区函数，把不同模糊层塞进同一张纹理的不同象限；`BlurA(uv, level)` 和 `BlurB(uv, level)` 让 A/B 状态既能读原分辨率，也能读粗尺度模糊结果。这样一来，局部像素更新可以同时感知细节边缘和大范围趋势，画面才会既有大块吞噬，又有细碎膜状纹理。

动态核心在 Buffer A 的几组规则：鼠标速度通过 `vortex_pair_warp` 变成一对相反旋涡，避免单个旋涡把状态简单卷成死结；`GradientA` 用不同 selector 组合 RGBA 通道，让每个通道沿被它克制或克制它的通道梯度扩张；`BlurA(level1)-BlurA(level2)` 提供差分扩散项，`increment` 和 `noiseFactor` 维持活性。Buffer B 又在另一套状态上做收缩、扰动和多尺度差分，形成双状态反馈。

Image pass 没有直接显示某个通道，而是把一阶梯度、不同 blur level、通道乘积和偏移采样混成蓝白、橙光、紫色暗部等层次。这个条目的独特亮点是“状态更新”和“视觉解释”分离：底层是抽象 RGBA 生态竞争，上层才把它解释成细胞膜、裂纹、电浆或流体边界。迁移时可以保留多尺度反馈和通道竞争框架，再替换颜色映射、扰动源或鼠标注入方式。

## 质量审计记录

这篇应归到“多 pass 反馈 / RGBA 通道竞争 / 反应扩散风格视觉系统”。本地样张显示橙红、蓝白、黑色块状膜结构和亮边，符合源码中四通道状态互相吞噬、扩散和再着色后的结果。它不是标准 Gray-Scott 反应扩散，也不是物理流体。

源码核心在 Buffer A/B/C/D 的状态链路：Buffer A 用 `GradientA()`、`BlurA()`、`increment`、`noiseFactor` 和 `fragColor -= fragColor.argb * feedBack; fragColor += fragColor.gbar * feedForward;` 推进 RGBA 循环竞争；鼠标输入通过 `vortex_pair_warp()` 注入成一对旋涡；Buffer C/D 把状态构造成多尺度高斯模糊金字塔，让局部更新能感知大尺度趋势。Image pass 主要负责把状态解释成高对比视觉层。

教学上它适合作为“如何设计长期反馈系统”的中高级案例：状态数据、模糊金字塔、交互扰动、最终调色应分开讲。源码未见明确标准许可证；知识库中应保存结构理解和参数关系，避免把它当物理仿真范例。
