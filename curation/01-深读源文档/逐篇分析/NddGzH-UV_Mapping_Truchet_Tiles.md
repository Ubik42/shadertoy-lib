# UV Mapping Truchet Tiles

```yaml
id: NddGzH
name: UV Mapping Truchet Tiles
author: byt3_m3chanic
source_url: https://www.shadertoy.com/view/NddGzH
local_folder: assets/love-top-1000/000128-NddGzH-UV_Mapping_Truchet_Tiles
thumbnail: assets/love-top-1000/000128-NddGzH-UV_Mapping_Truchet_Tiles/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_uv_truchet_tiles_restricted
```

## 简介

一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。

## 视觉理解

画面是复杂的三维 Truchet 管状结构：大量弧形管段互相穿插，表面有黑白纹路和彩色齿轮/圆弧图案，整体像高密度的 Lisa Frank 贴纸风格分形雕塑。视觉核心是“曲面上的图案映射”，不是单纯的几何管道。

原始描述说明作者想分享如何给 tile set 做 UV map，并感谢 Fabrice。源码标明 CC BY-NC-SA 3.0。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`drep()` 对空间做三维重复，`truchet()` 用两个 torus SDF 组成一块 Truchet 管段，`map()` 在两个互相旋转的 repeated domain 中选最近的管段，并把命中的局部坐标 `hit`、tile id `sid`、checker 和方向 `sdir` 存到全局变量。

`render()` 做最多 150 步 raymarch。命中后，关键不是普通着色，而是从命中的局部 Truchet arc 反推出 UV：先比较 `hp-hlf` 和 `hp+hlf` 找最近 arc center，再用 `atan(g3.y,g3.x)` 得到管截面角，用 `atan(hp.z, length(g3.yx)-hlf)` 得到沿 Truchet 弧线的角，组成 `uv = vec2(angle, gz)`。然后在这个 UV 上生成小圆、齿轮、棋盘、旋转图案和 hue 颜色。

主函数支持鼠标旋转视角，默认镜头固定。它做两次 bounce：第一次命中会更新 `ref` 和 `FC`，第二次用于反射/雾化混合，最终 gamma 校正输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 将该条纳入“procedural UV mapping on SDF surfaces”学习路径。
- 可补图说明 nearest arc、tube angle、arc angle 三步如何组成 UV。
- 本地 renderer 需抽检 `^^`、反射 bounce 和鼠标旋转是否正常。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。

学习要点：
- 对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。
- atan() 可把管截面角和沿弧方向都转成连续 UV 轴。
- raymarch 命中时保存全局局部坐标/方向/id，是复杂材质计算的实用技巧。
- 两次反射 bounce 加上 fog，可以让抽象图案结构有更强空间深度。

练习方向：
- 第一阶段实现单个 torus arc。先不重复，只画一个弧形管段，显示局部坐标轴、管截面角、弧线方向和法线；确认后续 UV 推导依赖局部 frame。
- 第二阶段扩展到 repeated Truchet 管段。用 tile repeat 和方向选择生成 Truchet arc，在 `map()` 返回距离时保存 local hit、tile id、arc direction、checker 状态和最近候选；材质阶段必须能拿到这些几何上下文。
- 第三阶段计算最近 arc center。命中后判断最近弧心，用 `atan(g3.y,g3.x)` 得到管截面角，用 `atan(hp.z,length(g3.yx)-hlf)` 得到沿弧方向角；把两条 UV 轴分别用颜色和网格可视化。
- 第四阶段检测 UV 连续性。在跨 tile、跨弧段、弧线接缝和管背面处输出 UV 跳变热力图，确保图案不会突然翻转或断裂。
- 第五阶段逐层加图案。基于局部 UV 生成圆点、齿轮、棋盘、hue pattern 和方向条纹；每加一层都检查跨 tile 稳定性，并和世界坐标贴图对比。
- 第六阶段整理全局变量问题。把原本通过全局变量传递的 hit metadata 改写成显式 hit record 练习，记录工程化可读性提升。
- 第七阶段加入空间表现。恢复二次反射、fog、AO 和颜色变化，比较只看几何、只看 UV 图案、完整抽象空间三种结果。
- 最后把它定位为 SDF 曲面局部 UV 参数化案例：重点是最近 arc、截面角、弧向角和 hit metadata，不是普通 Truchet tile 重复。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 SDF 曲面局部 UV 参数化样本，适合放在 Truchet 几何和基础 raymarch 之后学习。
- 前端分层建议：显示 repeated Truchet 几何、hit metadata、最近 arc center、管截面角、弧向角、UV 网格、procedural pattern 和二次反射。
- 关键对照：世界坐标贴图、按法线贴图、局部 arc UV 贴图三种模式并排，能说明为什么曲面图案需要局部参数化。
- 工程边界：源码用全局变量传命中状态，工程化时应改成 hit record；`^^` 布尔异或也需要本地编译兼容检查。
- 前端展示建议：做成“Truchet Tube UV Mapping 页”，用最近弧心和两条角度轴的可视化解释贴图如何稳定跟随管面。

