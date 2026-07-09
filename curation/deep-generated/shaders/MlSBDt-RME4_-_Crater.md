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

## 二次复查记录

这条应放进“地貌距离场：噪声平面、径向坑壁与 over-relaxed sphere tracing”章节。`scene(p)` 先用 `fbm(p/10)` 给平面高度加局部扰动，再用指数 `smin` 把平面和 `length(p)-25` 的大圆形坑壁融合，最后用外部 `max` 裁出环形 crater 结构。

最值得教学的是 `enchancedRayMarcher`。它使用 `omega=1.3` 做 over-relaxation，但会检测 SOR 失败：若当前步长和上一半径关系说明跨过了表面，就回退步长并把 `omega` 降回 1。它还维护 `candidate_error/candidate_t`，最终返回误差最小的候选命中，改善远距离地形闪烁和效率。

光照链路比较基础但完整：`softShadow` 沿光线多步采样 crater 距离，`getNormalHex` 用单边差分求法线，`getAO` 沿法线外推，`Sky` 给暖色天空和太阳方向，最后按距离雾混合天空。手册中应把它作为“地貌 march 稳定性”案例，而不是复杂岩石材质案例。

## 后续复查重点

- 标签建议：crater landscape、terrain SDF、smooth min、over-relaxed sphere tracing、candidate error、distance fog。
- 手册中建议单独解释 SOR 失败回退和 candidate hit 的意义。
- 可和 Desert Sand 对比：沙丘偏 height-field 和微表面，本条偏径向地貌 SDF 和 marcher 稳定性。

## 质量审计记录

审计结论：这是一个 crater 地貌 SDF 与 over-relaxed marcher 教学案例，源码没有明确统一许可证。它的重点是径向坑壁和噪声平面如何构成地貌，以及 marcher 如何在远距离地形中保持稳定。

教学拆解应把 `scene` 与 `enchancedRayMarcher` 分开：`scene` 用 fbm 扰动平面，再用指数 `smin` 融合 `length(p)-25` 的坑壁并裁出环形；marcher 使用 `omega=1.3` 加速，但检测 SOR 失败后回退并降到普通步进，同时维护误差最小的 candidate hit。

质量边界：地貌内容集中在一个大坑，材质较简单；`vol` 等输入贡献弱。手册中应把它作为“地貌 SDF + 稳定 march”的案例，而不是复杂火星材质。
