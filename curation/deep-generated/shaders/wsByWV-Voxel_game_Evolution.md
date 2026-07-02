# Voxel game Evolution

```yaml
id: wsByWV
name: Voxel game Evolution
author: kastorp
source_url: https://www.shadertoy.com/view/wsByWV
local_folder: assets/love-top-1000/000323-wsByWV-Voxel_game_Evolution
render_sample: artifacts/render-samples/wsByWV-Voxel_game_Evolution.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图仍然几乎全黑，说明当前预览链路没有成功跑出这个体素游戏的可视画面。这个判断不能反推 shader 没内容；源码体量很大，包含完整 Minecraft-like 体素世界、输入、缓存、光照和 UI。

## 代码理解

这是一个多 pass 体素游戏工程，基于 `[SH16C] Voxel Game`。Common 里定义大量配置、体素坐标和纹理地址转换、voxel 编码、噪声、世界生成、结构生成、材质和工具函数。Buffer A 是动作和持久状态层：读取键盘、鼠标、飞行/奔跑/视角、选择框、背包、破坏/放置/旋转方块，并生成/更新程序纹理。

Buffer B 是近区体素缓存与光扩散，负责玩家附近方块数据、放置/破坏后的 voxel 更新、火把/透明/水/沙等机制和光照传播。Buffer C 是 surface cache/heightmap，用更宽范围缓存表面块以支持地图或远景。Buffer D 是主渲染器：包含 box/triangle intersection、可选 marching cubes、AO、lightmap、草、水、天空、雾、shadow ray 和 `render`/`rayCast` 主流程。Image pass 负责背包、选择框、调试/地图等 UI 叠加。

## 重写简介

一个把 Minecraft-like 体素游戏塞进 Shadertoy 多 pass 的工程型 shader。它用 Common 定义体素编码和世界生成，用 Buffer A 维护输入与玩家状态，用 Buffer B/C 缓存附近体素和表面高度，用 Buffer D 做体素 raycast、光照、草水天空和阴影，Image pass 再绘制背包与选择 UI。

## 可复用技巧

- 复杂游戏可把“控制状态、世界缓存、表面缓存、渲染、UI”拆到多个 buffer。
- 体素世界的 near cache 和 surface cache 分离，可以兼顾近处交互和远处地图/渲染。
- 程序纹理、背包、方块机制都能在 Buffer A 中以像素状态持久化。
- 对 AI 技能库来说，它应作为“Shadertoy 游戏/体素引擎架构”样本，而不是单一视觉效果样本。

## 局限

- 本地截图黑屏，视觉效果尚未由当前 renderer 验证，报告主要基于源码结构。
- pass 数量、历史 buffer、键盘输入和初始化顺序都很复杂，自动截图需要专门适配。
- 原描述说明它基于另一个体素游戏 shader，后续研究应追溯原始 `[SH16C] Voxel Game` 的结构差异。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；依赖 keyboard、四个 feedback buffer、世界缓存初始化和渲染分辨率控制，本地默认截图黑屏。
- Pass / 状态结构：Common 维护体素编码、chunk 坐标和工具函数；Buffer A 处理玩家状态、背包、放置/破坏和控制；Buffer B 是近区 voxel cache 与光扩散；Buffer C 是更大范围 surface/height cache；Buffer D 做 `rayCast`、subvoxel/marching-cubes、水、草、天空、阴影和 fog；Image 合成主画面、地图和 UI。
- 资源判断：没有传统模型资源；方块、地形、草、水和 UI 都是程序生成。主要缺口是输入模拟、历史 buffer 尺寸/顺序和初始化 warm-up。
- 当前预览问题：黑屏更像 Buffer A/B/C 尚未完成世界状态写入，或 Buffer D 的 `load(_pos)` / `load(_loadRange_B)` 等状态为空，不能代表工程内容。
- 后续排查动作：复用 `[SH16C] Voxel Game` 的固定键鼠回放方案，先验证 Buffer B voxel cache，再验证 Buffer D `rayCast` 主视图；单独拆“near cache vs surface cache”和“体素水/草/阴影”学习页。
