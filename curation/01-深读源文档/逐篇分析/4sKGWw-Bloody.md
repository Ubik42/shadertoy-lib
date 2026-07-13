# Bloody

```yaml
id: 4sKGWw
name: Bloody
author: huwb
source_url: https://www.shadertoy.com/view/4sKGWw
local_folder: assets/love-top-1000/000146-4sKGWw-Bloody
thumbnail: assets/love-top-1000/000146-4sKGWw-Bloody/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 `x=height, y=external force` 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，可以把 `d_vid` 替换成程序噪声、鼠标笔刷或音频能量。

## 视觉理解

Bloody 是一个把视频扰动映射成红色液面高度场的流体效果：画面像一层厚重红色液体覆盖在摄像机画面上，人物或视频轮廓只以模糊的暗部形状浮现，右上角有非常尖锐的高光。

原始标签包括：fluid, blood, waveequation, jeanclaudevandamme。

原始描述线索：More of a remix of my last shader Msy3D1 than something new, but i thought the result came out pretty well and was worth sharing. Worth trying with a webcam too (change channel2, buf B).

视觉上最重要的不是“红色调色”，而是视频输入、鼠标扰动和波动方程共同制造的液面起伏。当前本地素材已包含 `webm` 视频，因此知识库里应归为“视频输入驱动的高度场流体 + 液面 raymarch”，而不是普通海面或静态血色滤镜。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是双 buffer 波动模拟加最终高度场渲染，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：283
- GLSL 字节数：7580
- 主要函数名：`DE`, `cam`, `h`, `mainImage`

- bufferReads: 0
- textureSamples: 14
- loops: 1
- noiseMentions: 0
- raymarchMentions: 4
- sdfMentions: 0
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 2:video /media/a/35c87bcb8d7af24c54d41122dadb619dd920646a0bd0e477e7bdc6d12876df17.webm<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

核心链路：

- `Buf B` 采样视频 `iChannel2`，把亮度偏差写入 `d_vid`，并把这个值放到输出的 `y` 通道；它同时用上下左右四邻域和上一状态做 wave equation 更新。
- `Buf A` 再走一遍近似相同的波动传播，但读取 `Buf B` 的 `y` 通道作为外部力，源码注释说明这是为了避开视频同步问题，也等于每帧做两次模拟步。
- 鼠标输入会通过相机射线投到液面平面上，再向附近像素注入扰动，所以这个 shader 既能被视频驱动，也能交互搅动。
- `Image` pass 把 `Buf A` 当作高度图，`h(p)` 从 `p.xz / HEIGHTMAPSCALE + 0.5` 采样高度，`DE(p)=p.y-h(p)` 形成高度场距离估计。
- raymarch 只走 8 步，但遇到符号翻转会用 secant correction 修正表面交点；法线来自高度场有限差分，材质是红色 diffuse/subsurface 加非常高指数的 specular。

### 教学拆解建议

- 用本地 viewer 验证视频输入路径和 `webm` 解码是否稳定。
- 如果要给 AI 生成任务复用，优先抽取 `Buf A/B` 的 wave equation 与 `Image` 的 heightfield raymarch，而不是直接学习红色调色。
- 可以做一个无视频版本，把 `d_vid` 改成噪声或音频能量，便于工程内无素材演示。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、高度场追踪：海面、地形与单值表面。难度 5，定位：参考样本。

学习说明：

Bloody 可以作为“外部媒体驱动的 2D 波动方程，再提升成 3D 液面”的案例。复刻时可以先做 `x=height, y=external force` 的反馈 buffer，再用固定相机 raymarch 高度图；如果不需要视频素材，可以把 `d_vid` 替换成程序噪声、鼠标笔刷或音频能量。

学习要点：
- 把视频亮度先写成外部力场，再让它进入波动方程。
- 双 buffer 交替推进高度状态，能在 Shadertoy pass 模型里做更快的液面振荡。
- Image pass 把反馈高度图当成 3D 高度场，用少量步进和 secant correction 求表面。
- 有限差分法线、红色 diffuse/subsurface 和高指数 specular 共同塑造厚重液体感。

练习方向：
- 做一个 `x=height, y=external force` 的 feedback buffer，先用调试色显示高度和外部力的分离。height 是波面当前状态，external force 是视频、鼠标或程序噪声注入的扰动源。把二者分开看，才能理解它不是直接把视频贴在液体上，而是把外部素材转成波动方程的激励。
- 用视频亮度、鼠标投影或程序噪声生成外部力，观察波动方程如何把输入素材变成液面扰动。没有视频资源时，建议用鼠标圆形压力或低频噪声替代，这样本地复现不会依赖外部 media。练习时分别调阻尼、传播速度和 force 强度，记录液面从“水波”变成“粘稠红色表面”的临界点。
- 用 Buffer B 写外力并推进一轮，Buffer A 再读取外力推进第二轮，对比单步和双 buffer 更新的振荡速度。双 pass 的意义是让同一帧内做更多波动迭代，使扰动扩散更快、更连续；代价是反馈链更难调试，任何通道格式或清屏错误都会积累成异常能量。
- 将高度图 raymarch 成红色液面：距离估计可以写成 `DE(p)=p.y-h(p.xz)`，少量步进后用 secant correction 修正 surface crossing。打开和关闭 secant correction 对比，可以看到交点修正对薄高度场很关键，否则液面边缘容易抖动、穿透或出现阶梯感。
- 替换红色 diffuse/subsurface 和高指数 specular，确认“厚重液体感”来自材质包装，不等于完整 3D 血液或流体模拟。这个 shader 的核心是 2D 高度场波动 + 红色材质 + 高光反射；它能做表面液体、血池、黏液、颜料池，但不能表达真实体积血液、飞溅粒子或复杂三维流体卷曲。
- 增加 force/height 双通道查看器。Buffer B 视频力、Buffer A 主高度、鼠标扰动和最终高度图分别显示，避免把视频纹理误当作直接颜色层。
- 做波动方程邻域面板。选中像素显示上下左右高度、上一帧状态、阻尼、外力和更新后值，用于诊断反馈爆炸或过度衰减。
- 建 secant correction 对照。少步数 raymarch、无修正、有修正、高步数参考四版并排，说明薄高度场为什么需要交点修正。
- 做输入替换实验。video、鼠标笔刷、程序噪声、音频低频四种 force source 共用同一模拟/渲染链，方便无视频时学习。
- 前端展示建议：提供 video/force badges、wave equation inspector、heightfield raymarch debug、secant compare、force-source selector 和“高度场非 3D 流体”提示。

## 其他信息

### 可复用技巧

- 把视频亮度先写成外部力 `d_vid`，再进入波动方程，比直接把视频染色更容易得到“画面推动液体”的结构。
- 双 buffer 交替推进波动方程，能在 Shadertoy 这种 pass 模型里做更快的液面振荡。
- 把视频亮度转换成力场，而不是直接贴到画面上，可以得到“素材影响动态、动态再决定视觉”的效果。
- 高度场 raymarch 中检测 surface crossing 后用 secant 法修正，能在少量步数下维持交点稳定。
- 固定相机、有限差分法线、强高光和暗角组合起来，可以把二维模拟包装成厚重的液体镜头。

### 局限

- 视觉效果依赖视频输入；没有 `channel2` 的情况下仍能跑波动方程，但“人物轮廓浸在红色液体里”的核心观感会丢失。
- 这是高度场液面，不是完整 3D 体积血液；遮挡、翻卷、飞溅等三维流体现象都不在模型内。
- raymarch 步数很少，靠 secant 修正和固定镜头维持效果，迁移到大范围自由镜头时需要提高步数或改成解析高度场求交。
- 本地预览质量取决于 `webm` 解码和视频通道绑定；无视频 fallback 应显式改成噪声、鼠标或音频驱动力。

### 二次复查记录

这篇适合放在“媒体输入驱动模拟 / heightfield 液面 raymarch”的章节。它不是把视频直接染红，而是把视频亮度变成波动方程的外部力，再把波动高度场提升成 3D 液面渲染。

Buffer B 是媒体力场入口。它采样 `iChannel2` 的视频亮度，计算 `d_vid=.06*(texture(...).x-0.7)`，同时读上一状态和四邻域做一次波动传播，输出 `vec4(d,d_vid,0,0)`。鼠标也会被相机投到液面平面附近，向局部像素注入扰动。

Buffer A 再读 Buffer B 的 `y` 通道作为外部力，走相同的传播公式。源码注释说这样是为了避开 video sync 问题；教学上可以理解为“视频 force 先隔离，再进入主高度场模拟”。双 buffer 交替后得到更稳定的液面状态。

Image pass 把 Buffer A 的红色通道当高度：`h(p)=hscale*texture(iChannel0,p.xz/HEIGHTMAPSCALE+0.5).x`，`DE(p)=1.2*(p.y-h(p))`。raymarch 只有少量步数，但如果 `dNext/d<0` 检测到穿过表面，就用 secant correction 修正交点。

材质刻意夸张。法线由高度场有限差分得到，diffuse/subsurface 给红色液体厚重感，specular 指数高达 4000，形成截图里尖锐高光。手册中应把它作为“视频 -> 力场 -> 波面 -> 高光液体”的完整链路案例。

### 质量审计记录

审计结论：这是视频输入驱动 2D 波动方程，再提升为高度场液面 raymarch 的模拟案例，源码没有明确统一许可证且依赖 webm/video 输入。它应放在“媒体输入 -> 力场 -> 反馈模拟 -> 3D 表面渲染”的工程路径里。

教学拆解应按 pass 讲：Buffer B 采样视频亮度生成外部力 `d_vid` 并做一次四邻域波传播；Buffer A 读取该力场再推进主高度状态；Image pass 把 Buffer A 的高度转为 `DE(p)=p.y-h(p)`，用少量步进和 secant correction 求液面交点，再由高度差分法线、红色 diffuse/subsurface 和高指数 specular 做厚重血液观感。

质量边界：这是高度场液面，不是 3D 血液体积；视频缺失会丢失人物轮廓驱动，固定镜头和少步数依赖当前构图。手册中应提供无视频替代版思路，用噪声、鼠标或音频能量替换 `d_vid`。
