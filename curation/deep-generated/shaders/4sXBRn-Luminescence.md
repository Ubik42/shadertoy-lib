# Luminescence

```yaml
id: 4sXBRn
name: Luminescence
author: BigWIngs
source_url: https://www.shadertoy.com/view/4sXBRn
local_folder: assets/love-top-1000/000385-4sXBRn-Luminescence
render_sample: artifacts/render-samples/4sXBRn-Luminescence.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深海水体中的发光水母群。画面以青蓝色水雾为背景，半透明水母伞部发出冷光，细长触须向下漂浮，远处还有更多较小的水母点缀空间深度。

## 代码理解

单 Image pass，但内部是完整的水母场景渲染器。`Dist` 计算点到线段的距离，用来构造触须和支撑结构；`VolTex` 和 `JellyTex` 分别生成伞体内部的体积纹理和表面纹理。水母主体是 SDF/raymarch 组合，伞部不是纯实心表面，而是通过多次体积采样叠出半透明厚度。

`render` 负责射线求交、法线、背景反射和伞部体积累积。触须通过重复的线段/距离场表现，伞体纹理使用角度、高度、半径和时间产生脉冲收缩。相机默认自动环绕，也可用鼠标观察；颜色和节奏还接了 `musicstream` 输入，因此水母发光和背景颜色会带一点音乐驱动的变化。

## 重写简介

一个程序深海水母群渲染器。它用距离场构造伞体、触须和重复个体，再用体积采样、表面纹理、半透明累积和蓝绿色水体背景表现水母在深海中发光漂浮的效果。

## 可复用技巧

- 半透明生物适合把 SDF 表面和局部体积采样结合，而不是只画一个硬壳。
- 触须可用点到线段距离场拼出，成本低且容易随时间摆动。
- 同一水母模型通过极坐标重复、尺度和相位差可以扩展成群体。

## 局限

- 代码注释标明 CC BY-NC-SA，公开再利用或训练分发需要额外注意授权。
- 水母运动是程序摆动，不是流体或软体模拟。
- 单 pass 里塞入建模、体积、光照和相机，后续整理应拆为水母 SDF、触须、体积发光三个子主题。

