# Quake / Introduction

```yaml
id: lsKfWd
name: Quake / Introduction
author: adx
source_url: https://www.shadertoy.com/view/lsKfWd
local_folder: assets/love-top-1000/000314-lsKfWd-Quake_Introduction
thumbnail: assets/love-top-1000/000314-lsKfWd-Quake_Introduction/thumbnail.jpg
render_sample: artifacts/render-samples/lsKfWd-Quake_Introduction.png
deep_status: reviewed_visual_and_code_quake_shader_engine_deep
```

## 简介

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。

在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

## 视觉理解

缩略图和本地样本显示的是 Quake 1996 introduction 起始区的第一人称画面：中央是双管枪视角，前方是刻着 `QUAKE` 的石质门厅，左右有砖墙、木质屋顶、火把、彩色玻璃、粗糙岩壁和紫色天空。右上角还有 FPS 文字，说明它不是单纯离线截图，而是一个带运行状态的交互 demo。

画面最值得注意的不是“像不像 Quake”这一点，而是它在 Shadertoy 里重建了一个接近小型游戏引擎的结构。墙面、天空、火把、武器、HUD、控制台、菜单、性能图和 motion blur 都来自 shader 内部的程序资源与多 pass 状态，而不是直接加载 Quake 的模型和贴图包。它应当作为“Shadertoy 工程化极限案例”来学习。

## 代码理解与教学拆解

### 当前代码阅读

这是本库里最适合当“多 pass shader 工程课”的条目之一。源码要求 WebGL2，分为 Common、Buffer A、Buffer B、Buffer C、Buffer D 和 Image。它不是把一个 raymarch 场景拆成几个后处理 pass，而是把资源生成、输入状态、玩家物理、地图追踪、lightmap、材质映射、粒子、UI 和最终 present 都塞进 Shadertoy 的 buffer 体系。

Common 是全局定义层。这里能看到材质编号、atlas 尺寸、mipmap 布局、Quake 风格材质标志、液体/天空材质判断、投影和编码工具。`get_tile` 通过压缩整数解出 atlas tile 信息，说明作者把“资源表”也当作 shader 数据结构来维护。Common 后半还定义了大量状态结构和 pack/unpack 逻辑，让 buffer 像内存地址空间一样使用。

Buffer A 是持久状态和资源初始化层。文件开头直接写明它负责 procedural texture generation、mipmap generation、player input/physics、partial map data serialization 和 perf stats。这里有键盘映射、鼠标滤波、Quake 风格移动参数、跳跃、重力、地面摩擦、后坐力和菜单控制。`slide_move` 一类函数用 collision brush plane 做碰撞和滑动，解决玩家在台阶、斜面和墙面上的移动状态。它还会生成材质 atlas 和 mip chain，并把地图/状态写入固定地址。

Buffer B 是世界几何和 GBuffer/lightmap 层。它用来自 Quake 起始区的 brush 思路，把世界拆成 axial brush 和 non-axial brush，用压缩 plane / material / BVL 数据做 ray tracing。实体、武器和气球等不是传统 mesh，而是用 SDF/raymarch 或程序 primitive 表现。Buffer B 的输出不是最终颜色，而是 GBuffer、lightmap sample 和命中信息，供后面 pass 做材质和光照。

Buffer C 是 lightmap 与 UI 资源层。它会累积 lightmap sample、处理 padding / dilation / 编码，还会烘焙 font glyph 和部分 UI texture。这个 pass 说明 Shadertoy buffer 不只能做上一帧反馈，也能用来做“启动后逐帧生成的资源缓存”。

Buffer D 是场景材质和动态效果层。它读取 GBuffer，做 UV 映射、tile 采样、mipmap/LOD、动态光、粒子、传送门、火球轨迹、体积光柱、窗口投影和 debug view。许多典型游戏渲染问题都在这里出现：枪模型不能吃同样的 motion blur，液体/天空材质要特殊处理，粗糙像素风纹理要在锐利和过滤之间取舍。

Image pass 是最终 present 和 UI 层。它负责 loading console、id/Quake 风格文字、HUD、菜单、FPS graph、pain blend、motion blur、颜色校正和 CRT 效果。这里的 `iFrameRate`、字体缩放、分辨率适配和调试开关都说明它已经不只是“渲染一张图”，而是在维护一个完整可运行体验。

