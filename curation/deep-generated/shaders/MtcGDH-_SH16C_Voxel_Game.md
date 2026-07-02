# [SH16C] Voxel Game

```yaml
id: MtcGDH
name: "[SH16C] Voxel Game"
author: fb39ca4
source_url: https://www.shadertoy.com/view/MtcGDH
local_folder: assets/love-top-1000/000289-MtcGDH-_SH16C_Voxel_Game
render_sample: artifacts/render-samples/MtcGDH-_SH16C_Voxel_Game.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图没有展示出完整体素世界，只看到浅色背景、底部 UI 区和一个选中框。它不是纯黑或崩溃，但明显停在初始/受限状态，不能代表原 shader 的完整 Minecraft-like 画面。作者元数据也提示：如果黑屏，可能是 GPU 缺少必要特性；这个作品对多 pass、反馈 buffer、键盘输入和 GPU 特性依赖很重。

## 代码理解

这是一个完整多 pass 体素游戏，而不是单帧特效。

Buffer A 管玩家状态和输入：键盘常量覆盖 WASD、跳跃、放置、破坏、物品栏、分辨率和时间控制；状态变量用固定像素坐标写入 buffer，包括 `_pos`、`_angle`、`_vel`、`_pick`、`_selectedInventory`、飞行/疾跑模式等。它还处理碰撞、重力、鼠标视角和放置/破坏计时。

Buffer B 管世界数据。它把世界 chunk 坐标 swizzle 到 2D texture storage 里，`overworld` 用 simplex noise 生成地形密度，再把 voxel 编码为 id、sunlight、torchlight、hue。这个 pass 同时做方块生成、修改和光照传播。

Buffer C 负责程序纹理，包含 brick、wood、Worley crack、HSV 等材质图案。Buffer D 是主 3D 渲染器：`rayCast` 是标准体素 DDA，沿射线逐格推进，命中后返回面法线、uv、切线、距离，再计算天空、日夜、光照、AO 和方块材质。Image pass 最后把 Buffer D 的画面与物品栏 GUI 混合，`drawGui` 还绘制了小方块式库存槽和选中框。

## 重写简介

一个完全在 Shadertoy 多 pass 中运行的体素游戏原型：A pass 存玩家输入和物理状态，B pass 在 GPU texture 中生成和维护 voxel 世界及光照，C pass 生成方块纹理，D pass 用 DDA raycasting 渲染世界，Image pass 叠加物品栏 GUI。它更接近一个微型 Minecraft 引擎，而不是普通 shader。

## 可复用技巧

- GPU buffer 可以当作游戏状态表，用固定像素坐标存玩家位置、速度、选择物品和控制状态。
- 将 chunk 坐标 swizzle 到 2D texture，可在 Shadertoy 的 buffer 限制里维护局部体素世界。
- 体素渲染用 DDA 逐格推进，命中时顺便得到面法线和局部 uv。
- 世界生成、材质纹理、光照传播、最终渲染、GUI 合成拆成不同 pass，是复杂交互 shader 的正确组织方式。

## 局限

- 本地预览只能得到初始/受限画面，缺少完整交互和可能缺少某些 GPU 能力。
- 对键盘、反馈 buffer、采样器尺寸和帧状态高度敏感，离开 Shadertoy 环境后需要专门适配。
- 代码量大，作为训练式理解材料很有价值，但不能用单张截图判断最终效果。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_preview_limited`；依赖 keyboard、`musicstream`、多 buffer feedback 和较大 buffer 尺寸，本地单帧只覆盖初始 UI。
- Pass / 状态结构：Buffer A 保存玩家 `_pos`、`_angle`、`_vel`、`_pick`、`_selectedInventory` 等状态；Buffer B 维护 swizzle 后的 chunk/voxel 世界、sunlight/torchlight 和方块修改；Buffer C 生成方块材质图集；Buffer D 用 DDA `rayCast` 渲染；Image 合成热栏 GUI。
- 资源判断：没有传统模型资源；体素世界、方块、天空、光照和 GUI 都在 GLSL 内生成。外部缺口主要是键盘输入仿真、Minecraft 背景 `musicstream` 和足够大的反馈纹理。
- 当前预览问题：截图中的底部 UI 和选中框说明 Image pass 在跑，但世界 buffer 没有充分初始化/加载，不能代表完整体素场景。
- 后续排查动作：增加固定键盘/鼠标回放、提高 buffer 尺寸并 warm-up 多帧；分别保存世界存储纹理、DDA 主视图和 GUI 合成图，拆出“Shadertoy 体素内存布局”学习页。
