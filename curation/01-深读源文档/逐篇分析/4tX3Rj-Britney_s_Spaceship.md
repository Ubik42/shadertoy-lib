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
```

## 简介

一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。

## 视觉理解

画面像在一艘超现实分形飞船内部飞行：暗色金属结构、重复通道、强烈高光和局部屏幕/灯带组成狭窄空间。缩略图右上有彩色条纹和视频纹理参与，整体是 deliberately surreal 的 raymarch 场景。

原始描述是 “Amazing Surface fractal in space + Britney Spears. Kind of surreal mess. Mouse enabled.” 原始标签包括：raymarching, fractal。它不是模型资产场景，几何主体是程序化分形。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入为一个 webm video。核心距离函数 `de()` 先把 z 方向做周期折叠，再对 `formula()` 进行 8 次 amazing-surface 风格迭代，得到分形船体距离；`screen()` 额外放入两块薄屏幕 SDF，并通过 `hid` 标记命中的是否是屏幕。

`raymarch()` 最多 100 步，命中后用 `normal()`、`shadow()`、`calcAO()` 和 `light()` 做普通局部光照。`colorize()` 再跑 15 次 fractal orbit trap，为非屏幕表面提供能量线、细节和颜色控制。

视频输入主要在 `light()` 里使用：命中屏幕时用 `texture(iChannel0, mod(1.-p.zy-vec2(.4,0.2), vec2(1.)))` 把视频映射到屏幕；非屏幕表面也会采样视频作为微弱的彩色条纹/发光纹理。`path()` 和 `move()` 提供自动飞行路径，鼠标可在默认路径基础上旋转视角。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:video mirrored webm | - |

### 教学拆解建议

- 在本地 viewer 验证 video texture 播放、循环和采样坐标是否正常。
- 与其他 video/media shader 统一记录“视频作为动态材质”的检索标签。
- 可补一张屏幕命中 `hid` 分支和普通船体分支的材质流程说明。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。

学习说明：

一个 video texture 驱动的分形飞船 raymarch shader。几何来自 Amazing Surface 类迭代和周期折叠，视频不是模型资源，而是被采样到屏幕和表面发光纹理中。

学习要点：
- 这篇是 Amazing Surface 分形船体 + video texture 动态材质，不是飞船模型资源案例。
- `de()` 先对 z 方向周期折叠，再用 `formula()` 进行 Amazing Surface 类迭代，形成无限分形船体/通道。
- `screen()` 额外放入薄屏幕 SDF，`hid` 标记当前命中类别，让屏幕和船体走不同材质分支。
- 屏幕材质分支采样 webm video 并增强高光，船体分支用 `colorize()` orbit trap 加低强度视频条纹。
- 视频输入是动态材质资源，不是模型；缺失时屏幕内容和表面发光纹理都会失真。
- `path/move` 提供自动飞行路线，鼠标只叠加视角旋转，适合分形 flythrough 的默认交互。
- 视觉语义和视频素材强绑定，复用时要处理视频授权与主题风险。

练习方向：
- 先关闭视频采样，只显示分形船体距离和 `hid` 材质 ID 调试色。这样能确认 Amazing Surface 船体、周期折叠通道和屏幕命中类别本身成立，不被动态视频纹理干扰。
- 单独实现 `screen()` 薄屏幕 SDF，并确认它如何与船体距离取最小值。屏幕需要是场景里的可命中几何分支，而不是后处理贴片；命中后才能走独立材质。
- 给屏幕分支接一个简单程序图案，再替换成 video texture，比较动态材质效果。程序图案用于验证 UV、翻转、循环和边界，视频纹理再提供真实动态内容。
- 在船体分支中逐步加入 orbit trap `colorize()` 和低强度视频条纹，观察表面如何变“活”。orbit trap 负责分形细节和能量线，视频条纹只应作为低强度动态材质，不应覆盖船体结构。
- 拆 `path/move` 相机：先固定相机看船体，再恢复自动飞行，最后加入鼠标旋转。飞行类分形场景的可读性很依赖默认路径，路径太快会掩盖材质调试。
- 做视频缺失 fallback。让屏幕分支在无 video 时显示程序网格、警示色或静态纹理，船体条纹降级为 orbit trap 发光。这样前端预览不会把资源缺失误判为几何失败。
- 记录一份动态媒体材质检查表：资源是否本地化、循环方式、采样坐标、授权、缺失 fallback 和是否进入训练/复用范围。视频是动态材质资源，不是模型资源，复用风险主要在素材语义和授权。
- 文档中把它归为 Amazing Surface 分形飞船 + video texture 材质。不要把视频说成模型资源；几何来自 raymarch 分形和 SDF 屏幕，视频只驱动屏幕内容与表面条纹。

### 学习拆解与前端展示补充

- 增加 fractal-spaceship geometry viewer。显示 z 周期折叠、Amazing Surface `formula()` 迭代次数、distance estimate、orbit trap 颜色和无限通道结构。
- 做 hit-id material inspector。单独输出 `screen()` 薄屏幕 SDF、船体距离、`hid` 命中类别、屏幕材质分支和非屏幕船体材质分支。
- 建 video-texture material panel。展示视频 UV、翻转/循环、屏幕采样、船体低强度条纹、缺视频 fallback 和动态媒体授权检查项。
- 做 flythrough-camera debug。显示 `path()`、`move()`、前方路径点、自动飞行方向、鼠标旋转叠加和相机速度对可读性的影响。
- 前端展示建议：提供 fractal DE/orbit trap split、screen hit-id overlay、video texture monitor、fallback texture switch、path/mouse camera viewer、material branch diagram、media-license warning 和“分形飞船动态材质非模型资源场景”提示。

## 其他信息

### 可复用技巧

- 分形通道可以用 `mod` 周期折叠 z 轴，制造无限飞船/隧道感。
- 用 `hid` 这类命中类别标记区分屏幕和船体，方便在同一 raymarch 中走不同材质。
- 视频纹理可作为动态屏幕内容，也可低强度混入发光条纹，增加“活的”表面细节。
- 自动路径 `path()` + 鼠标旋转适合飞行类 fractal scene 的默认体验。

### 局限

- 视觉依赖本地 webm 视频输入；缺视频时屏幕和发光纹理会明显失真。
- 分形结构和视频内容强绑定，复用时要注意视频素材授权和语义风险。
- 这是风格化 surreal 场景，不能当作真实 spaceship 建模或物理材质参考。

### 二次复查记录

这条的教学位置应是“分形 raymarch + 动态媒体材质”。它不是传统飞船模型，也不是单纯把视频铺满屏幕；几何主体来自 Amazing Surface 类 `formula()` 反复迭代，`de()` 对 z 方向做周期折叠后构造出无限延伸的分形船体/通道。视频输入只是在命中屏幕和表面发光纹理时被采样，因此它应被标成 video texture material，而不是模型资源案例。

`hid` 是这条里很实用的架构点。`de()` 返回 `vec2(distance, hitId)`，当距离接近 `screen()` 的薄屏幕 SDF 时把 `hid` 置为 1；后续 `light()` 根据这个标记走两套材质分支。屏幕分支高亮、增强 specular，并用视频坐标采样；船体分支使用 `colorize()` 的 orbit trap 结果和低强度视频条纹。这是学习“一个 raymarch 场景里如何区分材质类别”的好例子。

相机部分也值得单独讲。`path()` 定义飞行路线，`move()` 根据前方路径点构造方向，再把鼠标旋转叠到默认飞行上。教学时可以先关闭视频采样，只看分形体和 `hid` 材质差异；再打开视频，观察动态素材如何给屏幕和船体带来叙事性。复用风险主要来自视频内容和授权，也来自这种 surreal 语义和原素材强绑定。

### 质量审计记录

审计结论：这是 Amazing Surface 风格分形飞船 raymarch 与 video texture 材质结合的案例，源码和视频素材授权都需单独确认。它应放在 geometry.space-repetition-folding / fractal spaceship material 节点，并与动态媒体材质章节交叉引用。

教学拆解应从 `de` 的返回结构入手：z 方向周期折叠和 `formula` 迭代构成无限分形船体，`screen` 额外放入薄屏幕 SDF，`hid` 标记当前命中类别；raymarch 命中后，屏幕材质分支采样 video，高亮并增强 specular，船体材质分支使用 orbit trap `colorize` 和低强度视频条纹。`path/move` 提供自动飞行路线，鼠标只是在默认路径上叠加视角控制。

质量边界：视频是动态材质资源，不是模型资源；缺视频时屏幕和发光条纹会明显失真。手册中应把它作为“raymarch 场景如何区分材质类别并引入视频贴图”的案例，同时提醒素材语义和授权风险。
