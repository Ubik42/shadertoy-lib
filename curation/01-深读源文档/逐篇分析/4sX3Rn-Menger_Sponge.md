# Menger Sponge

```yaml
id: 4sX3Rn
name: Menger Sponge
author: iq
source_url: https://www.shadertoy.com/view/4sX3Rn
local_folder: assets/love-top-1000/000138-4sX3Rn-Menger_Sponge
thumbnail: assets/love-top-1000/000138-4sX3Rn-Menger_Sponge/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_menger_sponge_mit
```

## 简介

一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。

## 视觉理解

画面是经典 Menger Sponge 分形立方体：外轮廓是大立方，内部递归挖出方形孔洞，材质上带有小色块和遮蔽细节。相机绕立方体慢速旋转，重点展示四层迭代后的孔洞结构。

原始标签包括：3d, raymarching, fractal, menger, vr。原始描述说明它实现了 4 次迭代的著名分形结构，并链接 iq 的 Menger 文章。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，另有 `mainVR()` 入口。源码开头是 MIT License。

核心建模在 `map(p)`。它先用 `sdBox(p, vec3(1.0))` 定义外部立方，再循环 4 次做 Menger 递归：每轮把空间按 3 倍缩放，用 `mod(p*s, 2.0)-1.0` 得到重复单元，计算 `da/db/dc` 三组通道孔洞距离，然后用 `c > d` 更新当前距离场。返回的 `vec4` 不只包含距离，还把局部遮蔽/材质层级写进 y/z 通道。

`intersect()` 先用 `iBox()` 计算射线与外包盒的进入/离开距离，只在包围盒内部 sphere trace，最多 64 步。`softshadow()` 也先裁剪到包围盒，避免对无限空间浪费步进。`calcNormal()` 使用中心差分求 normal。`render()` 把分形层级 `tmat.z` 映射成 cosine 材质色，并用 direct light、soft shadow、sky/back light、occ 和 Fresnel-like specular 组合出立方体质感。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与其它 Menger / box-folding fractal 条目建立交叉引用。
- 在前端主题中标注 `MIT`, `menger`, `raymarching-sdf`, `vr-entry`。
- 以后可补一张图标注外包盒、递归孔洞和材质层级通道。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。

学习要点：
- 这篇是 MIT 授权的经典 Menger Sponge 分形 SDF 基准模板，适合做教学复写。
- `map` 先用 `sdBox` 定义有限外部立方，再做 4 次 Menger 递归挖孔。
- 每轮 3 倍缩放、`mod(p*s,2)-1` 得到重复单元，`da/db/dc` 表示三方向十字孔洞距离。
- `max/min` 组合把通道从实体里切出，分形复杂度来自递归空间重复而非噪声。
- `intersect` 和 `softshadow` 都先用外包盒裁剪，只在有限空间 sphere trace，显著减少空步。
- `map()` 返回 `vec4(distance, occ, layer, extra)`，把距离、遮蔽和分形层级一起传给 shading。
- `mainVR()` 复用 `render()`，说明渲染核心可与屏幕入口解耦。

