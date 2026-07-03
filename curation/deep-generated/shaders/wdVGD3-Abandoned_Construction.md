# Abandoned Construction

```yaml
id: wdVGD3
name: Abandoned Construction
author: Shane
source_url: https://www.shadertoy.com/view/wdVGD3
local_folder: assets/love-top-1000/000124-wdVGD3-Abandoned_Construction
thumbnail: assets/love-top-1000/000124-wdVGD3-Abandoned_Construction/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_grid
draft_source: curation/generated/shaders/wdVGD3-Abandoned_Construction.md
```

## 视觉判断

画面是一个穿行在废弃砂石结构里的第一人称镜头。场景由大量浅色、沙尘感的挤出砖块组成，砖块排列像 herringbone 人字纹；上方有强日照、天空云层和雾尘，整体像未完工或废弃建筑遗迹。

原始标签包括：raymarching, grid, pattern, block, sand, herringbone。这个 shader 的学习价值集中在“非方格图案如何转成三维挤出结构”。

## 代码理解

这是 single image pass。看起来像建筑场景，本质是程序图案 + 高度场 + SDF raymarch。

关键路径：

- `path(z)` 给相机和通道中心提供随 z 变化的横向偏移，`hm(p)` 生成高度图时会用它把相机路径区域压低，确保镜头能穿过结构。
- `herringbone3D(q3)` 是主算法：先定义 3x2 砖块比例，用 `skewXY()` / `unskewXY()` 在 skewed grid 中定位四个候选砖块，再对每个砖块用 `sBoxS()` 得到 2D rounded box 距离。
- `opExtrusion(di2D, q3.y - h, h)` 把 2D 砖块距离挤出成三维块，块高来自 `hm(idi)` 并量化到 24 档，较高块还会挖空中间形成混凝土砌块感。
- `map(p)` 把沙地 terrain 与 herringbone 砖块用 `smin()` 混合，同时保存 `bID` 和 `objID`，便于后续区分沙地、砖块和材质混合边界。
- `trace()` 是 128 步 sphere tracing；`softShadow()`、`calcAO()`、`doBumpMap()`、`bumpSurf3D()` 负责阴影、环境遮蔽和砂石表面细节。
- `getSky()` 渐变天空、太阳和远处云层；`getMist()` 沿相机 ray 做 24 次噪声采样，制造烟尘和深度层次。
- `mainImage()` 中相机沿 z 轴前进，`ro.xy += path(ro.z)` 和 `lk.xy += path(lk.z)` 让镜头跟随通道；最终把场景、天空、雾尘和太阳散射混合。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/256f...jpg` | 0:4dfGRr |

## 重写简介

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

## 可复用技巧

- 非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。
- 图案类 2D SDF 可先做 `opExtrusion`，再叠加高度场和挖空逻辑，快速变成三维建筑模块。
- 用全局 `objID` 保存最近对象距离，后续材质可以在对象交界处做平滑混合。
- 低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

## 局限

- 单 pass 很长，很多工具函数来自作者其它示例，学习时需要先抓住 `herringbone3D -> map -> trace -> shade` 主线。
- 几何全部程序生成，没有可导出的真实模型拓扑。
- 视觉高度依赖输入纹理和作者手调参数，直接换纹理可能会破坏砂石质感。

## 后续复查重点

- 把 `herringbone3D()` 单独做图解，展示 skew grid 中四个候选砖块的定位关系。
- 做一个固定相机预览，方便前端查看器里对比图案、几何和材质层。
- 和 `2D SDF Quadtree Prisms` 建立“2D 图案挤出为 3D 结构”专题关联。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wdVGD3-Abandoned_Construction.md`
- Local folder: `assets/love-top-1000/000124-wdVGD3-Abandoned_Construction`
- Thumbnail: `assets/love-top-1000/000124-wdVGD3-Abandoned_Construction/thumbnail.jpg`
