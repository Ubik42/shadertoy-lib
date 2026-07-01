# Red Crash - Procedural GFX

```yaml
id: ssBGRG
name: Red Crash - Procedural GFX
author: NuSan
source_url: https://www.shadertoy.com/view/ssBGRG
local_folder: assets/love-top-1000/000278-ssBGRG-Red_Crash_-_Procedural_GFX
render_sample: artifacts/render-samples/ssBGRG-Red_Crash_-_Procedural_GFX.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一幅偏电影感的红色坠毁场景：夕阳低垂，岩石地形上有一艘破损飞船或机械残骸，火光、烟尘和大面积红橙色天空把场景压成末日气氛。远处还有小人剪影，强调了巨大残骸的尺度。

## 代码理解

这是一个程序图形竞赛风格的单图像作品，主渲染在 Buffer A。`map` 同时组织地形、残骸和烟雾变量，地面由噪声高度、层状扰动和岩石细节构成。`vessel` 把坐标镜像后，用 `box`、`hex`、小型 `gribble` 随机盒子、反应堆和翼片等 SDF 拼出飞船残骸。

光照逻辑偏绘画化：`sky` 生成红色日落背景，`shadow` 和 `getnormal` 提供基础遮挡，烟雾和火光通过 `map` 中的全局量参与合成。它不是物理严格的 crash simulation，而是用少量可控形状与大量过程噪声组成一张 4k executable graphics 式的完整海报。

## 重写简介

一个程序化科幻坠毁场景。它用噪声地形、SDF 飞船残骸、烟尘和红色夕阳组合出“飞船坠落后燃烧”的画面，核心价值在于用极少资产生成完整叙事图像，而不是依赖模型或贴图。

## 可复用技巧

- 复杂机械残骸可以由镜像、盒体、六边形截面和随机小块叠加构成。
- 远景叙事感可以用小人剪影、巨大物体和强方向光建立尺度。
- 过程地形不必完全真实，层状噪声和暖色天空足以支撑电影感。
- 竞赛式 shader 可把场景状态写入少量全局变量，减少参数传递开销。

## 局限

- 画面是固定构图，交互和镜头自由度不强。
- 飞船细节是程序化“看起来像机械”的结构，不是可拆解的真实设计。
- 大量视觉效果依赖调色和雾化，换光照环境后需要重新平衡。