### 教学拆解

建议按七层阅读：

1. 先读文件头注释和 pass 职责。明确它是 Common + A/B/C/D + Image 的工程，不是一个长 `mainImage`。
2. 再读 Common 的材质和 atlas。理解作者如何把 tile、mipmap、材质标志和状态地址塞进常量表。
3. 再读 Buffer A 的输入与玩家状态。键盘、鼠标、菜单、时间暂停、`slide_move`、碰撞 brush 都在这里，适合学习“shader 如何保存游戏状态”。
4. 再读 Buffer B 的 world brush tracing。Quake 的关卡不是 SDF 地形，而是 plane/brush 数据；ray tracing brush 和 raymarch 实体是两套几何路径。
5. 再读 Buffer C 的 lightmap/font baking。这里学习 Shadertoy buffer 如何在运行时逐步生成可复用资源。
6. 再读 Buffer D 的材质和动态效果。材质采样、mipmap、粒子、体积光、传送门和 debug view 都集中在这一层。
7. 最后读 Image。控制台、HUD、菜单、motion blur 和 CRT 才是用户看到的体验包装。

练习时不要试图一次读完全源码。更有效的方式是先画出 pass 数据流，再单独追一个问题：例如“玩家位置怎么从输入变成相机矩阵”“一块墙面如何从 brush 命中变成 atlas 采样”“lightmap 如何累积到最终颜色”。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。

在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

学习要点：
- 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。
- 传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。
- 程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。
- Buffer 可以被当作小型数据库：固定地址存状态、历史、选项、性能统计和烘焙资源。

练习方向：
- 第一阶段画 pass 数据流图。标出 Common 工具、Buffer A 资源/状态、Buffer B brush GBuffer、Buffer C lightmap/UI、Buffer D 材质/动态效果、Image present 的职责和读写关系。
- 第二阶段做最小 brush ray tracing。用几组 plane 定义一个房间，返回材质 ID、法线和命中距离，先理解它不是通用 SDF，而是 brush/plane 世界求交。
- 第三阶段建立 buffer 内存表。用固定地址保存玩家位置、菜单状态、选项、性能统计和历史输入，理解大型 Shadertoy 如何把纹理当作小型内存数据库。
- 第四阶段拆程序资源生成。单独实现 atlas、font、mipmap 或 lightmap 初始化，把“资源生成帧”和“正常渲染帧”区分开，避免把所有 pass 当成普通后期。
- 第五阶段拆玩家系统。把键盘/鼠标输入、`slide_move`、碰撞 brush 和视角更新独立成专题，和渲染 pass 分开理解。
- 第六阶段拆 present 层。单独分析控制台、HUD、菜单、FPS graph、motion blur、颜色量化和 CRT 包装，理解它为什么像一个小型游戏引擎。
- 第七阶段写学习路线。从教学角度拆成六个专题笔记：brush tracing、atlas/mipmap、lightmap baking、玩家碰撞、GBuffer present、HUD/console，不要求一次读完整工程。

### 学习拆解与前端展示补充

- 学习入口应是“Shadertoy 游戏引擎级工程”。这篇不能按单帧复刻画面学，必须把 Common、Buffer A/B/C/D、Image 的职责和数据流作为第一屏。
- 前端应提供 runtime 架构图：Common 资源/编码，Buffer A 程序 atlas/mipmap/玩家状态，Buffer B brush GBuffer，Buffer C lightmap/UI 资源，Buffer D 材质与动态效果，Image HUD/console/present。每个 pass 都应能单独预览。
- 调试图建议包括玩家状态内存表、brush 命中信息、GBuffer、lightmap 收敛、atlas tile、mipmap LOD、粒子/传送门 debug、console/HUD、motion blur 前后和 CRT 处理。
- 可交互参数建议包括固定输入回放、菜单/skill 状态跳转、debug view 切换、lightmap warm-up 帧数、motion blur 开关、HUD/console 开关和性能图。预览器应能自动推进启动流程，而不是只截一帧。
- 前端展示建议：详情页做“引擎总览 + pass debugger”，最终画面只是一个标签；默认先显示 pass 数据流和当前状态机阶段，避免用户把启动帧误判为普通截图。

