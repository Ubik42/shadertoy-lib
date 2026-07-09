# Jupiter and Io

```yaml
id: XXjSRc
name: Jupiter and Io
author: edziewanowski
source_url: https://www.shadertoy.com/view/XXjSRc
local_folder: assets/love-top-1000/000199-XXjSRc-Jupiter_and_Io
render_sample: artifacts/render-samples/XXjSRc-Jupiter_and_Io.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红橙色的 Jupiter 占据大半画面，右上有小卫星 Io 经过边缘，背后是红色星尘和暗星空。Jupiter 表面有流动的云带和漩涡，光照来自右上，星球边缘有暖色大气辉光。

## 代码理解

这是 Common + Buffer A/B + Image 的 billboard planet 技法演示。Common 中内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep 过滤采样、simplex noise 和 Quake 风格 lava UV 扰动。Buffer A 生成 Jupiter 动态纹理：用噪声 mask 在两张 Jupiter 调色表之间混合，再叠加两组由噪声导数构造的旋涡速度场，把上一帧纹理按 `combinedVelocity` 回采样，形成行星云层的反馈流动。

Buffer B 是 sharpen pass，用中心减四邻域的方式增强纹理细节。Image pass 不是 raymarch 真球，而是用 `generateSphereSurfaceWithMask` 从屏幕圆盘恢复球面法线，再 `generateSphericalUV` 把 Buffer A/B 的 Jupiter 动态纹理投影到球面上。Io 使用静态纹理，星空和 nebula 使用外部 texture。大气层由 Fresnel/halo 计算，最后叠加红橙色 overlay。

## 重写简介

一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。

## 可复用技巧

- 远景行星不一定要真 3D 几何，屏幕圆盘恢复球面法线就足够。
- 行星云带可用上一帧反馈加噪声导数速度场产生缓慢流动。
- 内嵌小调色表配合 smoothstep filtering，可以避免依赖大贴图。

## 局限

- 是固定构图的 billboard 插画，不适合近距离绕行星飞行。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这篇适合放在“远景行星 billboard / 纹理反馈流动”的章节。它不是 raymarch 一个真实巨大星球，而是先在 buffer 里生成 Jupiter 云带纹理，再把纹理投到屏幕圆盘恢复出的球面法线上。对远景行星镜头来说，这种 billboard 技法成本低且视觉足够强。

`Buffer A` 是 Jupiter 云层动态的来源。它先用 `sourceNoise` 在两张内嵌 16x16 Jupiter 调色表之间混合，得到基本红橙云带；再通过 `QuakeLavaUV()`、simplex noise 和纹理噪声导数构造两组 turbulence velocity。`combinedVelocity` 包含涡流扰动和沿纬线方向的缓慢漂移。

反馈让云层“活”起来。首帧或分辨率变化时写入 source color；之后从上一帧 `iChannel1` 按 `previousUV + combinedVelocity` 回采样，再用小比例 `dots` 把新的 source color 混回去。这样云带不会每帧完全重算跳动，而是像被速度场持续 advect。

`Buffer B` 是简单 sharpen：中心样本减四邻域，clamp 后加回原图，提升云带细节。`Image` 里 `generateSphereSurfaceWithMask()` 从屏幕圆盘恢复球面坐标和 mask，`generateSphericalUV()` 生成经纬 UV，再采样 Buffer A/B 的 Jupiter 纹理。Io 则用静态纹理做小球，星空和 nebula 也以贴图/程序扰动完成。

大气层是屏幕空间球面 Fresnel/halo。`atmosphere()` 对球内边缘和球外 halo 分别计算吸收色和透明度，所以行星边缘有暖色辉光。手册中可把这篇作为“远景星球够用技巧”：圆盘法线、纬线云带反馈、sharpen、Fresnel halo，比完整体积大气便宜很多。

## 后续复查重点

- 与真实 planet atmosphere、ray-sphere 大气散射条目做层级区分。
- 可抽取“上一帧纹理 advect 行星云带”的技术页。
- 检查外部 Io/star/nebula 纹理在本地 viewer 的媒体状态。

## 质量审计记录

审计结论：这篇应归入 billboard planet rendering / feedback-advected Jupiter texture / screen-disc sphere reconstruction。它不是完整 3D 行星大气模拟，而是远景行星镜头里非常实用的“动态纹理 + 圆盘法线”方案。

教学手册中建议按 pass 拆：Common 内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep filtering、simplex noise 和 `QuakeLavaUV`；Buffer A 用 `sourceNoise` 在两张调色表之间混合，再用两组噪声导数构造 turbulence velocity，与纬向漂移合成 `combinedVelocity`，从上一帧 `previousUV + combinedVelocity` 回采样并少量混回 source color，让云带持续 advect；Buffer B 用中心减四邻域 sharpen 提升云纹细节。Image pass 用 `generateSphereSurfaceWithMask` 从屏幕圆盘恢复球面位置和 mask，再用 `generateSphericalUV` 采 Jupiter/Io 纹理，并用 `atmosphere` 的 Fresnel/halo 做边缘辉光，星空和 nebula 由外部纹理补背景。

质量边界：源码未见明确许可证，且依赖 Io、星空、星云/噪声等纹理资源。它适合远景 billboard 行星与文章插图，不适合近距离绕飞、真实大气散射或体积云层模拟；学习书中应把它和 `Sunrise on saturn` 的解析环带构图、真实 ray-sphere atmosphere 分层区分。
