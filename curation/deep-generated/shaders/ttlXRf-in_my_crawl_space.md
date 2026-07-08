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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 musicstream 缺口、demoscene 4k port、pathtracing/madtracing 标签、volumetric 走廊和 Buffer A feedback；需要确认音频是否实际驱动画面。
- Pass / 状态结构：Buffer A 是主渲染与时间线层，`map` 用墙体、地面、灯、球体、旋转圆角盒和 vines 组成通道距离场，`pattern` 生成墙面/地面离散纹理，`normal` 做差分法线；主循环进行 150 步左右的第一段 march 和 100 步反射/散射累积，并把当前结果与上一帧 Buffer A 混合。Image pass 只把 Buffer A 拷贝到屏幕。
- 资源判断：没有模型资源。Image ch1 声明了外部 musicstream，但 Image 代码没有采样该通道，Buffer A 也只读取自身 feedback；缺失音频不会影响当前本地画面，只影响原 Shadertoy 页面可能带的背景播放体验。
- 当前预览问题：当前截图是完整 intro 的单一时间片，无法表达 24/32/48/64/96/128/160 秒等时间阈值触发的镜头和结构变化。
- 后续排查动作：导出多个固定时间点的 storyboard；知识库拆“4k intro timeline-driven SDF”“反射/散射累积 + feedback blur”“压缩式 demoscene 场景复用”三个条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条适合作为 4k intro 式 timeline-driven SDF 走廊案例，而不是音频响应案例。缩略图显示完整时间线里存在更丰富的彩色灯光、发光环形结构和白色面光，本地单帧灰度预览只覆盖了其中一个段落。
- 技术定位：核心是 Buffer A 中由时间阈值驱动的 `map` / `pattern` / `vines` 组合、150 步主 march、约 100 步反射/散射累积，以及上一帧 feedback 混合。Image pass 只承担显示。
- 运行依赖判断：musicstream 只是原页面元数据，源码没有采样音频；视觉运行依赖 Buffer A feedback、时间推进和程序距离场，没有模型资源。
- 学习拆解建议：先固定多个关键时间点观察几何重组，再分别输出 `map` 距离、法线、`pattern` 墙面纹理和 `vines` 结构；最后关闭 feedback 对比运动模糊/残影对空间压迫感的贡献。
