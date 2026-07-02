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
draft_source: curation/generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md
```

## 视觉判断

本地截图显示一个交互式教程界面：灰色文本面板说明如何从默认 Shadertoy shader 写出 3D ray marcher，右上角是用户 shader 的预览窗口，当前为蓝紫粉渐变。左下有能力 badge，右下有翻页按钮。绿色/黄色文字提示新增代码和改动代码，整体像把教程文档、代码练习和预览框都放进 Shadertoy canvas。

原始描述说明它面向有少量编程经验、想学习在 Shadertoy 里画 3D 场景的人；用户需要在 Shadertoy editor 中跟着教程改 Image 代码。

## 代码理解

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

## 重写简介

交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 `_mainImage()`，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。

## 可复用技巧

- 把教程 UI 做成 buffer overlay，Image pass 只保留可编辑练习代码，可以降低学习者认知负担。
- 用 `uint` 数组编码文本页和行索引，适合在 shader 内嵌长文档。
- 示例代码、最终答案和扩展建议可以放在注释中，运行时只绘制必要引导。
- 纯 shader 按钮状态可以存到 buffer 前几个像素，下一帧读取处理 click timing。

## 局限

- 真实交互依赖 Shadertoy editor 和鼠标点击，本地 viewer 只能预览教程默认页面。
- 文本和页面数据高度压缩，不适合手工维护。
- 字体依赖外部纹理，迁移时需要一起带上字体 atlas。

## 后续复查重点

- 把它作为“shader 教程/交互文档”专题样本，不只归到 raymarching。
- 记录 Buffer UI overlay 的通用框架，未来可用于本地知识库内嵌教学卡。
- 对照最终示例代码，整理最小 ray marcher 教学路线。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md`
- Local folder: `assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher`
- Thumbnail: `assets/love-top-1000/000148-MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher/thumbnail.jpg`
