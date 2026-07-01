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
