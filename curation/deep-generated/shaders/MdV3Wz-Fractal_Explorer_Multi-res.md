# Fractal Explorer Multi-res.

```yaml
id: MdV3Wz
name: Fractal Explorer Multi-res.
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdV3Wz
local_folder: assets/love-top-1000/000165-MdV3Wz-Fractal_Explorer_Multi-res_
render_sample: artifacts/render-samples/MdV3Wz-Fractal_Explorer_Multi-res..png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是明亮的分形建筑/遗迹场景，近处有柱状结构，远处雾化成城市废墟般的空间。渲染效果完整，本地预览里交互相机停在默认位置，没有验证键鼠移动和音乐输入。

## 代码理解

四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。`Map` 先做 Mandelbox box fold，再用 `DBFoldParallel` 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 `orbitTrap` 写成颜色依据。

Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 `Map(camPos)<0.002` 做碰撞回退。鼠标拖拽更新旋转。

Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，`SphereRadius(t)` 随分辨率调整命中半径。Image pass 读取 `iChannel1` 的低分辨率距离 `recDis`，把它作为精细 `Scene` 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。

Image pass 负责最终光照：用 noise texture 生成雾状 sky，`Shadow` 做少步软阴影，`GetNormal` 用距离估计法线，`DoLighting` 混合太阳光、背光、specular 和 ambient。材质颜色由 `orbitTrap` 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。

## 重写简介

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

## 可复用技巧

- 复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。
- 相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。
- Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

## 局限

- 本地渲染只验证默认视角，键鼠浏览和音乐输入没有在截图里体现。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 `_`。
