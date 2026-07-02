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
