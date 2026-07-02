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
