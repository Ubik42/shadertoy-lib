# Crossy Penguin [MIGJRV]

```yaml
id: 4dKXDG
name: Crossy Penguin [MIGJRV]
author: RobotPenguin
source_url: https://www.shadertoy.com/view/4dKXDG
local_folder: assets/love-top-1000/000180-4dKXDG-Crossy_Penguin_MIGJRV_
thumbnail: assets/love-top-1000/000180-4dKXDG-Crossy_Penguin_MIGJRV_/thumbnail.jpg
render_sample: artifacts/render-samples/4dKXDG-Crossy_Penguin_MIGJRV_.png
draft_source: manual_code_visual_review
deep_status: reviewed_visual_and_code_crossy_sdf_game
```

## 视觉判断

缩略图是一张很明确的 Crossy Road 变体：等距视角、低多边形雪地、方块树、横向道路/水道、紫色企鹅，以及大号标题 `CROSSY PENGUIN`。它的视觉重点是“轻量游戏规则 + 等距 SDF 场景 + 程序化低模玩具感”，不是逼真的材质或复杂光照。

本地截图是黑屏，渲染日志里有 `ImageEffectRenderer: Vertex shader compilation failed`。这张预览不能代表原作。源码和元数据表明它支持空格开始/重开、方向键移动、数字键调整 render buffer 分辨率，还接入了 musicstream。离线预览需要先解决编译兼容和输入触发。

## 代码理解

这是一个完整交互游戏而不是单纯 raymarch 画面。Buffer A 负责状态更新，用 `kTexState1` 到 `kTexState5` 的几个 texel 保存游戏状态：当前是标题/游戏中/死亡/重启、状态计时、随机种子、当前格与下一格坐标、移动计时、当前旋转与目标旋转、视觉坐标、死亡原因、分数和 framebuffer scale。`LoadState` / `StoreState` 把这些结构化字段映射到 buffer 像素，`GameSetState`、`GameRestart`、`GameUpdate` 再根据键盘和 tile 行为推进状态机。

程序化关卡以 lane/chunk 方式生成。`GetSceneTileIndex(z)` 把前进方向分成每 5 格一组的 chunk，再用噪声纹理和随机种子决定这一段是雪地、冰路还是水道。`GetSceneTileBehaviour(loc)` 把视觉 tile 转换成玩法语义：雪地里随机树木是 obstacle，水面上只有移动浮冰可站，否则是 water death，冰路上横向移动的 sled 是 hazard，超出道路宽度则是 out-of-screen。这样渲染和玩法共用一套 tile 坐标，但“看起来是什么”和“能不能站”被清晰分开。

Buffer B 是低分辨率等距场景渲染。它用 SDF/box 拼出企鹅、树、雪块、冰面、水面、雪橇和环境，`Raymarch` 采用正交等距相机，并且是 tile-aware：ray 接近 z 方向 tile 边界时会限制步长，避免一次跨过不同 tile 的 SDF 变化。后面接材质、AO、阴影、直接光和间接光。Image pass 读取 Buffer A 状态和 Buffer B 画面，叠加标题、分数、Game Over、死亡提示和最终 UI。

## 重写简介

这是一个把 Crossy Road 类型玩法改写成 Shadertoy 多 pass 游戏的作品。它用少量 buffer texel 保存玩家、分数、随机种子和状态机，用程序化 lane 生成雪地、冰路、水道、树、浮冰和移动危险物，用 tile-aware SDF raymarch 渲染等距低多边形世界，再由 Image pass 叠加标题和游戏 UI。学习价值在于“如何让一个 endless tile game 的逻辑结构和 SDF 场景结构保持一致”。

## 教学拆解

### 1. 状态表比画面更重要

Crossy 类游戏看起来简单，但真正决定体验的是离散格子状态：玩家在第几格、目标格是哪一格、移动是否完成、当前朝向、是否站在移动平台上、死亡原因是什么。作者把这些内容压缩到 5 个 texel 中，让 Buffer A 成为一个小型游戏主循环。读懂这张状态表，比先看 raymarch 细节更重要。

### 2. Lane 生成同时服务玩法和视觉

`GetSceneTileIndex` 不只是随机画地形，它定义了关卡节奏。雪地给玩家喘息和树木障碍，冰路提供横向 hazard，水道要求踩移动浮冰。`GetSceneTileBehaviour` 再把 tile 转成 ground / water / obstacle / hazard / out-of-screen。这个拆法很适合学习：先写一个只返回行为的版本，确认游戏规则成立，再让渲染端用同样的坐标生成漂亮场景。

### 3. 移动平台的关键是坐标校正

玩家站在浮冰上时，不只是当前格安全，还要被平台横向带动。源码用 `GetNextCoordinates` 和 tile speed/sign/width 等信息校正玩家坐标，使角色跟随移动 tile 漂移。这样就能在离散格子游戏里引入连续运动。如果没有这一步，玩家会像贴在世界网格上一样滑穿浮冰。

