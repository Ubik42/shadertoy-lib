# galaxy3

```yaml
id: Xsl3zX
name: galaxy3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Xsl3zX
local_folder: assets/love-top-1000/000437-Xsl3zX-galaxy3
render_sample: artifacts/render-samples/Xsl3zX-galaxy3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张俯视旋涡星系：中心白粉色高亮，外侧蓝灰色旋臂卷出，尘埃纹理沿旋臂拉伸。它不是 3D 星云飞行，而是二维图像空间中模拟旋涡星系密度和尘埃。

## 代码理解

单 Image pass。坐标先转极坐标，`shear = 2.*log(rho)` 形成对数螺旋扭曲。星系盘用 `exp(-r*r)` 控制密度，中心 bulge 也用指数衰减。`phase = NB_ARMS*(ang-shear)` 生成旋臂密度波，再用 `ang = ang - COMPR*cos(phase)` 压缩星臂。

`noise` 通过多层旋转纹理噪声产生气体/尘埃，且会按 `spires` 修正拉伸后的密度。键盘输入可切换显示层，星点大小还会根据分辨率调整。

## 重写简介

一个二维程序化旋涡星系。它用极坐标和对数螺旋构造旋臂，用指数函数控制星盘和核心密度，再把旋臂密度波、拉伸尘埃噪声和星点叠加成接近天文照片的旋涡银河。

## 可复用技巧

- 对数螺旋 `log(rho)` 是星系旋臂的核心坐标变换。
- 密度波压缩比直接画螺旋线更自然。
- 尘埃噪声应沿旋臂拉伸，并按变换导数修正亮度。

## 局限

- 作者也说明旋臂并不真实旋转，是视觉错觉。
- 是 2D 天体图像，不支持相机绕飞。
- 依赖纹理噪声和键盘切换层，批量截图只展示默认模式。

