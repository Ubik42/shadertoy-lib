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

## 简介

一个程序化陨石坑地貌 shader。它用噪声平面与大圆形坑壁 SDF 平滑融合，再通过 over-relaxed raymarch、软阴影、AO、暖色天空和距离雾渲染出橙褐色 crater landscape。

## 视觉理解

截图是橙褐色大气中的巨大陨石坑。相机从坑口斜上方观察，中心是暗色圆形凹陷，边缘有粗糙岩壁和远处薄雾，整体像一张低太阳角度的火星地貌。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，地貌由一个被噪声扰动的平面和环形坑体 SDF 构成。`noise_3` 与 `fbm` 生成 3D 噪声；`scene(p)` 先用 `localNoise` 扰动高度，把平面设为 `p.y`，再用指数型 `smin` 把平面和 `length(p)-25` 的大圆形坑壁平滑融合，并用 `max(..., -length(p)+29+localNoise)` 限制成环形坑结构。

渲染器默认使用 `enchancedRayMarcher`。它不是简单 `t += d`，而是带 over-relaxation 的 sphere tracing：维护 `omega=1.3`、上一半径、步长和 candidate error，若检测到 SOR 失败就回退步长并降到 `omega=1`。它记录像素半径阈值下误差最小的 candidate t，最后用 candidate 作为命中距离，减少远距离地形闪烁。

`softShadow` 对光线方向最多 125 步采样地形距离，`getNormalHex` 用单边差分求法线，`getAO` 沿法线向外采样估算环境遮蔽。`Sky` 用太阳方向和地平线颜色混出暖色天空。`doColor` 则用橙色材质、diffuse/specular 和光照近似给坑壁着色。

主函数让相机绕原点旋转：`ro=(cos(-t*.1)*48,18,sin(-t*.1)*48)`，看向 crater 中心。最后按距离混合天空雾，并做轻微 vignette/gamma。

### 教学拆解建议

- 标签建议：crater landscape、terrain SDF、smooth min、over-relaxed sphere tracing、candidate error、distance fog。
- 手册中建议单独解释 SOR 失败回退和 candidate hit 的意义。
- 可和 Desert Sand 对比：沙丘偏 height-field 和微表面，本条偏径向地貌 SDF 和 marcher 稳定性。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。

学习说明：

一个程序化陨石坑地貌 shader。它用噪声平面与大圆形坑壁 SDF 平滑融合，再通过 over-relaxed raymarch、软阴影、AO、暖色天空和距离雾渲染出橙褐色 crater landscape。

学习要点：
- 这是 crater 地貌 SDF 与 over-relaxed marcher 教学案例，重点是径向坑壁和稳定步进，不是复杂岩石材质。
- `scene(p)` 用 fBM 扰动平面，再用指数 `smin` 融合 `length(p)-25` 的大圆形坑壁，并用外层 `max` 裁出环形结构。
- `enchancedRayMarcher` 用 `omega=1.3` 加速步进，同时检测 SOR 失败，跨过表面时回退并降为普通步进。
- `candidate_error/candidate_t` 记录误差最小候选命中，可改善远距离地貌闪烁和稳定性。
- soft shadow、粗法线/AO、暖色天空和距离雾足以让单一 crater 读出尺度。

