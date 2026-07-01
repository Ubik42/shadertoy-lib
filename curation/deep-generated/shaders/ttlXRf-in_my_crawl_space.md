# in my crawl space

```yaml
id: ttlXRf
name: in my crawl space
author: Virgill
source_url: https://www.shadertoy.com/view/ttlXRf
local_folder: assets/love-top-1000/000231-ttlXRf-in_my_crawl_space
render_sample: artifacts/render-samples/ttlXRf-in_my_crawl_space.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的狭长通道，顶部有一排亮矩形灯箱，墙面有粗糙颗粒质感，远处有柱状栅格和雾气。它看起来像 demoscene 4k intro 中的阴暗走廊镜头，带有重运动模糊/景深感。

## 代码理解

这是 Windows 4k intro 的 Shadertoy 移植。Image pass 很薄，主要读取 Buffer A 的结果并做显示/合成；Buffer A 里才是真正的场景 raymarch。`map` 根据时间分段构造通道、墙体、灯箱、旋转圆角盒、柱子和后续变体，`sdRoundBox` 是主要几何基元之一。`pattern` 给墙面/地面生成重复纹理，`vines` 通过折叠和旋转坐标生成沿空间蔓延的细长结构。

`normal` 从 `map` 取差分法线，主循环按时间 `iTime` 推进镜头和场景事件。由于原作来自 4k intro，代码非常压缩，很多视觉变化由时间阈值和少量函数复用控制，而不是清晰的对象系统。

## 重写简介

一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。

## 可复用技巧

- demoscene 风格可以用少量 SDF 基元加时间阈值制造多个镜头段落。
- 墙面 pattern 和几何 map 放在同一距离场里，能让纹理随空间稳定附着。
- 灰度调色配合强顶灯，很适合突出体积雾和通道深度。
- Shadertoy 移植时可以把复杂渲染集中在 Buffer A，Image pass 保持简单。

## 局限

- 源码中未看到明确许可声明，但描述指出它是已有 4k intro 的移植，带有原作上下文。
- 当前截图只是其中一个时间片，不能代表完整 intro 的镜头变化。
- 代码高度压缩，后续自动分析应标为 demoscene port / procedural corridor / timeline-driven SDF。
