# [SH17C] Let's Make A Ray Marcher

```yaml
id: MdBfRK
name: [SH17C] Let's Make A Ray Marcher
author: TekF
source_url: https://www.shadertoy.com/view/MdBfRK
local_folder: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher
thumbnail: assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg
render_sample: artifacts/render-samples/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.png
deep_status: reviewed_visual_and_code_tutorial
```

## 简介

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 `_mainImage()`，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

## 视觉理解

本地截图显示一个交互式教程界面：灰色文本面板说明如何从默认 Shadertoy shader 写出 3D ray marcher，右上角是用户 shader 的预览窗口，当前为蓝紫粉渐变。左下有能力 badge，右下有翻页按钮。绿色/黄色文字提示新增代码和改动代码，整体像把教程文档、代码练习和预览框都放进 Shadertoy canvas。

原始描述说明它面向有少量编程经验、想学习在 Shadertoy 里画 3D 场景的人；用户需要在 Shadertoy editor 中跟着教程改 Image 代码。

## 代码理解与教学拆解

### 当前代码阅读

这是 buffer + image 的教程容器。Image pass 中用户可编辑的 `_mainImage()` 初始只输出渐变；真正教程 UI、文字、按钮、示意图和状态记录在 Buffer A 中。

关键路径：

- `image.glsl` 只有一个 `_mainImage()` 和不可改 wrapper。wrapper 从 `iChannel3` 读取教程 frame，把用户 shader 输出嵌入教程预览框，再混合 Buffer A 输出的 UI 覆盖层。
- Buffer A 顶部用注释保存最终 ray marcher 示例，包括 `Sphere()`、`Scene()`、`Rotate()`、ray marching loop、normal 差分和 lighting。
- `text[]`、`lines[]`、`pages[]` 把整篇英文教程压成 `uint` 数组，`WallOfText()` 用字体纹理绘制页面文字。
- `Button()` 负责上一页、下一页、缩放按钮，并把点击状态写回 buffer 的前几个像素。
- `SphereMarchDiagram()` 和 `RayLaunchDiagram()` 用 2D 图形绘制 sphere tracing 过程和 ray launch 示意图。
- Buffer A 末尾把 frame、mouse、page、button timing 写入 buffer，下一帧继续读取，实现纯 shader UI 状态。

这个样本的价值是“教学 shader 的包装方式”：它不仅展示 raymarching，还把教程文案、演示图、练习窗口和 UI 状态都内嵌进 Shadertoy。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 教学拆解建议

- 把它作为“shader 教程/交互文档”专题样本，不只归到 raymarching。
- 记录 Buffer UI overlay 的通用框架，未来可用于本地知识库内嵌教学卡。
- 对照最终示例代码，整理最小 ray marcher 教学路线。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 `_mainImage()`，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

学习要点：
- 把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。
- 用 uint 数组编码文本页和行索引，适合在 shader 内嵌长文档。
- 示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。
- 纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

练习方向：
- 第一阶段完成最小 ray marcher。参考 Buffer A 顶部注释里的最终答案，手写 `Sphere()`、`Scene()`、相机 ray、march loop、差分法线和 Lambert 光照。
- 第二阶段理解 Image wrapper。分析用户 `_mainImage()` 如何被裁进教程预览框，如何与 Buffer A 的 UI overlay 混合，并显示预览区、遮罩区和用户输出区。
- 第三阶段解码教程文本系统。拆 `text[]`、`lines[]`、`pages[]` 的页面结构，理解长文档如何被压进 shader 并通过字体 atlas 绘制。
- 第四阶段复现纯 shader 状态机。用 buffer 前几个像素保存 page、mouse、button timing 和 zoom 状态，复现上一页、下一页、缩放按钮和 click debounce。
- 第五阶段拆教程容器与练习代码。把 raymarch 练习、UI overlay、文本页、按钮状态和答案注释分离，评估哪些部分适合迁移到本地前端。
- 第六阶段形成两张知识卡。一张是最小 SDF ray marcher 路线，另一张是“用 shader 做交互式教程容器”的工程结构；本地 viewer 只覆盖默认页面，完整交互另记。
- 给本地前端写迁移方案：教程分页、按钮、文本和答案提示放到 HTML/React 层，shader 只保留预览框和学生代码输出。这样更适合人类学习，也避免在 GLSL 里维护大段 UI 文本。
- 设置学生检查点：只显示球体、加入法线、加入 Lambert、加入阴影、加入组合 SDF、加入相机移动。每个检查点都配一张预期图，方便定位 raymarch 初学者最常见的错误。
- 做状态与调试覆盖层：显示当前 page、鼠标命中区、预览框边界、buffer state 像素和按钮 debounce 状态。这个 shader 的另一半价值是“shader 内部交互系统”，不能只当普通 SDF 教程读。

### 学习拆解与前端展示补充

