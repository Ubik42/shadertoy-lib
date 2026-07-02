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

## 视觉判断

截图停在标题菜单：大字标题、Play/Levels 两个选项、背景中有带重复分形细节的平台和强烈景深模糊。它已经不是单一视觉 demo，而是完整交互游戏入口；画面底部 pass 信息显示 image/common/多个 buffer/keyboard/cubemap/texture 都参与渲染。

## 代码理解

`common.glsl` 集中定义几何、颜色编码、PBR 和关卡基础函数。`de_fractal`、`de_marble`、`mengerFold`、`boxFold` 等距离估计函数负责 Marble Marcher 的分形平台和球体碰撞；`pathtrace`、`ggxSample`、`fresnel`、`HenyeyGreenstein` 表明渲染层包含路径追踪/PBR 采样。

Buffer A 更像输入和物理状态层，包含 `PhysicsIteration`、`KeyPressEvent`、`LoadLevel`。Buffer B/C 负责渲染缓存、相机或时间积累，Image pass 做菜单、文字和最终输出。它是“游戏状态 + 分形 SDF + path tracing + UI”的多 buffer 工程。

## 重写简介

一个把 Marble Marcher 移植到 Shadertoy 的多 buffer 游戏 shader。它用 SDF 分形做关卡和碰撞，用 buffer 保存键盘输入、物理与渲染状态，再用路径追踪/PBR 和文字菜单包装成可玩的互动作品。

## 可复用技巧

- 复杂交互 shader 可以把状态、物理、渲染和 UI 分到不同 buffer。
- 距离估计函数不仅能渲染分形，也能给游戏碰撞和关卡逻辑服务。
- 菜单文字可以直接用 shader 字体绘制，不必依赖 DOM。
- 路径追踪和 cubemap 资源能让抽象分形平台获得更强材质感。

## 局限

- 当前截图只覆盖菜单态，真正关卡玩法还需要交互录制或多帧验证。
- 多 buffer 状态依赖键盘和历史帧，静态文档无法完整证明稳定性。
- 代码体量大，适合做深度案例，不适合作为普通生成模板直接复制。
