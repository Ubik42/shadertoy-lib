# Web 查看器

启动：

```powershell
npm --prefix frontend run dev
```

默认地址：

```text
http://127.0.0.1:5177/preview/
```

## 功能

- 本地渲染 shader。
- 搜索标题、作者、标签、中文分析、学习分类和技术路径。
- 查看中文分析、深读原文、GLSL 源码和原始 metadata。
- 打开原站 Shadertoy 链接。
- 打开 GLSL 入门、深度教学手册和技术簇规范。
- 在单个 shader 的学习属性区跳转到对应学习章节和相关技术簇，目前覆盖 2D 形状/Mask/抗锯齿、水体、SDF、空间折叠/分形、体素/DDA/网格遍历、透明/折射、PBR/BRDF、后处理/景深/CRT、复古媒体/像素/CRT-VHS、音频、输入通道/状态调试、多 Pass、纹理/Cubemap/媒体、媒体依赖/预览诊断、模拟/流体/粒子、应用/游戏/UI/文字、Shader 引擎/状态运行时、风格化/插画/NPR、大型场景/模块化/镜头、CineShader/固定镜头/短片、性能/短代码/Demoscene、短码展开/可读改写、公式/密度/短码隧道、复刻/完整 demo/工程案例、噪声、云雾体积、火焰/极光/闪电/能量线、地形高度场和程序星空/行星/宇宙背景。
- 在单个 shader 的学习导航中展示“本 shader 学什么”、前置阅读路径、技术分层、Pass 数据流图、输入与状态调试面板、源码入口和同类案例对照。
- Pass 数据流图按 renderpass 顺序展示 Image、Buffer、Sound、Common 等节点，标出 iChannel 输入、buffer 来源、自反馈、媒体/键盘/纹理依赖，并可直接跳到对应源码。
- 输入与状态调试面板会按当前 shader 检测鼠标、键盘、音频、buffer 状态和媒体依赖，给出数据契约、调试动作和人工测试清单。
- 显示本地预览能力和帧率。
- 支持用户笔记自动保存到对应逐篇分析的 `## 简介` 下的 `### 用户笔记`。
- 支持 sound pass、本地/合成音频纹理、mic、webcam、video 和 volume 预览能力。

## 前端数据来源

- `assets/love-top-1000/index.json`
- `curation/02-知识系统/机器索引/shader-index.json`
- `curation/02-知识系统/机器索引/shader-subtitles.json`
- `curation/02-知识系统/机器索引/preview-capabilities.json`
- `curation/02-知识系统/机器索引/related-index.json`
- `curation/02-知识系统/机器索引/shader-learning-map.json`
- `curation/01-深读源文档/逐篇分析/*.md` 中的 `### 用户笔记`
