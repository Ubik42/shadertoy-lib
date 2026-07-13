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

## 简介

一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。

## 视觉理解

截图是黑白灰的狭长通道，顶部有一排亮矩形灯箱，墙面有粗糙颗粒质感，远处有柱状栅格和雾气。它看起来像 demoscene 4k intro 中的阴暗走廊镜头，带有重运动模糊/景深感。

## 代码理解与教学拆解

### 当前代码阅读

这是 Windows 4k intro 的 Shadertoy 移植。Image pass 很薄，主要读取 Buffer A 的结果并做显示/合成；Buffer A 里才是真正的场景 raymarch。`map` 根据时间分段构造通道、墙体、灯箱、旋转圆角盒、柱子和后续变体，`sdRoundBox` 是主要几何基元之一。`pattern` 给墙面/地面生成重复纹理，`vines` 通过折叠和旋转坐标生成沿空间蔓延的细长结构。

`normal` 从 `map` 取差分法线，主循环按时间 `iTime` 推进镜头和场景事件。由于原作来自 4k intro，代码非常压缩，很多视觉变化由时间阈值和少量函数复用控制，而不是清晰的对象系统。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 5，定位：综合案例。

学习说明：

一个 4k intro 移植的灰度通道 raymarch shader。它用时间驱动的距离场组合走廊、灯箱、圆角盒、栅格和墙面纹理，并通过雾化与后期模糊形成阴暗 crawl-space 镜头。

学习要点：
- 这篇是 4k intro 式 timeline-driven SDF 走廊，不是音频响应案例。
- Buffer A 承担主渲染、时间线、feedback 混合和反射/散射累积，Image pass 基本只显示 Buffer A。
- `map` 由时间阈值驱动走廊、墙体、灯箱、圆角盒、柱子和后续变体，少量 SDF 基元被复用成多个镜头段落。
- `pattern` 为墙面/地面生成离散纹理，`vines` 用折叠和旋转坐标生成沿空间蔓延的细长结构。
- 主循环包含约 150 步 march 和约 100 步反射/散射累积，上一帧 feedback 负责残影、模糊和压迫感。
- musicstream 只是原页面元数据，源码没有采样音频；视觉依赖时间、feedback 和程序距离场。
- 单帧截图不能代表完整 intro，应按多个关键时间点做 storyboard 审读。

练习方向：
- 第一阶段做时间线 storyboard。固定 24、32、48、64、96、128、160 秒等关键点导出截图，给每张标注构图、主要几何、亮部位置和镜头运动，先把 4k intro 的段落读出来。
- 第二阶段拆 `map`。分别输出距离值、材质/对象编号、走廊盒体、灯箱、圆角盒、柱子和后续变体，让读者看到少量 SDF 基元如何被时间阈值重组为多个镜头段。
- 第三阶段拆墙面和蔓生结构。单独显示 `pattern` 的离散墙面纹理、`vines` 的折叠/旋转坐标、雾量和法线，区分几何、表面图案和空间污损感。
- 第四阶段复刻一个清晰片段。选一个时间段重写成命名良好的版本：走廊盒体、顶灯、墙面纹理、fog、feedback 分别成函数，作为阅读 demoscene 移植代码的模板。
- 第五阶段分析 march 与散射成本。把主 march 步数设为 48、96、150，把反射/散射累积设为 0、40、100，截图比较暗部细节、亮部拖尾和空间压迫感。
- 第六阶段关闭上一帧 feedback。对比无残影、有 feedback、过强 feedback 三种版本，记录运动模糊、亮部拖尾、镜头连续性和画面脏污感的变化。
- 第七阶段画 pass 流程图。把 Buffer A 主渲染、时间阈值、反射/散射累积、feedback 混合和 Image 显示 pass 串起来，注明 Image pass 基本只是显示结果。
- 第八阶段写音频边界。说明 musicstream 是页面元数据，源码没有用它驱动画面；本条学习重点是 timeline-driven SDF、压缩代码拆读、feedback blur 和 intro storyboard。

## 其他信息

### 可复用技巧

- demoscene 风格可以用少量 SDF 基元加时间阈值制造多个镜头段落。
- 墙面 pattern 和几何 map 放在同一距离场里，能让纹理随空间稳定附着。
- 灰度调色配合强顶灯，很适合突出体积雾和通道深度。
- Shadertoy 移植时可以把复杂渲染集中在 Buffer A，Image pass 保持简单。

### 局限

- 源码中未看到明确许可声明，但描述指出它是已有 4k intro 的移植，带有原作上下文。
- 当前截图只是其中一个时间片，不能代表完整 intro 的镜头变化。
- 代码高度压缩，后续自动分析应标为 demoscene port / procedural corridor / timeline-driven SDF。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、demoscene 4k port、pathtracing/madtracing 标签、volumetric 走廊和 Buffer A feedback；需要确认音频是否实际驱动画面。
- Pass / 状态结构：Buffer A 是主渲染与时间线层，`map` 用墙体、地面、灯、球体、旋转圆角盒和 vines 组成通道距离场，`pattern` 生成墙面/地面离散纹理，`normal` 做差分法线；主循环进行 150 步左右的第一段 march 和 100 步反射/散射累积，并把当前结果与上一帧 Buffer A 混合。Image pass 只把 Buffer A 拷贝到屏幕。
- 资源判断：没有模型资源。Image ch1 声明了外部 musicstream，但 Image 代码没有采样该通道，Buffer A 也只读取自身 feedback；缺失音频不会影响当前本地画面，只影响原 Shadertoy 页面可能带的背景播放体验。
- 预览边界：当前截图是完整 intro 的单一时间片，无法表达 24/32/48/64/96/128/160 秒等时间阈值触发的镜头和结构变化。
- 调试建议：导出多个固定时间点的 storyboard；知识库拆“4k intro timeline-driven SDF”“反射/散射累积 + feedback blur”“压缩式 demoscene 场景复用”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条适合作为 4k intro 式 timeline-driven SDF 走廊案例，而不是音频响应案例。缩略图显示完整时间线里存在更丰富的彩色灯光、发光环形结构和白色面光，本地单帧灰度预览只覆盖了其中一个段落。
- 技术定位：核心是 Buffer A 中由时间阈值驱动的 `map` / `pattern` / `vines` 组合、150 步主 march、约 100 步反射/散射累积，以及上一帧 feedback 混合。Image pass 只承担显示。
- 运行依赖判断：musicstream 只是原页面元数据，源码没有采样音频；视觉运行依赖 Buffer A feedback、时间推进和程序距离场，没有模型资源。
- 学习拆解建议：先固定多个关键时间点观察几何重组，再分别输出 `map` 距离、法线、`pattern` 墙面纹理和 `vines` 结构；最后关闭 feedback 对比运动模糊/残影对空间压迫感的贡献。
