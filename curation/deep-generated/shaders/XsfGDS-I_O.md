# I/O

```yaml
id: XsfGDS
name: "I/O"
author: movAX13h
source_url: https://www.shadertoy.com/view/XsfGDS
local_folder: assets/love-top-1000/000168-XsfGDS-I_O
render_sample: artifacts/render-samples/XsfGDS-I_O.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的灰白方块雨，左右两侧各有竖向下落的矩形块。画面本应随音乐脉冲增强亮度，本地当前帧能看到方块结构但色彩较弱。

## 代码理解

单 Image pass，`iChannel0` 是音乐输入。`sampleMusic` 取频谱纹理中 `x=0.15` 和 `x=0.30` 两个频段平均，得到 `pulse`。屏幕以 `uv.x` 分成左右两侧，左边基色偏红紫，右边偏蓝青；基础背景强度由 `pulse*baseColor*(0.9-cos(uv.x*8))` 控制。

主循环生成 `numBlocks=70` 个下落块。每个块的深度 `z=1-0.7*rand(i*1.4333)` 同时控制速度、尺寸和亮度；`tickTime=iTime*z*speed+i*1.23753` 决定当前块所在生命周期，`floor(tickTime)` 用作随机种子，`fract(tickTime)` 控制 y 方向位置。`box` 是圆角矩形 SDF，外层 `dust` 做软光晕，`SHOW_BLOCKS` 下还叠加块体和边缘 shine。

## 重写简介

一个音频响应的抽象 I/O 可视化。它用音乐频谱控制左右通道方块雨的亮度，用随机深度和时间 tick 生成不断下落的矩形块。

## 可复用技巧

- 音频频谱只采几个稳定频段，就能得到足够清晰的 pulse。
- `floor(tickTime)` 做随机种子、`fract(tickTime)` 做运动相位，是粒子循环复用的简洁写法。
- 用深度因子同时控制速度、大小和亮度，可以在 2D 中制造层次。
- 矩形 SDF 的 dust/block/shine 三层适合做简洁 UI 风可视化。

## 局限

- 没有音乐或频谱输入时画面会暗很多。
- 方块轨迹不保存历史，视觉复杂度完全来自同一帧的 70 个实例。
- 左右分区依赖 `sign(uv.x)`，中心附近有手写避零修正。

## 二次复查记录

这条应放进“音频响应 UI/抽象可视化”章节。它只采音乐纹理的两个频段 `x=0.15` 和 `x=0.30`，用平均值作为 `pulse`。这个选择很务实：不是完整频谱分析，而是找稳定能驱动画面亮度的能量信号。

方块雨的结构适合讲实例循环。70 个 block 没有状态缓存，每帧通过 `tickTime = iTime*z*speed + i*1.23753` 重新计算生命周期；`floor(tickTime)` 作为随机 seed，`fract(tickTime)` 决定 y 位置。`z` 同时控制速度、尺寸、亮度和层级，形成 2D depth illusion。

每个矩形的显示分成三层：`box` 圆角矩形 SDF 得到主体，`dust = smoothstep(0.22,0,b)*pulse` 做软光晕，`shine` 做边缘高光。手册中可把它作为前端音频支持的轻量验证例子：没有音频时仍能显示结构，但缺少 pulse 后效果明显变弱。

## 后续复查重点

- 标签建议：audio reactive、frequency texture、rect SDF、falling blocks、UI visualization、pulse。
- 手册中应写清楚 `iChannel0` 是音乐输入，前端预览要有音频纹理或 fallback。
- 可与 Sound pass 区分：本条读取音乐输入，不自己合成声音。

## 质量审计记录

审计结论：这是一个音乐输入驱动的 2D/伪 3D 视觉化案例，核心不是 sound pass 生成声音，而是读取 `iChannel0` 的频谱/波形纹理，把音乐能量映射到方块阵列、闪光和粒子上。

教学拆解应从 `sampleMusic` 开始：它取两个固定频段平均值作为全局节奏，再进入 70 个 block 的实例化布局、深度偏移、`tickTime` 节拍和 `dust`/`shine` 辅助效果。这样可以讲清“音频反应式 shader”常见链路：采样音频纹理、降维成控制量、驱动形状/亮度/运动。

质量边界：它依赖 music channel；如果前端没有提供频谱纹理或音频资产，只能看到弱化的默认动画。源码里没有明确统一许可证，整理入库时应保留来源链接与音频依赖说明。