## 其他信息

### 可复用技巧

- 对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。
- `atan()` 可把管截面角和沿弧方向都转成连续 UV 轴。
- raymarch 命中时保存全局局部坐标/方向/id，是复杂材质计算的实用技巧。
- 两次反射 bounce 加上 fog，可以让抽象图案结构有更强空间深度。

### 局限

- CC BY-NC-SA 3.0 授权限制，复用时要保留署名、非商业和相同方式共享要求。
- 源码大量依赖全局变量承载命中状态，可读性不如显式结构体。
- `^^` 写法依赖 GLSL 布尔异或语义，本地编译链需要确认兼容。

### 二次复查记录

UV Mapping Truchet Tiles 是“在 SDF 曲面上建立稳定局部 UV”的核心案例。很多 raymarch shader 命中后只根据法线、位置或噪声上色，这条的重点更进一步：它先用 SDF 生成重复 Truchet 管道，再从命中点反推出曲面自己的二维坐标，让复杂图案真正贴在管子表面。

`map` 里有两个互相错位/旋转的 repeated domain。每个格子里用两个 torus SDF 组成 Truchet arc，并通过 hash、checker 和方向翻转制造变化。更重要的是，`map` 在返回距离的同时保存 `hit`、`sid`、`sdir`、`chx` 等命中状态。这个全局变量写法不够工程化，但在 Shadertoy 中很常见，因为材质阶段需要知道“刚才到底命中了哪个局部 tile、哪个方向的 arc”。

`render` 命中后，先根据局部点比较 `hp - hlf` 和 `hp + hlf`，判断它更接近哪一个 arc center；再用 `atan(g3.y, g3.x)` 得到管截面角，用 `atan(hp.z, length(g3.yx) - hlf)` 得到沿 Truchet 弧线方向的角。两个角组成 `uv`，后面的圆点、齿轮、棋盘和 hue pattern 才能稳定地跟着管面走。这里的难点不是 raymarch，而是“曲线管道的局部参数化”。

教学上它特别适合放在“从世界坐标噪声到表面 UV”的进阶节点：世界坐标纹理会在弯曲表面上显得漂浮或切割，而局部 UV 能让图案真正属于表面。它还加入 inversion 和二次反射，使空间结构更复杂，但主线仍是 SDF hit metadata -> local arc frame -> UV -> procedural pattern。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 SDF 曲面局部 UV 参数化案例，应放在 geometry.sdf-primitives-composition / procedural UV on curved SDF surfaces 节点。它的重点不是 Truchet 几何本身，而是 raymarch 命中后如何从局部 arc frame 推出稳定贴图坐标。

教学拆解应按 `map -> hit metadata -> local UV -> pattern` 展开：`drep()` 和两个 torus SDF 生成重复 Truchet 管段，`map()` 在返回距离时保存局部命中点、tile id、方向和 checker 状态；`render()` 命中后判断最近 arc center，用 `atan(g3.y,g3.x)` 得到管截面角，用 `atan(hp.z,length(g3.yx)-hlf)` 得到沿弧线方向角，两者组成 `uv` 后再生成小圆、齿轮、棋盘和 hue pattern。这个链路说明曲面图案需要属于局部表面，而不是简单世界坐标噪声。

质量边界：源码用全局变量传命中状态，工程上可读性一般；`^^` 布尔异或也要检查本地编译兼容。手册中应配最近 arc、截面角和弧线角的图示。
