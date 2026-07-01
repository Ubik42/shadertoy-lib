# Rock-Paper-Scissor-4D

```yaml
id: 4sK3RD
name: Rock-Paper-Scissor-4D
author: Flexi
source_url: https://www.shadertoy.com/view/4sK3RD
local_folder: assets/love-top-1000/000385-4sK3RD-Rock-Paper-Scissor-4D
render_sample: artifacts/render-samples/4sK3RD-Rock-Paper-Scissor-4D.png
deep_status: reviewed_visual_and_code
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

