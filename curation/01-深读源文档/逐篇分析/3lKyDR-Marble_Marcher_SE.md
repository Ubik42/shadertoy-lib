# Marble Marcher: SE

```yaml
id: 3lKyDR
name: "Marble Marcher: SE"
author: michael0884
source_url: https://www.shadertoy.com/view/3lKyDR
local_folder: assets/love-top-1000/000195-3lKyDR-Marble_Marcher_SE
render_sample: artifacts/render-samples/3lKyDR-Marble_Marcher_SE.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

## 视觉理解

截图停在标题菜单：大字标题、Play/Levels 两个选项、背景中有带重复分形细节的平台和强烈景深模糊。它已经不是单一视觉 demo，而是完整交互游戏入口；画面底部 pass 信息显示 image/common/多个 buffer/keyboard/cubemap/texture 都参与渲染。

## 代码理解与教学拆解

### 当前代码阅读

`common.glsl` 集中定义几何、颜色编码、PBR 和关卡基础函数。`de_fractal`、`de_marble`、`mengerFold`、`boxFold` 等距离估计函数负责 Marble Marcher 的分形平台和球体碰撞；`pathtrace`、`ggxSample`、`fresnel`、`HenyeyGreenstein` 表明渲染层包含路径追踪/PBR 采样。

Buffer A 更像输入和物理状态层，包含 `PhysicsIteration`、`KeyPressEvent`、`LoadLevel`。Buffer B/C 负责渲染缓存、相机或时间积累，Image pass 做菜单、文字和最终输出。它是“游戏状态 + 分形 SDF + path tracing + UI”的多 buffer 工程。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

学习要点：
- 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。
- 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。
- 菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。
- 路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

练习方向：
- 第一阶段定义状态纹理。用一条状态纹理保存菜单页、关卡号、球体位置/速度、相机参数和计时器，并用调试文本显示当前状态值。
- 第二阶段做菜单状态机。实现 Play/Levels 两级菜单跳转、鼠标点击、键盘确认和返回，确认 UI 状态和游戏状态都能跨帧保存。
- 第三阶段写简化距离场。实现简化 `de_fractal`/`de_marble`，让同一距离函数同时用于 raymarch 命中、球体碰撞法线和关卡地形判断。
- 第四阶段验证物理迭代。在灰盒材质下调 `PhysicsIteration`、重力、摩擦、弹性和碰撞法线，先让球体运动稳定，再加入高质量渲染。
- 第五阶段拆 Buffer A 逻辑。把键盘事件、菜单点击、`LoadLevel`、输入边沿检测、持续按键和状态保存分开写，避免游戏逻辑散落到显示 pass。
- 第六阶段拆渲染链路。把低采样 pathtrace/simple shading、temporal accumulate、Image UI 分成三层，分别观察未收敛采样、累积后画面和菜单文字覆盖。
- 第七阶段做玩法验证清单。记录进入关卡、重置、不同关卡加载、球体运动、采样收敛和菜单覆盖，不以静态菜单截图代表完整验证。
- 第八阶段整理为 shader 应用架构。列出 Common、Buffer A、Buffer B/C、Image 各自拥有的数据和职责；强调它是架构分析案例，不是可直接复用的游戏模板。
- 增加多 buffer 应用架构图。Common、Buffer A 状态/物理、Buffer B pathtrace、Buffer C temporal 合成、Image UI 的读写关系和状态 texel 布局统一展示。
- 做菜单到关卡状态机。Play/Levels、关卡号、球位置/速度、相机、计时器和输入边沿检测分层显示，避免只用菜单截图代表完整能力。
- 建距离场双用途面板。`de_fractal/de_marble` 同时用于渲染和碰撞，显示 ray hit、物理法线、碰撞深度和关卡材质。
- 做采样收敛视图。simple shading、pathtrace 低采样、temporal accumulate、Image 菜单覆盖四层并排，说明游戏画面需要时间收敛。
- 前端展示建议：提供 state texture viewer、input replay、physics debug、render convergence、menu overlay 和“完整玩法需交互验证”提示。

## 其他信息

### 可复用技巧

- 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。
- 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。
- 菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。
- 路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

### 局限

- 当前截图只覆盖菜单态，真正关卡玩法还需要交互录制或多帧验证。
- 多 buffer 状态依赖键盘和历史帧，静态文档无法完整证明稳定性。
- 代码体量大，适合做深度案例，不适合作为普通生成模板直接复制。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把它从“菜单截图”提升为完整 Shadertoy 游戏/渲染工程案例。
- Pass / 状态结构：Common 定义分形关卡、球体、材质、PBR 与编码工具。Buffer A 读取 keyboard 和状态 buffer，处理 `KeyPressEvent()`、菜单点击、`LoadLevel()`、`PhysicsIteration()`、计时器、关卡与 marble 物理。Buffer B 读取 cubemap、噪声和状态，执行 `pathtrace()`/`ggxSample()` 等渲染采样。Buffer C 读取 B、历史帧和状态做 temporal/adaptive 合成。Image 读取渲染 buffer、状态和字体 texture，绘制菜单/文字与最终图。
- 核心算法：`de_fractal()`/`de_marble()` 同时服务渲染距离估计和游戏碰撞，`PhysicsIteration()` 用距离场法线、摩擦和按键力推进 marble。渲染侧包含 cubemap 环境、GGX 采样、Henyey-Greenstein 介质项和多帧合成；UI 侧用 shader 字体和 buffer 状态实现 Play/Levels 菜单。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 keyboard、cubemap、texture 和多 buffer 状态。它是完整交互应用，不是单帧视觉 demo。
- 预览边界：静态截图只验证标题菜单；完整能力需要键盘/鼠标进入关卡、等待路径追踪收敛，并采样游戏过程。
- 知识库用途：适合作为“Shadertoy 游戏状态机”“SDF 分形用于碰撞和渲染”“path-traced PBR game shader”“菜单/UI/物理/渲染多 buffer 分层”的深度案例。

### 质量审计记录

审计结论：这篇应归入 full Shadertoy game architecture / SDF fractal collision-and-rendering / multi-buffer stateful renderer。它已经超出视觉 demo，更接近把 Marble Marcher 的玩法、状态、菜单、物理和渲染移植到 Shadertoy。

教学手册中建议按 buffer 架构讲：Common 定义 `de_fractal`、`de_marble`、`scene`、材质和 PBR 工具，距离场既用于渲染又用于 marble 碰撞；Buffer A 用 1 行状态纹理保存鼠标、相机、marble 位置/速度、计时器、关卡参数，并处理 `KeyPressEvent`、菜单点击、`LoadLevel` 和 `PhysicsIteration`；Buffer B 从状态和 cubemap/噪声资源做 `simple_shading` 或 `pathtrace`，包含 GGX、Fresnel、Henyey-Greenstein、AO、shadow 和多 bounce 逻辑；Buffer C/Image 再做 temporal/adaptive 合成、菜单文字和最终输出。它非常适合做“shader 应用架构”章节的 capstone。

质量边界：当前截图只停在菜单，完整评估需要交互进入关卡、采样运动过程和收敛状态。源码未见统一明确许可证，并且是 Marble Marcher/CodeParade 作品移植；学习书中应强调架构分析价值，避免把它当作可直接复用的游戏模板。
