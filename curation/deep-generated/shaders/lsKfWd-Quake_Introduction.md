# Quake / Introduction

```yaml
id: lsKfWd
name: Quake / Introduction
author: adx
source_url: https://www.shadertoy.com/view/lsKfWd
local_folder: assets/love-top-1000/000314-lsKfWd-Quake_Introduction
render_sample: artifacts/render-samples/lsKfWd-Quake_Introduction.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图已经能正确显示 Quake 1996 的 introduction 起始区域：上半部是仿原版控制台启动文字和 id 标志，下半部是第一人称视角的石墙、蓝色金属柱、火把、走廊、武器和粗粝像素风贴图。此前本地预览因缺少 `iFrameRate` 编译失败，已在 `preview/main.ts` 补兼容声明后恢复。

## 代码理解

这是本批体量最大的 shader，实际上是一个 textureless Quake 场景/小游戏引擎。Common 定义全局配置、FOV/投影、TAA jitter、材质标志、纹理/atlas、gamma、地图常量和各种编码工具。Buffer A 是持久状态处理：程序纹理生成、mipmap、键盘/鼠标输入、玩家物理、碰撞、地图数据序列化、性能统计和菜单状态；`slide_move` 等函数实现类似 Quake 的滑动碰撞和地面判断。

Buffer B 负责地图和 lightmap 渲染：用 brush plane 数据重建世界几何，对轴对齐/非轴 brush 做 ray tracing，对实体做 ray marching，并输出 GBuffer/lightmap 信息。Buffer C 做 lightmap accumulation/postprocess、UI texture 和 font glyph baking。Buffer D 做 UV/纹理映射、粒子、火球轨迹、传送门、体积光柱、demo 阶段和 GBuffer debug。Image pass 最终 present scene，叠加 motion blur、pain blend、技能提示、HUD、性能图、菜单、控制台、颜色校正和 CRT 效果。

## 重写简介

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它没有传统贴图资源，而是在多个 buffer 中生成纹理、序列化地图、处理输入/碰撞、烘焙 lightmap、ray trace brush 几何、ray march 实体与粒子，最后用 Image pass 合成控制台、HUD、运动模糊和 CRT 风格的第一人称画面。

## 可复用技巧

- 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。
- 传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。
- 程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。
- 自动预览器应兼容 Shadertoy 常用 uniform；本批新增的 `iFrameRate` 补丁就是为了这类大型旧 shader。

## 局限

- 这是对 Quake 的 tribute/recreation，版权和商用复用边界要单独审查；本地文档只作为技术理解。
- 代码规模非常大，单篇报告只能概括架构，后续应拆出“brush ray tracing”“lightmap baking”“程序纹理/字体”“Quake 物理”独立文档。
- 自动截图仍只是启动区静态帧，不能覆盖菜单、战斗、不同 skill hall 和调试视图。

