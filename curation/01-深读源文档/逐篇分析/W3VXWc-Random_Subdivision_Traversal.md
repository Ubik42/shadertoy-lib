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
```

## 简介

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

## 视觉理解

本地截图是一片带鱼眼透视的彩色立方体街区，橙色、粉色、紫色方块在曲面般的地表上密集排列，部分方块顶部有凹槽。远处有高亮天空和柔和雾化，材质表面有塑料/糖果质感，边缘透出类似次表面散射的暖色。

原始标签包括：raymarching、sss、random、scattering、subsurface、brdf、tessellation、subdivision、traversal。描述说明它是在随机细分方格上 traversal，然后叠加 BRDF 和 faux subsurface scattering。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 提炼 `map()` 中随机 split traversal 的伪代码，写入 subdivision 知识页。
- 把 `fldXWS` 和本条建立成互相关联的学习路径。
- 检查 soft reflections 对性能和视觉的具体影响。
- 教学书中补充 `t += min(d, gCD)` 的意义：结合 SDF 距离与 cell 边界距离。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：PBR、BRDF、粗糙度与金属度、半透明、次表面散射与有机材质、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

学习要点：
- 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。
- 把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。
- 顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。
- 假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。

练习方向：
- 第一阶段只做随机 split。先在一个 offset grid cell 中实现递归细分，只输出 cell id、局部尺寸 `gDim`、局部坐标 `gP`、分割方向和层级，确认空间层级真的被切出来。
- 第二阶段挤出几何。把每个细分 cell 挤出成圆角方块，再逐步加入高度差和顶部挖槽；这一阶段只用普通漫反射，避免材质掩盖 traversal 问题。
- 第三阶段记录 cell wall distance。显示 `gCD`、到当前 cell 边界的距离和真实 SDF 距离，帮助理解为什么随机 subdivision 可以把空间信息带进 raymarch。
- 第四阶段比较步进策略。在同一几何上对比普通 `t += d`、`t += min(d,gCD)` 和过度保守步进，记录 traversal-aware 步进如何减少穿越空街区的采样浪费以及何时会变慢。
- 第五阶段恢复材质层。逐项开启 Common 中的 GGX/Schlick/Smith、soft shadow、AO、soft reflection 和 fake SSS，看 PBR 近似如何把抽象细分块变成实体材料。
- 第六阶段拆来源贡献。只保留 fake SSS、只保留几何 traversal、只保留 soft reflection 三版对照，判断“糖果半透明感”来自材质层，街区尺度、重复节奏和挖槽来自空间细分层。
- 第七阶段写学习路径。把它和 `Cubic Dispersal` 成对学习：一个看细分造型，一个看 cell 边界辅助 traversal 和完整材质整合。

## 其他信息

### 可复用技巧

- 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。
- 把 BRDF 函数放在 `common.glsl`，能让主图像 pass 更集中在几何 traversal。
- 顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 `sBox()` 差集即可。
- 假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。
- 与 `Cubic Dispersal` 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

### 局限

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 `DISPLAY_HOLES`、`SOFT_RELECTIONS`、`SUB` 的不同组合做截图对比。

### 二次复查记录

Random Subdivision Traversal 应作为“程序细分结构 + traversal-aware raymarch”的高级案例。它不是在规则格子里简单放 box，而是在每个 offset grid cell 内做多轮随机 split，得到不同尺寸的 subdivision cell，再把这些 cell 挤出成 rounded box。真正的学习点是：raymarch 时不只看 SDF 距离，还利用 cell wall distance 加速穿越。

`map` 会维护 `left/right/dim/idd` 等局部细分状态，最终得到当前点所在 subdivision cell 的局部位置 `gP`、尺寸 `gDim` 和 cell id。`DISPLAY_HOLES` 下会在顶部或侧面挖槽。`trace` 中每步调用 `map` 后，不是直接 `t += d`，而是 `t += min(d, gCD)`；`gCD` 是到当前 cell 边界的距离。这能避免在空旷区域被局部小几何的保守距离拖慢。

材质部分也值得拆：Common 里放 GGX/Schlick/Smith 相关函数，Image 里叠加 soft shadow、AO、soft reflection 和假 subsurface scattering。SSS 不是物理体积积分，而是沿方向采样少量距离场，让糖果色方块边缘有半透明暖光。教学上可把它写成“空间细分算法 + 近似材质摄影”的组合，而不是只归为 SDF box。

### 质量审计记录

审计结论：这是随机细分结构与 traversal-aware raymarch 的高级案例，源码没有明确统一许可证。它应与 `Cubic Dispersal` 成对放在 subdivision 学习路径里，本篇更强调 cell 边界辅助步进和材质整合。

教学拆解应围绕 `map` 与 `trace`：`map` 在 offset grid cell 内多轮随机 split，得到当前 subdivision cell 的局部坐标、尺寸、id 和到 cell wall 的距离；`trace` 每步用 `t += min(d, gCD)` 结合 SDF 距离和 cell 边界距离。Common 中的 GGX/Schlick/Smith、软阴影、AO、soft reflection 和假 SSS 再把方块场景包装成糖果色材质。

质量边界：代码宏和开关多，假 SSS 不是物理体积散射；宏组合还缺截图对照。手册中应提炼随机 split 伪代码，并说明 `gCD` 对 traversal 的意义。
