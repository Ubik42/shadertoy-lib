# Random Subdivision Traversal

```yaml
id: W3VXWc
name: Random Subdivision Traversal
author: Shane
source_url: https://www.shadertoy.com/view/W3VXWc
local_folder: assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal
thumbnail: assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal/thumbnail.jpg
render_sample: artifacts/render-samples/W3VXWc-Random_Subdivision_Traversal.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/W3VXWc-Random_Subdivision_Traversal.md
```

## 视觉判断

本地截图是一片带鱼眼透视的彩色立方体街区，橙色、粉色、紫色方块在曲面般的地表上密集排列，部分方块顶部有凹槽。远处有高亮天空和柔和雾化，材质表面有塑料/糖果质感，边缘透出类似次表面散射的暖色。

原始标签包括：raymarching、sss、random、scattering、subsurface、brdf、tessellation、subdivision、traversal。描述说明它是在随机细分方格上 traversal，然后叠加 BRDF 和 faux subsurface scattering。

## 代码理解

这是 image + common 双 pass。`common.glsl` 放 BRDF 辅助函数，`image.glsl` 放随机细分 traversal、SDF、raymarch 和 shading。

关键路径：

- `common.glsl` 的 `GGX_Schlick()`、`G_Smith()`、`getSpec()`、`getDiff()` 实现简化 microfacet BRDF，用 Fresnel-Schlick、GGX NDF 和 Smith geometry term 组织高光。
- `map(vec3 p)` 是核心：先把 `p.xz` 放进 offset grid，然后在每个 grid cell 内做多轮随机 split，维护 `left/right/dim/idd`，求出当前点对应的 subdivision cell。
- `sBox()`、`opExtrusion()` 把当前 subdivision cell 变成挤出的 rounded box，并支持 `DISPLAY_HOLES` 在顶部挖槽。
- `trace()` 不是只用普通 sphere tracing；它保存 `gDir/gCD/gP/gDim/gVal` 等全局状态，把 ray 到 cell wall 的距离纳入步进，减少穿越大量 cell 时的浪费。
- `softShadow()`、`cao()`、`subsurface()` 通过二次采样距离场估算阴影、环境遮蔽和假次表面散射。
- `mainImage()` 沿路径移动相机，命中后用 cell id 生成颜色，再组合 sky、sun diffuse、soft reflection、BRDF specular、bounce 和 SSS。

这个 shader 和 `fldXWS` 是互相呼应的 subdivision 样本：`fldXWS` 更像动态平面细分挤出，`W3VXWc` 更强调 traversal、材质和光照整合。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

## 重写简介

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

## 可复用技巧

- 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。
- 把 BRDF 函数放在 `common.glsl`，能让主图像 pass 更集中在几何 traversal。
- 顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 `sBox()` 差集即可。
- 假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。
- 与 `Cubic Dispersal` 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

## 局限

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 `DISPLAY_HOLES`、`SOFT_RELECTIONS`、`SUB` 的不同组合做截图对比。

## 后续复查重点

- 提炼 `map()` 中随机 split traversal 的伪代码，写入 subdivision 知识页。
- 把 `fldXWS` 和本条建立成互相关联的学习路径。
- 检查 soft reflections 对性能和视觉的具体影响。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/W3VXWc-Random_Subdivision_Traversal.md`
- Local folder: `assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal`
- Thumbnail: `assets/love-top-1000/000149-W3VXWc-Random_Subdivision_Traversal/thumbnail.jpg`