## 其他信息

### 可复用技巧

- 大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。
- 传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。
- 程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。
- Buffer 可以被当作小型数据库：固定地址存状态、历史、选项、性能统计和烘焙资源。
- 复杂交互 shader 要把“渲染帧”和“游戏状态帧”分开思考，菜单暂停、输入滤波、低分辨率加载都属于状态系统问题。
- 自动预览器应兼容 Shadertoy 常用 uniform；本批新增的 `iFrameRate` 补丁就是为了这类大型旧 shader。

### 局限

- 这是对 Quake 的 tribute/recreation，版权和商用复用边界要单独审查；本地文档只作为技术理解。
- 代码规模非常大，单篇报告只能概括架构，后续应拆出“brush ray tracing”“lightmap baking”“程序纹理/字体”“Quake 物理”独立文档。
- 自动截图仍只是启动区静态帧，不能覆盖菜单、战斗、不同 skill hall 和调试视图。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：Top 200 复杂技术样本；虽然 `deep_status=reviewed_visual_and_code` 已有有效截图，但它同时包含 keyboard、五个 pass、lightmap/atlas 历史状态和大型程序资源生成，需要作为旗舰案例二次标注。
- Pass / 状态结构：Common 定义 atlas、GBuffer、lightmap sample、投影和编码工具；Buffer A 负责程序纹理/atlas mipmap、collision brush、`slide_move`、玩家状态、选项和性能统计；Buffer B 用轴对齐/非轴 brush 数据做 ray tracing 并输出 GBuffer/lightmap；Buffer C 累积 lightmap 和生成 UI texture/font；Buffer D 做 UV/texture mapping、粒子、传送门、动态效果和 GBuffer debug；Image 合成 console、HUD、motion blur、CRT 和最终 present。
- 资源判断：没有模型资源，也没有传统 Quake 贴图包；地图 brush、材质 atlas、UI 和字体大多编码/生成在 shader 中。唯一外部纹理是蓝噪声类 2D 辅助纹理，不是模型或美术贴图资产。
- 教学定位：Shadertoy 工程化旗舰案例，重点是多 pass 数据流、资源生成、玩家状态、brush tracing、lightmap 和 UI present 如何协作。
- 预览边界：截图已能显示启动区，但只是 introduction 起始阶段；战斗、菜单、不同 skill、传送门和 lightmap 收敛质量需要多帧/交互录制。
- 调试建议：拆成“Quake brush ray tracing”“程序 atlas/mipmap”“shader lightmap baking”“Quake 式碰撞和 `slide_move`”四个专题，并为 Web 查看器增加 Buffer B/C/D 调试视图入口。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“Shadertoy 游戏引擎工程 / Quake brush ray tracing / 程序资源生成 / lightmap baking / 玩家状态与 UI present”。它不是教程页，也不是外部模型资源展示；`Introduction` 是 Quake 关卡名语境，主分类应是游戏/交互工程。
- 源码证据：Common 的 `get_tile`、atlas/mipmap 常量、GBuffer pack/unpack、GameState/MenuState 地址定义说明它把 buffer 当内存布局使用。Buffer A 的文件头和实现覆盖程序纹理、mipmap、键盘/鼠标、`slide_move`、碰撞 brush、玩家状态和性能统计。
- 几何与资源证据：Buffer B 以 axial/non-axial brush 数据和 plane/material 表做 world ray tracing，输出 GBuffer/lightmap；Buffer C 累积 lightmap 并生成 UI/font 资源；Buffer D 用 atlas tile、LOD、动态光、粒子、传送门和 GBuffer debug 合成场景材质。这里没有传统 Quake 模型或贴图包。
- Present 层证据：Image pass 负责 console、id/Quake 风格文字、HUD、菜单、FPS graph、motion blur、颜色量化和 CRT 包装；本地样张能看到启动区、控制台文本和第一人称枪口，因此视觉证据有效。
- 教学拆法：教学手册里应把它作为“复杂 shader 工程化”章节的旗舰案例，拆成 pass 数据流图、资源生成、brush tracing、lightmap、玩家状态、UI present 六个小节，而不是要求读者一次读完整源码。
