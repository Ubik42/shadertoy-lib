# Crossy Penguin [MIGJRV]

```yaml
id: 4dKXDG
name: Crossy Penguin [MIGJRV]
author: RobotPenguin
source_url: https://www.shadertoy.com/view/4dKXDG
local_folder: assets/love-top-1000/000180-4dKXDG-Crossy_Penguin_MIGJRV_
render_sample: artifacts/render-samples/4dKXDG-Crossy_Penguin_MIGJRV_.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏，渲染日志里有 `ImageEffectRenderer: Vertex shader compilation failed`。这张预览不能代表原作。源码和元数据表明它是一个 Crossy Road 风格的交互式企鹅过路游戏，支持空格开始/重开、方向键移动、数字键调整 render buffer 分辨率。

## 代码理解

这是一个完整游戏而不是单纯画面 demo。Buffer A 负责状态更新：用 `kTexState1` 到 `kTexState5` 的几个 texel 存 `gGameState`、状态时间、随机种子、当前/下一格坐标、移动计时、旋转、视觉坐标、死亡原因、分数和 framebuffer scale。`LoadState`/`StoreState` 把这些结构化状态映射到 buffer 像素，`GameSetState`、`GameRestart`、`GameUpdate` 根据键盘输入和场景 tile 行为推进标题、游戏中、死亡、重启四个状态。

Buffer B 是低分辨率场景渲染。它用 procedural chunk/tile 生成雪地、冰路、水面、障碍和 hazard，用 box SDF 拼出企鹅、雪橇、树等物体；`Raymarch` 是正交等距视角的 tile-aware marcher，后面接材质、AO、阴影和直接/间接光。Image pass 读取游戏状态和 Buffer B，叠加标题、分数、game over 文本等 UI，另有 musicstream 输入。

## 重写简介

一个把 Crossy Road 简化成 Shadertoy 多 pass 游戏的作品。它用 buffer texel 当作 GPGPU 状态存储，Buffer A 跑游戏逻辑和输入，Buffer B 用 SDF raymarch 渲染等距低多边形世界，Image pass 再做 UI 和最终合成。

## 可复用技巧

- Shadertoy 游戏状态可以用固定 texel schema 保存，文档必须先列清每个 texel 的字段。
- 游戏逻辑、场景渲染、UI 合成拆成不同 pass，复杂度会比混在 Image pass 可控。
- 程序化 endless lane 可以把 tile 类型、行为和视觉 SDF 分开建模。
- 大型 shader 的学习重点不是逐行翻译，而是抽出状态机、pass 边界和数据布局。

## 局限

- 本地预览编译失败，当前文档主要基于源码结构。
- 代码量很大且重复了大量宏/状态定义，跨 renderer 移植风险高。
- 游戏依赖 keyboard、buffer feedback 和 musicstream，批量截图工具难以覆盖真实交互体验。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_preview_limited`、渲染编译失败、keyboard、musicstream、缺媒体和多 pass feedback；需要确认它是游戏系统案例而不是静态 raymarch 画面。
- Pass / 状态结构：Buffer A 维护 `kTexState1` 到 `kTexState5`，保存标题/游戏/死亡/重启状态、随机种子、当前/下一格、运动计时、旋转、视觉坐标、死亡原因、分数和 framebuffer scale；它读取方向键、空格和 1-4 分辨率键。Buffer B 用 tile-aware `Raymarch` 渲染雪地、冰路、水面、树、雪橇和企鹅。Image 复用状态读取并叠加标题、分数和死亡 UI。
- 资源判断：没有模型资源；企鹅、雪橇、树和地形都是 SDF/box 程序建模。通道里的 PNG 是哈希/噪声纹理；缺口报告只有 SoundCloud musicstream，当前知识库应把它标为声音/展示资源，而不是视觉必需模型。
- 当前预览问题：本地日志有 vertex shader 编译失败，且游戏还要求空格开始；离线截图黑屏不代表源码无效。
- 后续排查动作：拆“固定 texel 游戏状态”“endless lane tile 行为”“等距 SDF 低多边形渲染”三个笔记；预览端要先解决编译失败，再注入 Space 和方向键录制。
