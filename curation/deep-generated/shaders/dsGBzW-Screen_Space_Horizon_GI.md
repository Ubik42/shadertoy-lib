# Screen Space Horizon GI

```yaml
id: dsGBzW
name: Screen Space Horizon GI
author: Mathis
source_url: https://www.shadertoy.com/view/dsGBzW
local_folder: assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI
render_sample: artifacts/render-samples/dsGBzW-Screen_Space_Horizon_GI.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个非常暗的室内测试场景，彩色发光窗、墙面、地板和若干几何块被红、绿、蓝间接光照亮。它不像艺术成品，更像为了展示屏幕空间多次反弹 GI 而搭的光照实验台。

## 代码理解

这是多 pass 屏幕空间 GI 实验。Common 中定义解析盒体求交、场景 `Trace`、颜色打包和 TBN 工具；场景包括地板、窗、墙、桌子、盒子、发光平面等。Buffer A 是 G-buffer 和相机状态，保存鼠标、eye、position、sun direction，并渲染每个像素的材质、法线和深度。

Buffer B 是核心 horizon tracing。它在屏幕空间沿多个方向采样邻近像素，用 32 bit bitmask 记录被遮挡的 horizon 角度区间，新增可见角度才累加入射光。Buffer C 做 temporal accumulation，并用深度、法线和位置权重从上一帧重投影混合。Buffer D 拷贝 G-buffer，Image pass 最后做 ACES/film tonemap 输出。

## 重写简介

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 bitmask 累积可见 horizon 角度贡献，最后通过时域累积降噪，在动态室内场景中展示彩色间接光。

## 可复用技巧

- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。

## 局限

- 屏幕空间方法看不到屏幕外几何，遮挡和间接光有天然缺失。
- 注释也说明动态场景需要更好的 denoiser，当前只是简单时域累积。
- 本地截图偏暗，适合作为算法验证，不适合作为最终视觉风格样本。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、keyboard/mouse 交互、screen-space GI、multi-pass feedback 和暗预览；需要补 G-buffer/horizon/temporal pass 的精确分工。
- Pass / 状态结构：Common 定义解析 scene、TBN、颜色/法线/深度打包和 `Trace`。Buffer A 是 G-buffer 与相机状态，前几个 texel 存 mouse/eye/position/sun direction/angles，读取 keyboard 控制 speed 和参数，其他像素写 material、normal、depth，并做上一帧 camera state reproject。Buffer B 对 G-buffer 做 horizon tracing，沿多个屏幕方向采样，用 32-bit bitmask 表示可见 horizon 区间，只对新增可见角累加入射光。Buffer C 从 Buffer D 读取上一帧 history，按位置/法线/深度权重做 temporal accumulation 和 3x3 bilateral denoise。Buffer D 复制 G-buffer；Image 读取 GI 结果做输出。
- 资源判断：没有模型、贴图或音频资源；所有几何和光源都是程序测试场。真实依赖是 keyboard/mouse 状态、多个 feedback buffer 和稳定的历史帧。
- 当前预览问题：默认截图偏暗且不覆盖交互相机/参数；要看算法效果，应比较 direct-only、horizon trace、temporal accumulation 的分阶段输出。
- 后续排查动作：导出 Buffer A/B/C/Image 对比和 keyboard 参数切换样例；知识库拆“screen-space horizon bitmask GI”“G-buffer reprojection state”“temporal denoise limits”三个条目。
