# The Drive Home

```yaml
id: MdfBRX
name: The Drive Home
author: BigWings
source_url: https://www.shadertoy.com/view/MdfBRX
local_folder: assets/love-top-1000/000789-MdfBRX-The_Drive_Home
render_sample: artifacts/render-samples/MdfBRX-The_Drive_Home.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是夜晚雨中车窗：前景玻璃上有小水滴，远处交通灯变成大块 bokeh 圆斑，右侧有红色尾灯区域。画面不是写实几何街道，而是从驾驶者视角看到的抽象光斑和雨滴。

## 代码理解

单 Image pass，输入 musicstream。代码注释说作者想用 point-line distance function 做 3D 感。核心函数：

- `StreetLights`、`HeadLights`、`TailLights` 生成不同道路灯光。
- `BokehMask` 控制散景形状。
- `GetDrops` 生成雨滴场。
- `DistLine` / `ClosestPoint` 用线段距离组织道路/灯光。

雨滴不是 buffer 模拟，而是屏幕空间函数直接生成；背景交通是程序化光斑而不是实际城市模型。

## 重写简介

一个雨夜驾驶镜头 shader。它用点线距离函数构造道路灯、车灯和尾灯的散景层，再叠加程序化雨滴玻璃，让整个画面像隔着挡风玻璃看夜间交通。它的重点是情绪化摄影效果：bokeh、雨滴、暗部和音乐同步，而不是完整三维街景。

## 可复用技巧

- 交通夜景可以用 bokeh 光斑表达，不必建模车辆和道路。
- 雨滴前景层能显著增强镜头感。
- 音乐输入适合控制镜头抖动、节奏和亮度，而不是必须可视化频谱。

## 局限

- 完整体验依赖 musicstream。
- 背景是程序化抽象光场，不适合当真实城市渲染参考。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、missing musicstream、雨夜驾驶/散景技术价值和 CC BY-NC-SA 复用风险；需要确认外部音乐是否真实驱动画面。
- Pass / 状态结构：单 Image pass。`CameraSetup` 根据镜头位置、lookat、雨滴偏移和 `iTime` 建立驾驶视角；`GetDrops` 用屏幕空间网格、随机 seed、滑落曲线和 trail mask 生成挡风玻璃雨滴偏移；`HeadLights`、`TailLights`、`StreetLights`、`EnvironmentLights` 通过 `BokehMask` 和 ray-to-point 距离把交通灯变成散景光斑；主函数循环叠加车灯、路灯、环境光和天空色。
- 资源判断：没有模型、贴图或真实城市资产。shader.json 声明了外部 musicstream ch0，但源码没有采样 `iChannel0`；音乐是观看语境，不是当前画面依赖。
- 当前预览问题：本地静帧足以复核雨滴、散景和车灯抽象结构；缺失外部音频不应阻塞视觉索引。
- 后续排查动作：导出不同 `iTime` 下雨滴滑落和车灯位置变化；知识库拆“屏幕空间雨滴折射偏移”“ray-to-point bokeh traffic”“无几何夜景摄影化”三个条目。
