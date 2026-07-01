# Turn n' Burn

```yaml
id: MlscWX
name: Turn n' Burn
author: ingagard
source_url: https://www.shadertoy.com/view/MlscWX
local_folder: assets/love-top-1000/000236-MlscWX-Turn_n_Burn
render_sample: artifacts/render-samples/MlscWX-Turn_n_Burn.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一架带双喷焰的科幻/军用飞机从森林、湖泊和群山上空飞过。画面有明显的后期色散、轻微景深/眩光和黄昏天空，机身细节非常多，地表与云层也不是简单背景。它更像一个可控飞行演示，而不是单张飞机模型图。

## 代码理解

这是多 buffer 组合出的飞行场景。Buffer A 是数据 buffer，维护飞机运动、键盘控制、导弹发射/更新和效果开关。Buffer B 是 TERRAIN BUFFER，负责高度地形、森林/湖面/云、烟迹、导弹和爆炸等环境内容。Buffer C 是 PLANE BUFFER，用大量 SDF/距离函数拼出飞机、挂载舱、导弹和灯光。Image pass 再把飞机、地形和后期效果合成，加入 sun flare、爆炸 flare、色差和最终调色。

所以画面里“飞机在地景上空飞行”的关系并不是贴图叠加，而是状态 buffer 驱动相机和对象位置，地形 pass 与飞机 pass 各自渲染，再由 Image pass 做电影感合成。源码注释还说明了控制方式和优化开关，说明作者把它当作一个实时演示系统来组织。

## 重写简介

一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。

## 可复用技巧

- 复杂场景可以按“状态、环境、主体、后期”拆成多个 pass。
- 车辆/飞机类主体适合单独 buffer 渲染，便于和地形分辨率、采样策略分开优化。
- 导弹、爆炸、烟迹这类短生命周期对象可由数据 buffer 统一调度。
- 后期色差和 flare 能把不同 pass 的内容融合成更像镜头拍摄的画面。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，需要保留非商用/相同方式共享限制。
- 本地截图没有测试键盘和鼠标控制，只验证了默认飞行画面。
- 场景高度工程化，后续分类应同时标为 flight demo、terrain rendering、SDF vehicle、multi-pass game-like scene。
