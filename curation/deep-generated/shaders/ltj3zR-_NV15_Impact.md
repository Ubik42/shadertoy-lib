# [NV15] Impact

```yaml
id: ltj3zR
name: "[NV15] Impact"
author: cabbibo
source_url: https://www.shadertoy.com/view/ltj3zR
local_folder: assets/love-top-1000/000196-ltj3zR-_NV15_Impact
render_sample: artifacts/render-samples/ltj3zR-_NV15_Impact.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑暗太空中的一颗行星/小天体，外圈有强烈橙色日冕或撞击辉光，背景是深蓝紫色星云。画面像一个行星接近、撞击或爆发的音乐短片中的一帧。底部显示它包含 image 和 sound pass。

## 代码理解

这是一个音画同步 shader。Image pass 的主场景是一个带噪声位移的大行星和一个小行星/撞击体。`sdPlanet` 在 sphere SDF 上叠 triNoise 和 sin 扰动，`map` 把主行星和 `planet` 位置的小球做 union。`timeInLoop` 控制小行星绕行、接近和撞击；`doCamera` 按 loop 时间移动相机，接近撞击时额外 sweep 和 shake。

体积气氛由 `overlayFog` 沿射线做 20 步采样，接近行星表面时累积橙色 corona，接近小行星方向时叠 HSV 噪声雾。撞击前 `impactLU` 数组手写了 IMPACT 文字的像素坐标，`impact` 函数用小方块拼出标题并淡出到白色。Sound pass 自己合成音乐：chime、bass、chord、noise explosion 和 final tone 按同一 loop 时间淡入淡出。

## 重写简介

一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。

## 可复用技巧

- Shadertoy 的 sound pass 可以和 image pass 共用同一套 loop 时间参数，形成真正同步的短片。
- 手写小型文字 lookup 适合在 shader 内做标题，不需要字体纹理。
- 行星日冕可以用距离场外的体积采样，而不必建真实粒子。

## 局限

- 未见明确授权条款，且代码综合了多位作者帮助/片段，先作为个人理解和技术索引资料保留。
- 静态截图无法体现它的叙事时间线和声音设计。

## 二次复查记录

这篇应放在“shader 短片 / 音画同步 / 程序化时间线”的章节，而不是只归为行星 SDF。它的重点是同一套 loop 时间驱动视觉叙事和 sound pass：安静星云、标题、彗星接近、白闪撞击、低频爆炸和最终和弦都围绕 `loopTime`、`loopSpeed`、`impactTime`、`whiteTime` 组织。静态图只能记录其中一帧，教学时应按时间轴讲。

视觉主线分三层。第一层是实体：`sdPlanet()` 在球 SDF 上叠 `triNoise3D` 和三维正弦扰动形成粗糙行星，`planet` 位置由 `timeInLoop` 控制绕行和接近，`map()` 把主行星与小球撞击体 union。第二层是相机和剪辑：`doCamera()` 根据 `timeInLoop` 让相机绕行，并在接近撞击时用 `extraSweep` 与 hash offset 加强 sweep/shake；`mainImage()` 在撞击前显示文字，撞击后才 raymarch 主场景。第三层是体积覆盖：`overlayFog()` 沿 ray 做 20 步采样，在行星外壳区累积橙色 corona，又用到小行星/行星距离和 HSV 噪声制造星云与辉光。

`impactLU[58]` 是很好的“无字体资源文字”案例。数组里每个数字编码一个小方块的 x/y 和符号，`getTextLookup()` 解码坐标，`impact()` 用三层尺寸变化的方块拼出 IMPACT 字样，并通过 `stillness` 和 `textFade` 做抖动/淡出。这种写法笨但可靠，适合 4k/demo 或不能依赖字体纹理的 shader 短片。

Sound pass 不是外部音乐资源。`mainSound()` 复用同样的 loop 进度 `per`，分别计算 `peaceTone`、`cometTone`、`textTone`、`explosionTone`、`finalTone`，再把 `chimeTrack()`、`chord()`、`bass()`、噪声爆炸和最终和弦混合。学习价值在于“音频不是后配，而是 shader 时间线的一部分”。局限是代码综合了多个片段，声音和视觉在 Shadertoy 运行时还可能有启动同步偏差；前端索引应把它标为 audiovis/time-line 案例，而非只看截图。

## 质量审计记录

审计结论：这篇应归入 audiovisual procedural short / planet-impact SDF / shader-generated sound。它的核心不是单张行星图，而是视觉、标题和 sound pass 共享时间线的短片结构。

教学手册中建议按“时间线驱动”讲：`loopTime`、`impactTime`、`whiteTime` 控制彗星接近、撞击白闪、淡入淡出和声音段落；`sdPlanet` 在 sphere SDF 上叠 triNoise 和正弦扰动，`map` 把主行星与小撞击体做 union；`overlayFog` 沿视线采样 20 步，累积 corona、星云噪声和靠近小行星方向的彩色雾。标题不是字体贴图，而是 `impactLU[58]` 手写像素查表。`mainSound` 同步合成 chime、bass、chord、noise explosion 和 final tone，适合放进“shader 内叙事与音画同步”章节。

质量边界：源码未见统一明确许可证，并且注释标出多处来自 IQ、AND、Dave Hoskins、LukeXI 等片段。静态预览只能确认某一帧；教学书中应把它列为音画时间线案例，并保留“复用前逐段核对来源”的授权提示。