练习方向：
- 第一阶段先只写地貌距离函数，不处理光照。用一个噪声平面作为地表高度，再用 `length(p.xz)-R` 或类似径向项塑造坑壁，把“平面高度”“径向坑壁”“融合后的最终距离”分别用颜色或剖面图输出，确认 crater 是由大尺度 SDF 结构建立的，而不是靠贴图画出来的。
- 第二阶段练习平滑融合与裁切。把平面和圆形坑壁用指数 `smin` 融合，再用外层 `max` 或其他组合方式裁出环形坑结构；逐步改变融合半径，观察坑缘从硬切边到缓坡过渡的变化。这个练习要重点记录 SDF 组合如何影响 marcher 步长，而不仅是外观。
- 第三阶段对比普通 sphere tracing 和 over-relaxed marcher。先实现标准 `t += d`，记录平均步数、远处闪烁和坑缘漏检；再加入 `omega=1.3` 的 over-relaxation，观察效率提升；最后故意把 `omega` 提高，触发跨越表面的失败条件，理解回退逻辑为什么必要。
- 第四阶段可视化 `candidate_error/candidate_t`。把误差最小候选命中区域染成特殊颜色，或者输出 candidate 与最终 hit 的距离差，专门观察远距离地形、浅角度射线和坑壁边缘处的稳定性。这一步能说明“看起来只是一个 crater”的 shader 其实也在解决数值稳定问题。
- 第五阶段按层恢复画面：先只保留 crater silhouette 和天空，再加入距离雾建立尺度；随后加入 soft shadow、AO、粗糙 specular 和暖色天空。每加一层都截图比较，整理“几何结构、空气透视、接触遮蔽、方向光”对地貌可信度的贡献。
- 复用时把它定位为“地貌 SDF + marcher 稳定性”练习。`vol` 之类音频/纹理读取对视觉主体贡献很弱，可以在笔记中记录但不要按音频响应归类；更适合把它和沙丘高度场、峡谷 raymarch、行星表面坑洞做横向比较。
- 增加 crater SDF layer peel。噪声平面、径向坑壁、指数 `smin` 融合、外层 `max` 环形裁切、最终距离和剖面曲线逐层显示。
- 做 over-relaxation stepper。普通 `t+=d`、`omega=1.3`、SOR 失败检测、回退步长、降为 `omega=1` 和最终步数同屏比较。
- 建 candidate hit 可视化。`candidate_error`、`candidate_t`、最终 hit、远距离浅角 ray、坑缘稳定性和闪烁风险热力图并排。
- 做地貌成片层剥离。silhouette、normal、AO、soft shadow、暖色天空、距离雾、vignette/gamma 和最终 crater landscape 独立开关。
- 前端展示建议：提供 crater-distance cross-section、SOR marcher debugger、candidate-hit heatmap、terrain-shading layer peel、distance-fog scale controls 和“地貌 SDF 稳定步进非复杂岩石材质”提示。

## 其他信息

### 可复用技巧

- 平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。
- Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。
- 用距离雾混天空能让单一地貌更有尺度感。
- 大尺度地形的 normal/AO 可以用较粗采样，视觉上仍然稳定。

### 局限

- 场景主要是一个中心 crater，缺少多层地貌变化。
- 材质较简单，岩石纹理主要来自几何噪声和光照。
- `vol` 从音频/纹理通道读取但实际视觉贡献很弱。

### 二次复查记录

这条应放进“地貌距离场：噪声平面、径向坑壁与 over-relaxed sphere tracing”章节。`scene(p)` 先用 `fbm(p/10)` 给平面高度加局部扰动，再用指数 `smin` 把平面和 `length(p)-25` 的大圆形坑壁融合，最后用外部 `max` 裁出环形 crater 结构。

最值得教学的是 `enchancedRayMarcher`。它使用 `omega=1.3` 做 over-relaxation，但会检测 SOR 失败：若当前步长和上一半径关系说明跨过了表面，就回退步长并把 `omega` 降回 1。它还维护 `candidate_error/candidate_t`，最终返回误差最小的候选命中，改善远距离地形闪烁和效率。

光照链路比较基础但完整：`softShadow` 沿光线多步采样 crater 距离，`getNormalHex` 用单边差分求法线，`getAO` 沿法线外推，`Sky` 给暖色天空和太阳方向，最后按距离雾混合天空。手册中应把它作为“地貌 march 稳定性”案例，而不是复杂岩石材质案例。

### 质量审计记录

审计结论：这是一个 crater 地貌 SDF 与 over-relaxed marcher 教学案例，源码没有明确统一许可证。它的重点是径向坑壁和噪声平面如何构成地貌，以及 marcher 如何在远距离地形中保持稳定。

教学拆解应把 `scene` 与 `enchancedRayMarcher` 分开：`scene` 用 fbm 扰动平面，再用指数 `smin` 融合 `length(p)-25` 的坑壁并裁出环形；marcher 使用 `omega=1.3` 加速，但检测 SOR 失败后回退并降到普通步进，同时维护误差最小的 candidate hit。

质量边界：地貌内容集中在一个大坑，材质较简单；`vol` 等输入贡献弱。手册中应把它作为“地貌 SDF + 稳定 march”的案例，而不是复杂火星材质。
