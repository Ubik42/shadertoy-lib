# RME4 - Crater

```yaml
id: MlSBDt
name: RME4 - Crater
author: patu
source_url: https://www.shadertoy.com/view/MlSBDt
local_folder: assets/love-top-1000/000157-MlSBDt-RME4_-_Crater
render_sample: artifacts/render-samples/MlSBDt-RME4_-_Crater.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是橙褐色大气中的巨大陨石坑。相机从坑口斜上方观察，中心是暗色圆形凹陷，边缘有粗糙岩壁和远处薄雾，整体像一张低太阳角度的火星地貌。

## 代码理解

单 Image pass，地貌由一个被噪声扰动的平面和环形坑体 SDF 构成。`noise_3` 与 `fbm` 生成 3D 噪声；`scene(p)` 先用 `localNoise` 扰动高度，把平面设为 `p.y`，再用指数型 `smin` 把平面和 `length(p)-25` 的大圆形坑壁平滑融合，并用 `max(..., -length(p)+29+localNoise)` 限制成环形坑结构。

渲染器默认使用 `enchancedRayMarcher`。它不是简单 `t += d`，而是带 over-relaxation 的 sphere tracing：维护 `omega=1.3`、上一半径、步长和 candidate error，若检测到 SOR 失败就回退步长并降到 `omega=1`。它记录像素半径阈值下误差最小的 candidate t，最后用 candidate 作为命中距离，减少远距离地形闪烁。

`softShadow` 对光线方向最多 125 步采样地形距离，`getNormalHex` 用单边差分求法线，`getAO` 沿法线向外采样估算环境遮蔽。`Sky` 用太阳方向和地平线颜色混出暖色天空。`doColor` 则用橙色材质、diffuse/specular 和光照近似给坑壁着色。

主函数让相机绕原点旋转：`ro=(cos(-t*.1)*48,18,sin(-t*.1)*48)`，看向 crater 中心。最后按距离混合天空雾，并做轻微 vignette/gamma。

## 重写简介

一个程序化陨石坑地貌 shader。它用噪声平面与大圆形坑壁 SDF 平滑融合，再通过 over-relaxed raymarch、软阴影、AO、暖色天空和距离雾渲染出橙褐色 crater landscape。

## 可复用技巧

- 平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。
- Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。
- 用距离雾混天空能让单一地貌更有尺度感。
- 大尺度地形的 normal/AO 可以用较粗采样，视觉上仍然稳定。

## 局限

- 场景主要是一个中心 crater，缺少多层地貌变化。
- 材质较简单，岩石纹理主要来自几何噪声和光照。
- `vol` 从音频/纹理通道读取但实际视觉贡献很弱。
