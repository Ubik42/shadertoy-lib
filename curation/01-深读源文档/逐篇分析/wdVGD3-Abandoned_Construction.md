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
```

## 简介

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

## 视觉理解

画面是一个穿行在废弃砂石结构里的第一人称镜头。场景由大量浅色、沙尘感的挤出砖块组成，砖块排列像 herringbone 人字纹；上方有强日照、天空云层和雾尘，整体像未完工或废弃建筑遗迹。

原始标签包括：raymarching, grid, pattern, block, sand, herringbone。这个 shader 的学习价值集中在“非方格图案如何转成三维挤出结构”。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 把 `herringbone3D()` 单独做图解，展示 skew grid 中四个候选砖块的定位关系。
- 做一个固定相机预览，方便前端查看器里对比图案、几何和材质层。
- 和 `2D SDF Quadtree Prisms` 建立“2D 图案挤出为 3D 结构”专题关联。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、云、雾、烟与体积积分。难度 5，定位：参考样本。

学习说明：

程序化 herringbone 建筑场景 shader。它先在二维 skewed grid 中构造 3x2 砖块人字纹，再用高度图挤出成三维砌块，并结合路径挖空、砂石材质、软阴影、AO、天空云层和体积尘雾，形成穿越废弃建筑的动态镜头。

学习要点：
- 非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。
- 图案类 2D SDF 可先做 opExtrusion，再叠加高度场和挖空逻辑，快速变成三维建筑模块。
- 用全局 objID 保存最近对象距离，后续材质可以在对象交界处做平滑混合。
- 低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

练习方向：
- 第一阶段单独复刻 `herringbone3D`。用 `skewXY/unskewXY` 在倾斜网格中找到少量候选砖块，输出候选 id、局部坐标、最近砖块和 2D 砖形距离。
- 第二阶段画 skew grid 调试图：原始 uv、skew 后坐标、unskew 回世界的位置和候选砖块边界并排显示。非正交图案的关键是把查找问题转回规则网格。
- 第三阶段从图案到挤出。把圆角 2D 砖形接入 `opExtrusion`，先用固定高度生成规则砌块，再用 `hm(id)` 量化高度图做高低起伏、空心块和破损变化。
- 第四阶段加入通道路径。用 `path(z)` 压低相机通道区域，显示路径中心线、被压低区域、普通砖块高度和可通行空间，说明镜头如何穿过砖块场。
- 第五阶段组织 `map` 与材质 ID。把沙地 terrain、砖块和路径区域用 smooth min 混合，同时记录 `bID/objID`，供后续材质混合、bump、AO 和 shadow 使用。
- 第六阶段恢复废弃工地氛围。几何稳定后逐层加砂石 bump、AO、soft shadow、天空云层、太阳散射和沿主 ray 的尘雾采样，记录每层对废弃感的贡献。
- 第七阶段做结构替换：把 herringbone 砖块换成直铺砖、蜂窝块或破碎混凝土块，保留 path、挤出和材质框架。这样能验证可复用的是“2D 图案挤出成空间”方法。
- 第八阶段写学习边界。明确核心是“平面 herringbone 图案 -> SDF 挤出建筑空间”，不是 mesh 建筑或真实拓扑；废弃感来自材质、雾和镜头包装。

## 其他信息

### 可复用技巧

- 非正交图案可以通过 skew / unskew 转回规则网格求最近候选，减少采样数量。
- 图案类 2D SDF 可先做 `opExtrusion`，再叠加高度场和挖空逻辑，快速变成三维建筑模块。
- 用全局 `objID` 保存最近对象距离，后续材质可以在对象交界处做平滑混合。
- 低成本体积尘雾可以只沿主 ray 采样噪声，并按距离光源的衰减做简单加权。

### 局限

- 单 pass 很长，很多工具函数来自作者其它示例，学习时需要先抓住 `herringbone3D -> map -> trace -> shade` 主线。
- 几何全部程序生成，没有可导出的真实模型拓扑。
- 视觉高度依赖输入纹理和作者手调参数，直接换纹理可能会破坏砂石质感。

### 二次复查记录

### 学习定位

这个案例适合放在“2D 图案挤出为 3D 场景”的章节。它把人字铺装图案、路径地形、尘雾和废弃工地氛围合成一个完整场景，核心学习点是如何从平面图案规则发展成可 raymarch 的建筑/地表结构。

### 源码确认

源码主线是 `path -> hm -> herringbone3D -> map -> trace -> shade`。`skewXY` / `unskewXY` 把人字图案放进倾斜网格求最近砖块，`sBoxS` 生成圆角 2D 砖形，`opExtrusion` 挤出高度，`hm` 用路径和噪声控制局部起伏。`objID`、`bID` 在 `map` 中记录最近对象信息，后续用于材质混合、bump、AO、softShadow、mist 和 sky。

### 和相邻案例的区别

它与单纯高度场不同，砖块边界是真正进入 SDF 距离函数的；与完整建筑模型不同，它没有 mesh 拓扑，所有结构都由平面图案和挤出高度生成。和 `2D SDF Quadtree Prisms` 类条目相比，它更强调场景氛围和材质层，而不仅是几何数据结构。

### 学习建议

建议先单独读 `herringbone3D`，把 skew 网格、候选砖块和 id 关系画成图；再看 `map` 如何把铺装、路径和地表组合起来。复用时可以先替换 `sBoxS` 的 2D 图案，而不是直接改整套 shading，这样最容易看到“图案到空间结构”的迁移效果。

### 质量审计记录

审计结论：这是 2D herringbone 图案挤出为 3D 建筑场景的案例，应放在 geometry.sdf-primitives-composition / 2d pattern extrusion into scene 节点。它不是普通地形，也不是 mesh 建筑，而是把平面铺装规则、路径高度和 SDF 挤出组织成废弃工地空间。

教学拆解应围绕 `herringbone3D()`：`skewXY/unskewXY` 把人字图案放入倾斜网格，只检查少量候选砖块；`sBoxS` 生成圆角 2D 砖形，`opExtrusion` 把 2D 距离按 `hm(id)` 的量化高度挤成 3D 砌块；`map()` 再把沙地 terrain、砖块和路径压低区域用 smooth min 混合，并记录 `bID/objID` 供材质、bump、AO 和 shadow 使用。天空、雾尘和太阳散射负责废弃场景氛围。

质量边界：图案和材质强手调，没有真实拓扑可导出。手册中应配 skew grid 候选砖块图，作为“平面图案 -> 三维结构”的学习页。
