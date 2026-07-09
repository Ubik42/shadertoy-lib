# Britney's Spaceship

```yaml
id: 4tX3Rj
name: Britney's Spaceship
author: Kali
source_url: https://www.shadertoy.com/view/4tX3Rj
local_folder: assets/love-top-1000/000139-4tX3Rj-Britney_s_Spaceship
thumbnail: assets/love-top-1000/000139-4tX3Rj-Britney_s_Spaceship/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_video_fractal_spaceship
draft_source: curation/generated/shaders/4tX3Rj-Britney_s_Spaceship.md
```

## 视觉判断

画面像在一艘超现实分形飞船内部飞行：暗色金属结构、重复通道、强烈高光和局部屏幕/灯带组成狭窄空间。缩略图右上有彩色条纹和视频纹理参与，整体是 deliberately surreal 的 raymarch 场景。

原始描述是 “Amazing Surface fractal in space + Britney Spears. Kind of surreal mess. Mouse enabled.” 原始标签包括：raymarching, fractal。它不是模型资产场景，几何主体是程序化分形。

## 代码理解

单 Image pass，输入为一个 webm video。核心距离函数 `de()` 先把 z 方向做周期折叠，再对 `formula()` 进行 8 次 amazing-surface 风格迭代，得到分形船体距离；`screen()` 额外放入两块薄屏幕 SDF，并通过 `hid` 标记命中的是否是屏幕。

`raymarch()` 最多 100 步，命中后用 `normal()`、`shadow()`、`calcAO()` 和 `light()` 做普通局部光照。`colorize()` 再跑 15 次 fractal orbit trap，为非屏幕表面提供能量线、细节和颜色控制。

视频输入主要在 `light()` 里使用：命中屏幕时用 `texture(iChannel0, mod(1.-p.zy-vec2(.4,0.2), vec2(1.)))` 把视频映射到屏幕；非屏幕表面也会采样视频作为微弱的彩色条纹/发光纹理。`path()` 和 `move()` 提供自动飞行路径，鼠标可在默认路径基础上旋转视角。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:video mirrored webm | - |

## 重写简介

一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。

## 可复用技巧

- 分形通道可以用 `mod` 周期折叠 z 轴，制造无限飞船/隧道感。
- 用 `hid` 这类命中类别标记区分屏幕和船体，方便在同一 raymarch 中走不同材质。
- 视频纹理可作为动态屏幕内容，也可低强度混入发光条纹，增加“活的”表面细节。
- 自动路径 `path()` + 鼠标旋转适合飞行类 fractal scene 的默认体验。

## 局限

- 视觉依赖本地 webm 视频输入；缺视频时屏幕和发光纹理会明显失真。
- 分形结构和视频内容强绑定，复用时要注意视频素材授权和语义风险。
- 这是风格化 surreal 场景，不能当作真实 spaceship 建模或物理材质参考。

## 后续复查重点

- 在本地 viewer 验证 video texture 播放、循环和采样坐标是否正常。
- 与其他 video/media shader 统一记录“视频作为动态材质”的检索标签。
- 可补一张屏幕命中 `hid` 分支和普通船体分支的材质流程说明。

## 二次复查记录

这条的教学位置应是“分形 raymarch + 动态媒体材质”。它不是传统飞船模型，也不是单纯把视频铺满屏幕；几何主体来自 Amazing Surface 类 `formula()` 反复迭代，`de()` 对 z 方向做周期折叠后构造出无限延伸的分形船体/通道。视频输入只是在命中屏幕和表面发光纹理时被采样，因此它应被标成 video texture material，而不是模型资源案例。

`hid` 是这条里很实用的架构点。`de()` 返回 `vec2(distance, hitId)`，当距离接近 `screen()` 的薄屏幕 SDF 时把 `hid` 置为 1；后续 `light()` 根据这个标记走两套材质分支。屏幕分支高亮、增强 specular，并用视频坐标采样；船体分支使用 `colorize()` 的 orbit trap 结果和低强度视频条纹。这是学习“一个 raymarch 场景里如何区分材质类别”的好例子。

相机部分也值得单独讲。`path()` 定义飞行路线，`move()` 根据前方路径点构造方向，再把鼠标旋转叠到默认飞行上。教学时可以先关闭视频采样，只看分形体和 `hid` 材质差异；再打开视频，观察动态素材如何给屏幕和船体带来叙事性。复用风险主要来自视频内容和授权，也来自这种 surreal 语义和原素材强绑定。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4tX3Rj-Britney_s_Spaceship.md`
- Local folder: `assets/love-top-1000/000139-4tX3Rj-Britney_s_Spaceship`
- Thumbnail: `assets/love-top-1000/000139-4tX3Rj-Britney_s_Spaceship/thumbnail.jpg`

## 质量审计记录

审计结论：这是 Amazing Surface 风格分形飞船 raymarch 与 video texture 材质结合的案例，源码和视频素材授权都需单独确认。它应放在 geometry.space-repetition-folding / fractal spaceship material 节点，并与动态媒体材质章节交叉引用。

教学拆解应从 `de` 的返回结构入手：z 方向周期折叠和 `formula` 迭代构成无限分形船体，`screen` 额外放入薄屏幕 SDF，`hid` 标记当前命中类别；raymarch 命中后，屏幕材质分支采样 video，高亮并增强 specular，船体材质分支使用 orbit trap `colorize` 和低强度视频条纹。`path/move` 提供自动飞行路线，鼠标只是在默认路径上叠加视角控制。

质量边界：视频是动态材质资源，不是模型资源；缺视频时屏幕和发光条纹会明显失真。手册中应把它作为“raymarch 场景如何区分材质类别并引入视频贴图”的案例，同时提醒素材语义和授权风险。
