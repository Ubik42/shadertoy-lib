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

## 简介

一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。

## 视觉理解

截图是高密度的反应扩散/流体纹理：橙色、蓝色、白色和黑色斑块互相吞噬，边界像带电的细胞膜或液体裂纹。它没有固定物体，重点是动态状态场的生长、卷曲和竞争。

## 代码理解与教学拆解

### 当前代码阅读

这是多 pass 反馈系统。Buffer A/B 保存四通道反应状态，Buffer C/D 做多尺度高斯模糊金字塔，Image pass 再从不同模糊层级和梯度中取色。名字里的 Rock-Paper-Scissor 指 cyclic reaction：RGBA 状态之间按循环关系互相增强或压制，形成持续变化的占领边界。

`vortex_pair_warp` 根据鼠标速度制造一对相反旋涡，用来揉动画面且避免单旋涡快速抵消。`warpFilter` 和 `vortex_warp` 对历史状态做平面变形，reaction-diffusion 更新再叠加扩张项和梯度项。Image pass 的颜色不是直接显示状态，而是混合 `BlurA`、`BlurB`、`GradientA` 这些不同尺度的结果，所以画面同时有大块流动和锐利边缘。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：进阶样本。

学习说明：

一个四通道循环反应扩散反馈系统。它在多个 buffer 中保存状态、做多尺度模糊和梯度采样，再用旋涡形变和 rock-paper-scissors 式的通道竞争产生持续扩张、互相吞噬的彩色细胞/流体图案。

学习要点：
- RGBA 四通道不是颜色，而是四类互相竞争的状态；循环克制关系决定了谁扩张、谁被吞噬，最终颜色只是 Image pass 的解释。
- Buffer A/B 负责推进状态，Buffer C/D 负责把状态整理成多尺度模糊金字塔；阅读时要把“状态更新”和“显示着色”分开。
- 多尺度 blur/difference 让局部像素同时感知细边界和大范围趋势，所以画面既有块状吞噬，也有电膜一样的细碎边缘。
- 鼠标输入被转成一对相反 vortex 注入速度场，交互改变的是状态流动结构，而不是简单往画面上涂色。
- Image pass 混合梯度、模糊层级、通道乘积和偏移采样，把抽象竞争系统解释成细胞、裂纹、电浆或流体边界。

练习方向：
- 第一阶段只建立 RGBA 状态语义。用四通道保存四类竞争状态，直接显示每个通道、通道总和和当前胜出状态，确认画面不是颜色贴图，而是抽象物种/状态占有率。
- 第二阶段实现循环克制关系。写 `fragColor -= fragColor.argb * feedBack; fragColor += fragColor.gbar * feedForward` 一类更新，分别调 feedBack、feedForward 和归一化方式，观察吞噬方向、边界速度和全屏崩坏条件。
- 第三阶段搭多尺度模糊金字塔。把原图、低层 blur、高层 blur 放到 C/D 的不同象限，输出每个 level 与差分结果，理解大块吞噬和细膜边界如何同时出现。
- 第四阶段加入交互扰动。将鼠标速度转成一对相反 vortex，而不是单个涂抹点；对比无扰动、单旋涡、vortex pair 三版，观察状态流动、死结和边界活性。
- 第五阶段拆 Image pass 解释层。分别显示梯度、模糊层级、通道乘积、偏移采样和最终调色，说明细胞膜、裂纹、电浆或流体边界只是对底层竞争状态的视觉解释。
- 第六阶段记录长期稳定性。导出初始化、数秒后、长时间运行和鼠标扰动后的状态，标明它是视觉反应/反馈系统，不是标准 Gray-Scott 或物理流体。
- 第七阶段做守恒和归一化监控。统计每像素 RGBA 总量、全图总量和最大通道值，检查循环竞争是否保持可控范围，避免漂亮图案背后数值已经爆掉。
- 第八阶段做竞争矩阵变体。把四通道循环关系改成三通道 RPS、四通道环、全互斥、带空白状态四版，对比边界速度、图案稳定性和颜色语义。
- 第九阶段做前端调试 preset。保存“通道视图、模糊金字塔、vortex 输入、最终调色”四个展示模式，让状态型 shader 不只靠最终艺术图被理解。
- 增加 RGBA-state inspector。显示四通道状态、胜出通道、通道总和、循环克制矩阵、feedBack/feedForward 和数值稳定性。
- 做 blur-pyramid layout 面板。展示 Buffer C/D 中不同象限的原图、低层 blur、高层 blur、level 差分和 `BlurA/BlurB` 采样路径。
- 建 vortex interaction 调试。显示鼠标速度、一对相反旋涡、warp 坐标、扰动半径、无扰动/单旋涡/vortex pair 的状态演化差异。
- 做 Image pass 解释层。分别输出梯度、模糊层级、通道乘积、偏移采样、蓝白/橙光调色和最终细胞膜/电浆视觉。
- 前端展示建议：提供 RGBA competition state viewer、blur-pyramid atlas inspector、vortex-pair input visualizer、state-vs-display split、conservation/stability graphs 和“视觉循环反应反馈系统非标准 Gray-Scott/物理流体”提示。

