# Shadertoy 学习资源分发包 v1

这是配合《研究了 1000 个热门 Shadertoy 后，我总结了这些》使用的精简资源包。它提供完整学习树、技术专题、代表案例深读和少量中文注释 GLSL 样例，适合在没有完整原始素材库时阅读和讨论技术路线。

## 阅读顺序

1. 从 `学习地图/1000个Shader学习地图与分类树.md` 按学习问题进入对应阶段和章节。
2. 先读 `技术专题/`，确认同一视觉题材下的算法边界和案例关系。
3. 进入 `逐篇深读/` 看锚点案例的 Pass、数据流和关键函数。
4. 在 `中文注释GLSL/` 对照完整可运行的源文件读代码。

## 内容范围

- 全量学习树与技术分布总览。
- 水体、地表形态/侵蚀/交互印记、透明材质/多介质光路、体积介质/云雾/发光现象、多 Pass 反馈/缓存/GPU 状态机五个专题。
- 水体、透明、体积火焰、地形编辑等代表案例的深读报告。
- `Liquid in glass`、`Reflect Refract TIR Fresnel RayT`、`IcePrimitives`、`Multiple Transparency`、`Volumetric cloud`、`Protean clouds`、`Jump Flooding`、`Fire!Fire!`、`LIGHTNING`、`Auroras` 的中文注释 GLSL 样例。

## 边界与使用

- 这个包是教学索引和本地分析材料，不代替完整工程的 1000 案例素材库和查看器。
- GLSL 原作权利归原作者；中文注释只用于本地教学阅读。二次分发或产品复用前，应按具体源码的许可与来源单独确认。
- 想运行完整查看器、访问完整素材、生成索引或继续贡献教材，请使用工程根目录 `D:\cs\ubik_playground\shadertoy-lib`。

## 完整查看器入口

完整工程已安装依赖时，在 `D:\cs\ubik_playground\shadertoy-lib\frontend` 执行 `npm run dev`，再打开 `http://127.0.0.1:5177/preview/`。当前本机已有的开发服务使用 `5178` 端口时，地址相应为 `http://127.0.0.1:5178/preview/`。

## 资源清单

详见 `资源清单.md`。压缩包根目录保持与本 README 相同的结构。