练习方向：
- 先实现外部 box 和包围盒求交，只在盒内 raymarch，并输出进入距离、离开距离和是否命中盒体；有限分形必须先裁剪空空间，否则大量步数会浪费在外部空域。
- 在 `map` 中只保留外部 `sdBox`，做一次普通立方体渲染，确认法线、阴影和相机都正常；再加入一轮 Menger 挖孔，避免把基础 raymarch bug 误判为分形公式问题。
- 加入一轮 Menger 挖孔后，输出 `da/db/dc` 的调试色，理解三方向十字通道如何从实体立方中切出；建议画出 x/y/z 三组通道分别打开时的结果。
- 逐步增加到 2、3、4 轮，记录复杂度、平均步数、近景细节和远处 alias 的变化，而不是盲目加迭代；同时观察固定 epsilon 在不同层级下是否过粗或过细。
- 把 `map` 从 float 改成 vec4 或结构化返回，加入 layer、occ、材质线索，并在 shading 里用伪色验证它们的作用；分形 SDF 教学不能只讲距离，还要讲“距离函数如何把层级信息带给材质”。
- 为 `intersect` 和 `softshadow` 都加入外包盒裁剪，对比有无裁剪时的步数和阴影成本；这条 shader 的工程价值很大一部分来自有限空间优化。
- 练习一个可调层级版本：把迭代次数作为常量档位切换，给 1-4 层分别配截图和性能说明；这样可以形成后续 box-folding/fractal raymarch 案例的基准表。
- 复用同一个 `render()` 写普通屏幕入口和 VR/多相机入口，练习渲染核心与输出入口解耦。文档中保留 MIT 授权信息，并把它作为 Menger Sponge 教学复写模板。
- 增加 Menger iteration inspector。显示外部 `sdBox`、每轮 3 倍缩放、`mod(p*s,2)-1` 单元、`da/db/dc` 三方向通道和孔洞组合结果。
- 做 bounding-box march 面板。显示 `iBox` 进入/离开距离、盒内 sphere tracing、外部空射线裁剪、`intersect` 步数和 `softshadow` 裁剪收益。
- 建 `map` 返回通道调试。分别输出 distance、occ、layer、extra、材质色和 shading 中这些通道如何被使用。
- 做层级/性能对照。1/2/3/4 次迭代分别展示细节、步数、epsilon、alias 和近景复杂度。
- 前端展示建议：提供 Menger-iteration stepper、box-clipped raymarch debugger、distance/occ/layer channel views、iteration-performance matrix、VR-entry/render-core note、MIT license badge 和“分形 SDF 基准模板”提示。

## 其他信息

### 可复用技巧

- 对有限物体先做外包盒求交，再在盒内 raymarch，可以减少空空间步进。
- `map()` 返回 `vec4(distance, occ, layer, extra)`，能把几何、遮蔽和材质层级一起传给 shading。
- Menger 的核心是 3 倍缩放重复和三方向十字孔洞距离的 max/min 组合。
- `mainVR()` 单独复用 `render()`，说明渲染核心应与普通屏幕入口解耦。

### 局限

- 只做 4 次迭代，近距离看仍是固定复杂度分形。
- 场景是纯展示，没有交互参数和可切换迭代层数。
- 授权为 MIT，可复用时保留版权与许可文本。

### 二次复查记录

这条是“经典分形 SDF 模板”的基准案例。`map(p)` 先用 `sdBox` 定义外部立方，再循环 4 次进行 Menger 递归：空间按 3 倍缩放，`mod(p*s, 2.0)-1.0` 得到重复单元，三组 `da/db/dc` 表示沿不同轴向挖出的十字通道，最后用 max/min 组合把孔洞从实体里切出来。它适合用来讲分形 SDF 的递归空间折叠，而不是讲随机噪声。

工程结构上也很干净。`intersect()` 先通过 `iBox()` 求射线与外包盒交段，只在 `vec3(1.05)` 附近的有限空间里 sphere trace；`softshadow()` 同样先裁剪到外包盒。对有限分形来说，这是很重要的性能模式，因为大量屏幕射线根本不会碰到物体，先做包围盒可以避免在空空间浪费步进。

`map()` 返回 `vec4` 而不只是 float，教学时也要强调：x 是距离，y/z 存遮蔽和层级类信息，`render()` 用 `tmat.z` 做 cosine 材质色，用 `tmat.y` 参与 occ/ambient。它展示了“距离场查询同时返回材质线索”的常见写法。由于源码带 MIT License，这条还适合在本地教学库中作为可改写参考模板，用来对照其它授权更受限的 Shadertoy 案例。

### 质量审计记录

审计结论：这是 MIT 授权的经典 Menger Sponge 分形 SDF 模板，应放在 geometry.space-repetition-folding / fractal SDF baseline 节点。它是库里适合教学复写的基准条目。

教学拆解应从三点展开：`map` 先用外部 box 定义有限物体，再用 4 次 3 倍缩放、`mod` 重复和三方向通道距离组合挖出 Menger 孔洞；`intersect` 和 `softshadow` 都先用外包盒裁剪，只在有限空间 sphere trace；`map` 返回 `vec4`，把距离、遮蔽和分形层级一起交给 shading。这个结构能说明分形 SDF 不只是距离函数，还需要性能裁剪和材质信息返回。

质量边界：只演示固定 4 次迭代，不提供运行时层级参数；近景复杂度有限。手册中应保留 MIT 来源，并把它作为其它 box-folding/fractal raymarch 案例的对照模板。
