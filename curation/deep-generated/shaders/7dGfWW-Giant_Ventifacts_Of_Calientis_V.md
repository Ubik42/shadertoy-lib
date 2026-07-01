# Giant Ventifacts Of Calientis V

```yaml
id: 7dGfWW
name: Giant Ventifacts Of Calientis V
author: msm01
source_url: https://www.shadertoy.com/view/7dGfWW
local_folder: assets/love-top-1000/000219-7dGfWW-Giant_Ventifacts_Of_Calientis_V
render_sample: artifacts/render-samples/7dGfWW-Giant_Ventifacts_Of_Calientis_V.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张科幻插画式外星沙漠：天空有多颗行星和强烈水平镜头光，地平线被斜坡和风蚀岩柱切开，前景有高速飞行器和小型车辆。它不是物理 3D raymarch 场景，更像用大量 2D 程序形状、纹理和时间偏移画出来的横向卷轴科幻画。

## 代码理解

作者在注释里写了完整的“Episode 457”科幻段落，还注明音乐 `A Defender Rises` by Skaven252，Creative Commons 3.0。代码主要是单 image pass 2D composition：`sdCircle` 画行星和月亮，`sdTriangle` 画飞船、车辆和轨迹，`metaDiamond` 画星点/闪光，`drawAtmoGradient` 做大气背景。

地形部分由 `fbm` 和 `GetMesaMaxHeight` 控制。`MesaLine` 生成风蚀岩柱高度，`SandLine` 生成沙丘轮廓，再采样多张纹理叠出岩层、沙面和垂直风化。`TimeVar` 推动屏幕波动、太阳遮罩、飞船位置、车辆尾迹和周期性滤镜。音乐流输入存在，但截图里主要验证的是视觉端。

## 重写简介

一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。

## 可复用技巧

- 复杂科幻画面不一定要 3D，2D SDF 图层加纹理也能形成完整叙事场景。
- 给 shader 写故事背景有助于理解为什么要有行星、飞船、岩柱和周期滤镜。
- 地貌可拆成高度线、材质线、阴影线三层，而不是一次性写成大函数。

## 局限

- 依赖多张纹理和 musicstream；本地截图只验证视觉，未验证音乐同步。
- 代码注释提到音乐来源和 Creative Commons 3.0，使用时应单独核对音频授权。
