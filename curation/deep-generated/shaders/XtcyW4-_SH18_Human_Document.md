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

## 二次复查记录

这篇应放在“数据压缩驱动的程序动画”章节。它的视觉是桌面纸张上的胶囊人体，但真正的技术亮点是把动作捕捉序列压进 shader：14 根骨骼、760 帧位置数据先离线做 Fourier transform，只保留一部分系数，再在运行时用 inverse Fourier 还原每帧骨骼位置。也就是说，这不是手写几段 sin 动画，而是把真实动作数据转成 shader 可携带的频域表示。

Buffer A 存储/解码骨骼位置的 Fourier 系数，前部系数使用更高精度，后部系数使用更低精度。Image pass 通过 `getSpherePosition(i)` 读取当前骨骼点位置，`mapBody()` 用关节球和骨骼之间的 capsule smooth min 出人体。`map()` 再把人体、纸张、桌面、铅笔和头部等组合进同一 SDF 场景，因此“文档上的人”既是动画数据的可视化，也是一个真实桌面静物构图。

Buffer B 一方面预计算 BRDF integration map，另一方面还生成纸上的 humanoid drawing/辅助图案；Image pass 用 IBL/PBR 逻辑渲染桌面、纸张、铅笔和人体材质。这个组合很适合作为教材案例：抽象的数据压缩技术如果单独展示会很难懂，放在纸和铅笔的场景里，观众立刻能理解“这是一份人体动作文档”。

复用时应关注三层：数据层是 Fourier 系数压缩，结构层是骨骼点到 capsule 身体，表达层是桌面文档式 PBR 场景。局限也很明确：胶囊人体不是高质量角色模型，动作数据有 CMU mocap 和 CC BY-NC-SA 来源限制；它适合讲数据如何进入 shader，不适合直接作为可商用角色动画方案。

## 质量审计记录

审计结论：这篇应作为数据驱动 shader 动画与 PBR 场景包装的复合案例。截图里的纸张、铅笔和胶囊人体只是外层叙事，源码真正的核心是用 Fourier 系数压缩 CMU mocap 的 14 根骨骼、760 帧位置，并在 shader 端反变换重建动画。

教学手册建议按三层讲：数据层由 Buffer A 解码频域骨骼位置；结构层由 `getSpherePosition` 和 `mapBody` 把骨骼点连接成 capsule 人体；表达层把人体放在纸张、桌面、铅笔组成的 IBL/PBR 静物中。Buffer B 的 BRDF integration 和纸面人体 drawing 说明这篇也继承了 Old watch 那套材质管线。

质量边界：许可为 CC BY-NC-SA 4.0，并引用 CMU mocap 数据；人体是胶囊化近似，不是生产级角色。它最适合教“如何把大段离线数据压成 shader 可携带格式”，不适合被归入普通 SDF 人物造型。