## 其他信息

### 可复用技巧

- 反馈 shader 的“智能”常在状态更新规则里，而不在最终 Image pass。
- 多尺度 blur 能同时控制大形体流动和局部边缘细节。
- 鼠标交互适合以速度场/旋涡对注入，而不是直接涂颜色。

### 局限

- 效果依赖历史帧；单张截图只能看某个演化阶段。
- 不是物理流体，参数是视觉导向的反应/扩散/形变系统。
- 若本地环境清空 buffer 或丢帧，早期图案会与原站运行状态不同。

### 二次复查记录

这个 shader 的学习价值在于把多个“反馈纹理技巧”组合成一个稳定的动态系统：RGBA 四通道保存竞争状态，Buffer A/B 交替推进状态，Buffer C/D 额外构建多尺度高斯模糊金字塔，Image pass 再把状态、模糊层和梯度重新着色。它不是标准 Gray-Scott 反应扩散，也不是物理流体，而是 Milkdrop 风格的视觉反应系统。

Buffer C/D 的金字塔布局尤其值得讲。代码用 `upper_left/lower_left/lower_right` 这类 UV 分区函数，把不同模糊层塞进同一张纹理的不同象限；`BlurA(uv, level)` 和 `BlurB(uv, level)` 让 A/B 状态既能读原分辨率，也能读粗尺度模糊结果。这样一来，局部像素更新可以同时感知细节边缘和大范围趋势，画面才会既有大块吞噬，又有细碎膜状纹理。

动态核心在 Buffer A 的几组规则：鼠标速度通过 `vortex_pair_warp` 变成一对相反旋涡，避免单个旋涡把状态简单卷成死结；`GradientA` 用不同 selector 组合 RGBA 通道，让每个通道沿被它克制或克制它的通道梯度扩张；`BlurA(level1)-BlurA(level2)` 提供差分扩散项，`increment` 和 `noiseFactor` 维持活性。Buffer B 又在另一套状态上做收缩、扰动和多尺度差分，形成双状态反馈。

Image pass 没有直接显示某个通道，而是把一阶梯度、不同 blur level、通道乘积和偏移采样混成蓝白、橙光、紫色暗部等层次。这个条目的独特亮点是“状态更新”和“视觉解释”分离：底层是抽象 RGBA 生态竞争，上层才把它解释成细胞膜、裂纹、电浆或流体边界。迁移时可以保留多尺度反馈和通道竞争框架，再替换颜色映射、扰动源或鼠标注入方式。

### 质量审计记录

这篇应归到“多 pass 反馈 / RGBA 通道竞争 / 反应扩散风格视觉系统”。本地样张显示橙红、蓝白、黑色块状膜结构和亮边，符合源码中四通道状态互相吞噬、扩散和再着色后的结果。它不是标准 Gray-Scott 反应扩散，也不是物理流体。

源码核心在 Buffer A/B/C/D 的状态链路：Buffer A 用 `GradientA()`、`BlurA()`、`increment`、`noiseFactor` 和 `fragColor -= fragColor.argb * feedBack; fragColor += fragColor.gbar * feedForward;` 推进 RGBA 循环竞争；鼠标输入通过 `vortex_pair_warp()` 注入成一对旋涡；Buffer C/D 把状态构造成多尺度高斯模糊金字塔，让局部更新能感知大尺度趋势。Image pass 主要负责把状态解释成高对比视觉层。

教学上它适合作为“如何设计长期反馈系统”的中高级案例：状态数据、模糊金字塔、交互扰动、最终调色应分开讲。源码未见明确标准许可证；知识库中应保存结构理解和参数关系，避免把它当物理仿真范例。
