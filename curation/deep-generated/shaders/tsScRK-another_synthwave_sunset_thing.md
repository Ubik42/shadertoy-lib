# another synthwave sunset thing

```yaml
id: tsScRK
name: another synthwave sunset thing
author: stduhpf
source_url: https://www.shadertoy.com/view/tsScRK
local_folder: assets/love-top-1000/000232-tsScRK-another_synthwave_sunset_thing
render_sample: artifacts/render-samples/tsScRK-another_synthwave_sunset_thing.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是典型 synthwave 场景：紫粉天空、低多边形山脉、透视网格地面、中心条纹落日和星点。网格线有轻微噪声抖动，山体边缘像三角剖分后的霓虹线框，整体是复古音乐可视化风格。

## 代码理解

作者的核心实验是 pseudo tessellation noise。`trinoise` 和 `edgeMin` 生成三角形/剖分感噪声，`map` 用它构造山地高度和边缘距离，`intersect` 则沿视线 march 到地形。天空由 `gsky`、`starnoise` 和 `addsun` 生成，太阳的横向条纹来自对圆盘区域的周期性遮挡。

地面网格和山地线框并不是模型数据，而是坐标空间中的周期线和三角噪声边缘。源码还保留了音频输入逻辑：`amp`/`audio_vibration_amplitude` 可从声道读取幅度，让地形或视觉强度随音乐变化。因此它属于“程序化 synthwave 地形 + 可选音乐可视化”。

## 重写简介

一个程序化 synthwave 日落 shader。它用三角剖分感噪声生成线框山脉，用 raymarch/高度查询绘制远景地形，再叠加透视霓虹网格、星空和条纹太阳，并可接入音频幅度做音乐可视化。

## 可复用技巧

- 三角噪声边缘可以替代真实网格模型，快速得到低多边形山体。
- 地面透视网格与中心太阳是复古未来风格的高识别组合。
- 条纹太阳可用圆形 SDF 加周期遮罩实现。
- 音频幅度只需少量参数，就能让静态场景变成 visualizer。

## 局限

- 源码中未看到明确许可声明。
- 这是风格化视觉，不追求真实地形或真实光照。
- 自动标签不能只写 sunset，还应包括 synthwave、wireframe terrain、music visualizer。

## 二次复查记录

another synthwave sunset thing 是“程序化 synthwave 地形构图”的完整样本。它把远山线框、地面透视网格、条纹太阳、星空、霓虹调色和可选音频幅度都塞进一个风格明确的画面里。教学定位应是 stylized procedural terrain / retro visualizer，而不是真实山体渲染。

核心地形来自 `trinoise` 与 `edgeMin`。代码并没有加载三角网格模型，而是在噪声空间里制造类似三角剖分边缘的距离信号，`map` 返回高度和边缘信息，`intersect` 沿视线最多 500 步推进到高度场。山体线框感来自噪声边界，地面网格来自坐标周期线，两者都属于“在函数空间里画结构”，不是 mesh wireframe。

画面风格由多层 2D/3D 规则拼起来：`gsky`、`starnoise` 和 `addsun` 负责天空、星点和条纹太阳；低机位地面网格负责透视速度感；紫粉和青蓝色相承担复古未来风格。源码中有 motion blur 相关的时间扰动，像素使用 hash 得到不同 `dt`，让画面在运动时不那么硬。

音频部分需要谨慎标注：源码保留了 `iChannel0` 采样与 `audio_vibration_amplitude` 的设计，但顶部宏 `disable_sound_texture_sampling` 默认禁用了声纹采样。因此它可以归入“可接音频 visualizer 的 shader”，但本地当前渲染不等于已经有实时音乐输入。学习时应重点看它如何给视觉强度预留音频驱动参数，而不是把它当成完整音频播放器。

## 后续复查重点

- 教学书中和其他 synthwave/网格地面条目合并，讲风格化构图的固定组件。
- 可补“真实 mesh wireframe 与噪声边缘 wireframe”的区别。
- 前端标签建议补 pseudo-tessellation-noise、synthwave-terrain、optional-audio-visualizer。
## 质量审计记录

审计结论：这篇应归入 stylized procedural terrain / pseudo-tessellation noise / optional audio visualizer。它的关键不是普通夕阳，而是用函数空间里的三角噪声边界模拟 wireframe 山体，再用网格地面、条纹太阳和紫粉调色固定 synthwave 语义。

教学手册中建议把 `trinoise` 和 `edgeMin` 作为主线讲：三角格坐标把高度噪声和边缘距离一起返回，`map` 把它变成地形高度场，`intersect` 用高度场 march 找交点；天空由 `gsky/starnoise/addsun` 负责，条纹太阳来自圆盘方向上的周期遮罩。源码保留音频纹理入口，但 `disable_sound_texture_sampling` 默认开启，所以当前本地样张是非音频驱动版本。

质量边界：源码未见明确许可证。分类时可以标“可接音频 visualizer”，但前端能力和教学书中应把默认路径写成程序化 synthwave 场景，避免误导为已启用实时音乐分析。
