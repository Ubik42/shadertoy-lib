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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、复杂程序叙事图像和 multi-pass feedback；需要确认它没有外部资产依赖，并解释 progressive tiled 渲染。
- Pass / 状态结构：Buffer A 是主渲染与累积 pass，读取自身历史 buffer；Image pass 读取 Buffer A，把累积色除以 alpha 后 tonemap。没有 Common，也没有外部输入通道。
- 核心算法：源码注释说明它是 Revision 2021 4k executable graphics competition 程序图像。`vessel()` 用镜像坐标、box、hex 截面、`gribble` 随机小盒、反应堆和翼片拼装飞船残骸；`map()` 同时生成噪声地形、层状岩面、路径、飞船、小人和烟雾距离场，并把 `vesd`、`smoke2`、`humd` 等全局量留给光照合成。`mainImage` 用 `tilecount=20` 分块逐帧更新，避免一次性 4k 路径渲染卡死。
- 资源判断：没有模型、贴图、视频、音乐、声音或 volume；科幻残骸、地形、烟雾和天空全部由 GLSL 程序生成。
- 当前预览状态：本地预览完整，但要理解它的最佳状态应等待 progressive tile 累积；早期帧会比最终图更粗糙。
- 知识库用途：适合作为“4k executable graphics 叙事图像”“程序飞船残骸 SDF”“分块渐进渲染”“无资产电影感场景”的案例。
