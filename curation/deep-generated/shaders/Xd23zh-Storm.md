# Storm

```yaml
id: Xd23zh
name: Storm
author: iq
source_url: https://www.shadertoy.com/view/Xd23zh
local_folder: assets/love-top-1000/000255-Xd23zh-Storm
render_sample: artifacts/render-samples/Xd23zh-Storm.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片巨大的风暴云墙：灰绿体积云从画面上方压下来，右下方有明亮的青白色透光区，左上有偏金色的微弱光。整体不是平面噪声，而有明显纵深和厚度。

## 代码理解

这个 shader 用单个 Image pass 做体积 raymarch。`map(p, ani)` 根据 3D 位置生成云密度：先用纹理噪声改变高度，再叠加多层 fbm，并把 z 方向拉伸，让云体有横向卷动的层状结构。密度越高、越靠近风暴内部，颜色越偏暗灰绿；边缘和某些动画项会带来闪电/透光感。

`raymarch` 采用前向 alpha 累积，步长会随距离增长，并加入少量抖动减轻层纹。每步从 `map` 得到密度和颜色后做 front-to-back 合成，因此远处云层会被近处云层遮挡，形成厚重的体积感。

## 重写简介

一个基于体积 raymarch 的风暴云 shader。它用多层噪声构造厚云密度场，通过前向透明度累积、距离增长步长和颜色随高度/密度变化，得到压迫感很强的暴风云墙与局部透光。

## 可复用技巧

- 云体可以从“高度场 + 多层噪声密度”开始，而不是直接画 2D 云纹理。
- 体积步进中让步长随距离增大，能在远景节省采样。
- 对采样起点加随机抖动，可减少固定步长造成的条带。
- 密度和颜色一起返回，便于把云的明暗、厚薄、透光揉在同一套场函数里。

## 局限

- 源码作者有严格的非 AI/非再分发说明；本记录只用于本地理解和技法分析。
- 150 步体积采样成本较高，不适合直接塞进复杂实时场景。
- 风暴形态依赖作者调好的噪声参数，迁移到其他构图需要重新调色和密度范围。

## 二次复查记录

Storm 是“程序云体密度积分 + 闪电气氛”的高质量体渲染样本。它不是 SDF 表面，也不是贴图天空盒；核心是 `map(vec3 p, vec2 ani)` 在三维空间返回颜色和密度，`raymarch` 沿视线做 front-to-back alpha 累积。教学时应放在 volumetric clouds/storm 章节，并明确它是艺术化天气体积，不是流体模拟。

`map` 先用 2D noise 生成云层高度 `h`，再把采样点向下偏移并计算基础密度 `den = -(r.y + 2.5)`。随后 `q = 2.5*r*vec3(1,1,0.15)` 进入多 octave 3D noise，z 轴压缩让云体有横向层状感。`f += f*(1.0-f)*0.6*sin(q.z)*es` 给云边缘增加波动，最终 `den = clamp(den + 4.4*f, 0, 1)` 得到可积累的体密度。

颜色层把低处青灰、高处白色和风暴暖色混在一起，`ani.x` 控制闪电/风暴强度，`smoothstep(...sin(...))*smoothstep(...noise(...))` 让局部出现短促亮光。`raymarch` 每步采样 `map`，用 `col.w - map(pos + lig*0.15).w` 做近似体积受光，再乘 alpha 做 front-to-back 合成；步长 `t += 0.03 + t*0.012` 随距离增加，是一种用远处低精度换性能的 LOD。

主函数还加入随机相机参数、camera shake、暗角、饱和度和时间切换，使风暴更像镜头片段。复用上，最值得学习的是密度函数设计、前向 alpha 累积、体积光照差分和距离递增步长。授权边界同样重要：IQ 源码声明禁止托管、分发、改作、项目使用和 AI 训练，本地知识库只能作为学习分析和链接引用。

## 后续复查重点

- 教学书中和 Clouds、Protean clouds、Apollonian/nebula 体积条目对比。
- 可补“density map -> alpha accumulation -> fog/background mix”的体渲染流程图。
- 前端标签建议补 volumetric-storm、front-to-back-alpha、restricted-iq-reference。

## 质量审计记录

审计结论：这篇是受限许可的体积风暴云核心案例。截图的厚重云墙和局部透光来自三维密度场的 front-to-back alpha 累积，不是 2D 云贴图，也不是流体模拟。

教学重点应放在体渲染链路：`map` 用 2D 高度噪声先塑造云层边界，再用 z 轴压缩的 3D noise/fbm 生成横向卷动密度；`raymarch` 对每一步返回的颜色和密度做透明度累积，并用 `col.w - map(pos + lig*0.15).w` 近似体积受光；`t += 0.03 + t*0.012` 则展示了距离递增步长如何用远处低精度换性能。

质量边界：IQ 源码明确禁止托管、分发、项目使用和 AI 训练，知识库只能记录机制解释与原链接引用。教学书中应把它和 `Tissue` 对照：Storm 是密度积分体积，Tissue 是纹理阈值切片伪体积。
