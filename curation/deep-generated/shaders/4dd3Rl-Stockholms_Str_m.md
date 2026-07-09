# Stockholms Ström

```yaml
id: 4dd3Rl
name: Stockholms Ström
author: trapcode
source_url: https://www.shadertoy.com/view/4dd3Rl
local_folder: assets/love-top-1000/000186-4dd3Rl-Stockholms_Str_m
render_sample: artifacts/render-samples/4dd3Rl-Stockholms_Str_m.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中的一块蓝色水面体块，顶部水面波纹复杂，有橙色反光斑，侧面是深青色实体截面。它不像无限海面，而像一块被裁出来的“水流高度场样本”。

视觉重点是 Stockholm 水流那种混乱水面：细碎起伏、多方向扰动和强反射高光。

## 代码理解

单 Image pass，无外部资源。代码包含 simplex noise 相关函数，`getHeight` 通过多组旋转坐标和噪声叠加构造水面高度；`trace_heightfield` 做高度场求交，最多 20 步；`intersect_box` 限制水体块的边界。

`shade` 和 `shadeBox` 分别处理水面与截面。水面法线来自高度场差分，着色中使用 Fresnel、太阳方向、高光和天空色，使橙色反射只出现在合适的波峰/视角上。

## 重写简介

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

## 可复用技巧

- 水面高度场可以先用 `intersect_box` 限定体积，方便做截块展示。
- 多组旋转噪声能减少水波方向单一的问题。
- Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。
- 截面块体有助于把“高度场”作为算法对象展示，而不只是海面风景。

## 局限

- 不是真实流体模拟，水流混乱感来自噪声叠加。
- 权利标记含多种限制，公开再利用需要过滤。
- 单张截图展示的是块体视角，完整水面运动还需视频或多帧复查。

## 二次复查记录

这条应放进“高度场水面与水体截块展示”章节。它不是无限海面，也不是体积水模拟，而是把 `getHeight` 生成的动态高度场限制在一个 `box_x/box_y/box_z` 盒体里。`trace_heightfield` 先与最高水面平面相交，再沿 ray 以固定步长向下寻找 `p.y < getHeight(p)` 的穿越点，最后用上一点和当前点做一次线性 refine。

水面形态来自多层 simplex noise 的门控叠加。`fnoise` 不只是普通 fBm：每层噪声都会影响 `msc`，下一层乘上这个 mask，因此细节更集中在某些波峰和湍流区域；同时不同层级有旋转矩阵和时间项，减少单方向波纹感。法线通过对高度场在 x/z 方向做差分，再用两个切向量叉积得到。

着色部分刻意简化为可读水面：`getSky` 是手写环境颜色，包含天空、下方暗色和橙红房屋反射；`shade` 使用 Schlick 风格 Fresnel 把反射和深度蓝绿色混合。侧面 `intersect_box` 只处理盒子四壁，不处理顶/底，因此教学上可以把它解释成“把一个程序水面样本切出来观察”的可视化方法。源码整体为 CC BY-NC-SA 3.0，并内含 MIT simplex noise。

## 后续复查重点

- 标签建议：高度场水面、simplex fBm、盒体裁切、heightfield tracing、Fresnel、环境反射、NC-SA。
- 手册中应画出 `max plane -> fixed step -> crossing refine -> height normal` 的求交流程。
- 可与海洋 raymarch/SDF 水体区分：本条更适合讲局部高度场算法对象。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA heightfield water sample / boxed water-surface visualization / simplex-noise Fresnel shading。它是局部高度场算法对象的展示，不是无限海面或真实流体模拟。

教学手册中建议按求交流程讲：`intersect_box` 先把水面限制成一个可观察的体块；`trace_heightfield` 从最高水面平面进入，以固定步长向下找 `p.y < getHeight(p)` 的穿越点，再用上一点和当前点做线性 refine。`getHeight` 由多层 simplex noise 构成，`fnoise` 用旋转、时间项和 mask 让高频细节集中在部分波峰，避免单一规则波纹。命中后用 x/z 差分重建水面法线，`shade` 用 Schlick 风格 Fresnel 混合手写天空、橙色岸边反射和深青水体色。

质量边界：主 shader 标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，内置 simplex noise 标注 MIT。它的水流来自噪声叠加，没有速度场、压力、体积散射或真实波谱；复用时要保留混合授权来源。
