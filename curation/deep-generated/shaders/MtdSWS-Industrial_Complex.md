# Industrial Complex

```yaml
id: MtdSWS
name: Industrial Complex
author: Shane
source_url: https://www.shadertoy.com/view/MtdSWS
local_folder: assets/love-top-1000/000162-MtdSWS-Industrial_Complex
render_sample: artifacts/render-samples/MtdSWS-Industrial_Complex.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暖色灯光下的抽象工业走廊，画面有重复的墙板、孔洞、柱子、栏杆和远处结构。材质带粗糙金属/混凝土质感，边缘暗线明显，空间纵深强。

## 代码理解

单 Image pass，输入一张纹理用于三平面采样和 bump。整体是沿相机路径前进的重复工业空间，`FAR=50`，`WARM` 和 `SHOW_DETAILS` 默认启用。

`camPath(t)` 用 sin/cos 在 x/y 上摆动，z 方向随时间前进。`lattice(p)` 是主体距离场：先用 `mod(p, vec3(32,16,32))` 重复空间，再组合洞口、地板、墙板窗口、栏杆、立柱、圆柱和方柱孔洞等结构。`Menger(q)` 生成类似 Menger/Void Cube 的局部细节，并写入 `objID/bObjID` 供材质分支使用。

`map(p)` 对场景做整体偏移后调用 lattice，返回略缩放的距离。`trace` 最多 80 步。命中后，`nr` 估算法线并同时做边缘检测；`cao`、`softShadow`、`envMap`、`blackbodyPalette` 分别负责环境遮蔽、软阴影、环境反射和暖色雾光。

材质侧有两类 bump：`tex3D` 从 `iChannel0` 做三平面纹理采样，`bumpFunction` 根据地板 tile 或高频 `Menger(p*4)` 生成函数 bump。`doBumpMap` 把函数 bump 与边缘检测叠加，使墙面、地板和梁柱都带有雕刻感。

主函数里相机看向路径前方，灯光位置也取更远的路径点并翻转 x，形成“前方有暖光”的走廊氛围。命中后综合漫反射、高光、Fresnel、环境反射、边缘暗化和 warm haze，最后 sqrt gamma 输出。

## 重写简介

一个重复工业走廊 raymarch 场景。它用周期 lattice 距离场组合墙板、栏杆、柱子和孔洞，再用 Menger 细节、三平面纹理 bump、边缘检测和暖色雾光塑造纵深。

## 可复用技巧

- 大型走廊适合沿 z 方向周期重复，用相机路径制造持续飞行感。
- 函数 bump 和纹理 bump 可以叠加：前者给几何语义，后者给材质粗糙度。
- 边缘检测结果不仅能画线，也能参与暗化和 bump 强度，让硬表面更清晰。

## 局限

- 工业结构是抽象重复模型，不对应真实建筑布局。
- 视觉复杂度依赖大量经验 SDF 组合，局部结构含义需要读代码才能完全确认。

## 二次复查记录

这条应放进“硬表面环境：周期 lattice、细节距离场与材质 bump”章节。`camPath` 控制相机沿走廊前进，`map` 把点按路径偏移后送入 `lattice`，而 `lattice` 用 `mod` 重复空间并组合墙板、地板、栏杆、立柱、洞口和圆柱/方柱结构，形成可无限飞行的工业空间。

细节层由 `Menger`、`objID` 和 `bObjID` 负责。`Menger(q)` 不只是装饰几何，它还写入对象 id，后续材质和 bump 分支可以知道当前点属于哪类结构。`nr` 在求法线时同步做边缘检测，`bumpFunction` 再把高频 Menger 或地板 tile 作为函数 bump，最后与 `tex3D` 三平面纹理 bump 叠加。

教学上它适合说明“硬表面复杂感通常来自几何重复、边缘识别、函数 bump、纹理 bump、雾光和反射共同堆叠”。`blackbodyPalette` 和暖色 haze 让远处结构融入光雾，`envMap` 与 Fresnel 提供金属/混凝土的粗反射感。它是工业环境系统案例，不是单个 SDF primitive 教程。

## 后续复查重点

- 标签建议：industrial corridor、periodic lattice、Menger detail、edge detection、triplanar bump、warm haze。
- 手册中建议拆成“主几何 lattice”和“表面细节/bump/雾光”两层讲。
- 可和 Maze Lattice 对比：本条偏环境走廊和材质堆叠，Maze Lattice 偏随机拓扑与贴面。

## 质量审计记录

审计结论：这是一个抽象工业走廊大场景案例，源码没有明确统一许可证。它的学习重点是周期 lattice 环境、Menger 细节、obj id 材质分支、边缘检测、函数/纹理 bump 与暖色雾光的系统组合。

教学拆解应先建立主结构：`camPath` 决定飞行路线，`lattice` 用 z 向重复和硬表面 primitive 生成墙板、地板、栏杆、柱子和孔洞。第二层再讲 `Menger` 如何提供局部细节并写入 `objID/bObjID`，`nr` 如何在求法线时提取边缘，`bumpFunction` 与 `tex3D` 如何把函数 bump 和三平面纹理 bump 叠加。

质量边界：结构是抽象工业风，不对应真实建筑逻辑；视觉复杂度依赖大量经验组合。手册中应把它作为硬表面环境系统案例，和 Maze Lattice 放在同一组对照学习。