- 这篇应拆成两个知识条目：最小 SDF ray marcher 学习路线，以及 shader 内交互教程容器。前端展示时两条线都要保留，不能只按最终教程页面归类。
- Raymarch 线应提供学生检查点：只显示球体、加入 march loop、加入法线、加入 Lambert、加入 ambient/gamma、加入组合 SDF、加入阴影。每个检查点配预期图和常见错误。
- 教程容器线应展示 Buffer A 的 packed text、pages、buttons、diagram、buffer state，以及 Image wrapper 如何把用户 `_mainImage` 裁进预览框并叠加 UI overlay。
- 如果迁移到本地前端，教程分页、按钮、文本、答案提示更适合放到 HTML/React 层，shader 只保留预览框和学生代码输出。前端文档应给出这条迁移建议。
- 前端展示建议：做成“交互 Raymarch 教程容器页”，包含最小 raymarch 课程、预览框 wrapper、Buffer UI overlay、packed text 解码、按钮状态像素、示意图页、字体 atlas 依赖和本地 viewer 交互边界。

## 其他信息

### 可复用技巧

- 把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。
- 用 `uint` 数组编码文本页和行索引，适合在 shader 内嵌长文档。
- 示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。
- 纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

### 局限

- 真实交互依赖 Shadertoy editor 和鼠标点击，本地 viewer 只能预览教程默认页面。
- 文本和页面数据高度压缩，不适合手工维护。
- 字体依赖外部纹理，迁移时需要一起带上字体 atlas。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“教程容器 shader”，不是单纯 raymarching demo。Image pass 故意只暴露一个可编辑 `_mainImage()`，Buffer A 则负责整套教程系统：最终答案注释、正文分页、按钮、示意图、预览框、鼠标状态和页面状态。

教学拆解建议按两条线讲：

- Raymarching 学习线：Buffer A 顶部注释给出最终代码，从 `Sphere()` 到 `Scene()`，再到相机 ray、100 步 sphere tracing、差分法线、Lambert 光照、环境光和 gamma。这个路线适合作为最小 SDF ray marcher 教程。
- 教程 UI 工程线：`text[]` 存压缩字符，`lines[]` 存每行字符范围/缩进/颜色，`pages[]` 存分页起止；`WallOfText()` 读取字体 atlas 绘字，`Button()` 处理翻页和缩放按钮，`RayLaunchDiagram()` / `SphereMarchDiagram()` 画概念示意。
- 状态存储线：Buffer A 的前几个像素保存 frame、last mouse、page number 和按钮 click times。Image pass wrapper 从 `iChannel3` 读取 frame，把用户 `_mainImage()` 输出裁进预览框，再把 Buffer A 的 UI alpha overlay 混上去。

源码复核补充：

- `mainImage(out vec4 o, vec2 u)` 这行 wrapper 是关键：`_mainImage(o, u*s.zw-s.xy)` 让用户 shader 在教程预览框坐标系中运行；`o=mix(o,t,t.a)` 让 UI 可以盖在用户结果上。
- `page += pageUpClickTime == 0. ? -1. : pageDownClickTime == 0. ? 1. : 0.` 说明翻页完全由 shader buffer 状态驱动，没有 DOM 或外部脚本。
- 第 3 页显示 `RayLaunchDiagram()`，第 5 页显示 `SphereMarchDiagram()`，教程不是纯文字，而是在 shader 内同步画概念图。
- 字体依赖外部 atlas，前端/本地 viewer 若缺这张纹理，会让教程主体不可读，即使用户预览框仍能显示。

学习定位：

- 适合放在“读 ShaderToy 工程、教程容器与最小 ray marcher”章节。
- 对 AI 检索很有价值的关键词是：interactive shader tutorial、editable mainImage wrapper、buffer UI overlay、packed text in uint arrays、page state buffer、sphere tracing diagram、minimal SDF ray marcher。
- 后续可以把它拆成两个知识条目：一条讲 ray marcher 学习路线，一条讲“如何在 shader 里做交互式教程界面”。

### 质量审计记录

审计结论：这是交互式 shader 教程容器与最小 ray marcher 学习路线的双重案例，源码没有明确统一许可证。它应作为“教程型 Shadertoy 工程”重点样本，而不是只归到 raymarching 效果。

教学拆解应分两条线：raymarch 线从 `Sphere/Scene`、相机 ray、sphere tracing loop、差分法线到 Lambert/ambient/gamma；教程容器线从 Buffer A 的 packed text、pages、buttons、diagram、buffer state，到 Image wrapper 将用户 `_mainImage` 裁进预览框并叠加 UI。两条线共同说明如何在 shader 内构建学习环境。

质量边界：本地 viewer 只能预览默认页面，完整交互依赖字体 atlas、鼠标和 Shadertoy editor；文本数据高度压缩，维护成本高。手册中应拆成“最小 ray marcher”与“shader 内交互教程 UI”两个知识条目。