### 4. SDF 低模场景为什么适合这个题材

Crossy Road 的美术语言本来就偏积木、方块和低多边形。用 box SDF 拼企鹅身体、树干树冠、雪橇和 tile 边界，既符合风格，又不需要外部模型。等距正交相机还能减少透视复杂度，让玩家更清楚地判断前后左右格子。这个案例说明：SDF raymarch 不只适合科幻洞穴或抽象体积，也适合小型规则化游戏世界。

### 5. Tile-aware march 是避免穿帮的细节

普通 raymarch 每步只看当前位置 SDF，若地形在 tile 边界突然变化，步长太大就可能跨过树、冰面边缘或道路物体。这里的 marcher 在接近 tile 分界时限制步长，相当于提醒 ray “下一段世界规则可能变了”。这类处理对程序化网格世界很重要，尤其是 SDF 场景不是一个连续统一函数，而是由很多 tile 条件拼出来时。

### 6. UI 和渲染 buffer 分开让交互更清楚

Buffer B 只负责低分辨率世界，Image pass 再处理标题、分数和死亡状态。这样 UI 不会被低分辨率场景渲染污染，游戏状态也能直接驱动文字提示。学习时可以把 Buffer B 当作“游戏摄像机”，Image 当作“屏幕 HUD”。

## 可复用技巧

- 先定义固定 texel schema，再写 `LoadState` / `StoreState`，大型交互 shader 才能读得懂。
- 程序化 endless lane 要同时输出视觉类别和玩法行为，避免渲染和碰撞各写一套随机逻辑。
- 移动平台需要把玩家坐标纳入 tile 速度场，而不是只在死亡检测里判断是否安全。
- SDF 低模物体适合格子化、等距、玩具感世界，box / capsule / sphere 组合就能覆盖大部分对象。
- Tile-aware raymarch 可用于任何“分块条件 SDF”场景，减少跨 tile 步进造成的漏检。

## 局限

- 本地预览编译失败，当前视觉判断以缩略图和源码结构为准。
- 游戏依赖 keyboard、buffer feedback 和 musicstream，批量截图工具难以覆盖真实交互体验。
- SDF raymarch 对这类小场景很有表现力，但性能和兼容性不如常规 mesh/instancing 管线稳定。
- 程序化随机 lane 的可控性有限，若要做可设计关卡，需要另加关卡编辑数据。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：渲染编译失败、keyboard、musicstream 和多 pass feedback 使静态预览无效；源码确认它是游戏系统案例而不是静态 raymarch 画面。
- Pass / 状态结构：Buffer A 维护 `kTexState1` 到 `kTexState5`，保存标题/游戏/死亡/重启状态、随机种子、当前/下一格、运动计时、旋转、视觉坐标、死亡原因、分数和 framebuffer scale；它读取方向键、空格和 1-4 分辨率键。Buffer B 用 tile-aware `Raymarch` 渲染雪地、冰路、水面、树、雪橇和企鹅。Image 复用状态读取并叠加标题、分数和死亡 UI。
- 资源判断：没有模型资源；企鹅、雪橇、树和地形都是 SDF/box 程序建模。通道里的 PNG 是哈希/噪声纹理；缺口报告只有 SoundCloud musicstream，当前知识库应把它标为声音/展示资源，而不是视觉必需模型。
- 当前预览问题：本地日志有 vertex shader 编译失败，且游戏还要求空格开始；离线截图黑屏不代表源码无效。
- 教学定位：放入“Shader 内游戏 / 程序化格子关卡 / 等距 SDF 低模渲染 / Tile 行为建模”章节；预览端要先解决编译失败，再注入 Space 和方向键录制。

## 质量审计记录

审计结论：这篇应归入 shader-app/game capstone / feedback-buffer state machine / procedural lane gameplay with isometric SDF rendering。它是完整小型游戏系统，不是静态 Crossy Road 风格画面。

教学手册中建议先讲 Buffer A 状态表：`LoadState/StoreState` 把游戏状态压进固定 texel，保存标题/游戏/死亡/重启、随机种子、当前格、目标格、移动计时、朝向、视觉坐标、死亡原因、分数和 framebuffer scale；`GetSceneTileIndex/GetSceneTileBehaviour` 把 endless lane 从视觉 tile 转为玩法行为。Buffer B 才是等距 SDF 渲染，负责企鹅、树、雪、冰路、水、浮冰和 hazard；Image pass 负责 UI、标题、分数和 Game Over。

质量边界：源码未见明确许可证。它依赖 keyboard、buffer feedback、musicstream、噪声纹理和开始键输入；本地黑屏来自 vertex shader 编译失败与未注入交互，不代表游戏逻辑无效。学习重点是“shader 中如何做状态机和 tile 行为”，不是 SDF 角色造型本身。
