# Monster

```yaml
id: 4sX3R2
name: Monster
author: iq
source_url: https://www.shadertoy.com/view/4sX3R2
local_folder: assets/love-top-1000/000217-4sX3R2-Monster
render_sample: artifacts/render-samples/4sX3R2-Monster.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图里是两个对称的复杂有机壳状形体，像带条纹、褶皱和细刺的程序雕塑。材质偏象牙白和金色，背景是模糊 cubemap 环境。它不是传统模型，而是通过迭代折叠距离场生成的高细节形体。

## 代码理解

`map` 是核心：它把点反复取绝对值、乘旋转/缩放矩阵 `mm`，循环 22 次，同时记录 orbit trap 值 `m` 和一个材质辅助量 `h`。最终距离是 `(length(p)-0.25)/k`，因此主体来自折叠迭代产生的分形/有机形状。`intersect` 做 100 步 raymarch，`calcNormal` 用差分法线，`calcAO` 用随机半球附近采样近似环境遮蔽。

材质部分根据 orbit trap 和 `h` 混合象牙/金色条带。光照不靠点光源，而是从 cubemap 随机采样 32 个方向做 diffuse，再用 `reflect` 采 cubemap 做强 specular。时间轴会修改矩阵、相机和目标点，让形体慢慢变形/旋转。

## 重写简介

一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。

## 可复用技巧

- orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。
- cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。
- 变形矩阵随时间变化时，分形形体能产生“活体雕塑”式动画。

## 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖 cubemap 环境。
