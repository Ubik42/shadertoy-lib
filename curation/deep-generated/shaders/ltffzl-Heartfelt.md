# Heartfelt

```yaml
id: ltffzl
name: Heartfelt
author: BigWings
source_url: https://www.shadertoy.com/view/ltffzl
local_folder: assets/love-top-1000/001086-ltffzl-Heartfelt
render_sample: artifacts/render-samples/ltffzl-Heartfelt.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是雨天玻璃效果：前景有大量大小不同的水滴，背景被焦散/折射成模糊蓝灰色。水滴边缘有高光，部分水滴拉成长条，看起来像沿玻璃滑落。

标题叫 Heartfelt，但当前截图重点不是心形图案，而是“带情绪的雨窗”。源码里 `HAS_HEART` 开启，完整体验还依赖音乐/雨声输入。

## 代码理解

单 Image pass，输入包括 musicstream 和一张 texture。核心函数：

- `StaticDrops` 生成固定小水滴。
- `DropLayer2` 生成流动大水滴和拖尾。
- `Drops` 合并多层雨滴。
- `N13` / `N14` 是 hash 噪声。

主函数用雨滴法线扰动背景采样坐标，并通过 focus/mipmap 让背景变糊。水滴本身不是 3D 几何，而是屏幕空间高度/法线场造成的折射错觉。

## 重写简介

一个屏幕空间雨窗 shader。它用多层 hash 驱动的水滴场模拟静态小水珠、滑落大水滴和拖尾，再用这些水滴产生的法线扰动去折射模糊背景纹理。视觉重点是玻璃上的雨滴、雾化背景和悲伤音乐氛围；技术重点是 2D 程序水滴、折射采样和后处理。

## 可复用技巧

- 水滴可以作为 2D height field，而不需要真的建模。
- 多层不同速度/尺度的 drops 能同时表现水珠和滑落痕迹。
- 用 mip/focus 控制背景模糊，再用法线偏移制造折射。

## 局限

- 完整情绪依赖音频输入；本地截图只能验证视觉部分。
- 背景来自纹理/媒体输入，数据库里要标注资源依赖。
- CC BY-NC-SA，后续用途需过滤。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200、双 musicstream 缺口和媒体依赖审计；已有有效视觉截图，但需要澄清音频是否参与画面生成。
- Pass / 状态结构：单 Image pass。`StaticDrops` 生成固定小水珠，`DropLayer2` 生成滑落水滴和拖尾，`Drops` 合并多层雨；`HAS_HEART` 打开心形遮罩后，`rainAmount` 会被 heart field 控制。主函数用水滴高度差估算法线 `n`，再用 `textureLod(iChannel0, UV+n, focus)` 采样背景纹理，形成模糊玻璃折射。
- 资源判断：没有模型资源；ch0 是背景 2D 图片，ch1/ch2 是 SoundCloud 雨声和钢琴音乐。当前 GLSL 只采样 `iChannel0`，没有读取 musicstream，因此音频是情绪/页面资源，不是视觉核心输入。
- 当前预览问题：本地截图可用于视觉学习；缺音乐只影响氛围复现，不影响雨滴算法。真正需要补的是背景纹理来源和授权标记。
- 后续排查动作：拆“屏幕空间雨滴高度场”“拖尾雾化玻璃”“心形遮罩控制 rainAmount”三个条目；资源索引把两路 musicstream 标为非核心音频依赖。
