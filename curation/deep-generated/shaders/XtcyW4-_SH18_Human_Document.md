# [SH18] Human Document

```yaml
id: XtcyW4
name: [SH18] Human Document
author: reinder
source_url: https://www.shadertoy.com/view/XtcyW4
local_folder: assets/love-top-1000/000274-XtcyW4-_SH18_Human_Document
render_sample: artifacts/render-samples/XtcyW4-_SH18_Human_Document.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像桌面上一张纸和一支铅笔，纸面上躺着或印着一个低多边形/胶囊感的人体。整体是暖色桌面 PBR 风格，人体像“文档上的人”，同时有纸张、笔和阴影提供真实尺度。

## 代码理解

这个作品的重点是把人体动作数据压缩进 shader。Common 注释说明：它取 CMU motion capture 中 14 根骨骼、760 帧的位置，对每根骨骼的坐标做 Fourier 变换，只保留一部分系数；Buffer A 保存这些系数并在运行时反变换重建骨骼位置。

Buffer B 生成 BRDF LUT 或环境光相关数据，Buffer C 做开头/结尾的自定义动画辅助。Image pass 的 `getSpherePosition` 取回重建后的骨骼点，`mapBody` 用球和 capsule 在骨骼之间 smooth min 成人体。`map` 再把人体、桌面、纸张、头部和铅笔统一到同一个 SDF 场景里，最后用 IBL/PBR 方式渲染。

## 重写简介

一个把动作捕捉数据压缩并渲染成纸上人体的多 pass shader。它用 Fourier 系数重建骨骼动画，再用 SDF capsule 和球体生成身体，放入桌面、纸张和铅笔组成的 PBR 场景中，形成“人体文档”的概念画面。

## 可复用技巧

- 动作数据可用 Fourier 系数压缩进纹理或缓冲，再在 shader 端反变换。
- 简化人体可由骨骼点之间的 capsule 和关节球 smooth min 生成。
- 把抽象技术对象放到真实桌面场景中，能让概念更容易被理解。
- IBL/BRDF LUT 可以提升 SDF 静物的材质可信度。

## 局限

- 源码标注 CC BY-NC-SA 4.0，并引用 CMU mocap 数据；整理和后续使用需要保留来源与许可。
- 人体是胶囊化近似，不追求解剖细节。
- 核心价值在 mocap 压缩和重建，若脱离动画数据，场景本身并不复杂。

