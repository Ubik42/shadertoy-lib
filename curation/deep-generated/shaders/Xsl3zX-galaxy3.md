# galaxy3

```yaml
id: Xsl3zX
name: galaxy3
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Xsl3zX
local_folder: assets/love-top-1000/000437-Xsl3zX-galaxy3
render_sample: artifacts/render-samples/Xsl3zX-galaxy3.png
deep_status: reviewed_visual_and_code_log_spiral_galaxy_keyboard_layers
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique、interaction-audit 和 preview-capability-gap；需要把键盘层切换和二维星系模型边界写清楚。
- Pass / 状态结构：单 Image pass，输入两张 texture 和 keyboard。没有 buffer、模型、视频、musicstream、sound 或 volume。
- 核心算法：坐标转极坐标后用 `shear = 2.*log(rho)` 构造对数螺旋；`phase = NB_ARMS*(ang-shear)` 生成旋臂密度波，再通过 `ang = ang - COMPR*cos(phase)` 模拟星臂压缩。`noise()` 从 texture 多层旋转采样，沿 `spires`/旋臂拉伸尘埃；`keyToggle()` 读取数字键切换不同中间层显示。
- 资源判断：外部 texture 是噪声/调色辅助，视觉主体是程序二维星系。keyboard 只影响调试/层显示，默认图仍可独立分析。
- 当前预览问题：静态截图只能显示默认合成层，不能展示数字键切换的密度、尘埃、旋臂分解视图；旋转效果是感知错觉，不是真实 3D 星系运动。
- 知识库用途：适合作为“2D logarithmic spiral galaxy”“density wave arms”“沿旋臂拉伸 dust noise”“keyboard debug layers”的星系构图案例。

## 质量审计记录

本条应明确归为“星空_星系”，不是星云。它模拟的是一张二维旋涡星系照片：星盘、bulge、五条密度波旋臂、沿旋臂拉伸的 dust noise 和星点纹理。文档中“不是 3D 星云飞行”这一类否定语容易被关键词系统误读，分类规则需要用 `galaxy3`、M51、density wave、logarithmic spiral 这类精确锚点压过泛化的 nebula 词。

最值得教学的是极坐标变换。`rho/ang` 建立星盘局部坐标，`shear = 2.*log(rho)` 形成对数螺旋，`phase = NB_ARMS*(ang-shear)` 生成旋臂密度波，`COMPR*cos(phase)` 再把星和尘埃压到旋臂附近。它比“画几条螺旋线”更像照片，因为气体、尘埃和星点都服从同一个密度结构。

数字键调试层是学习工具：可以单独关掉 gas、stars、bulb 或显示旋臂密度，帮助读者把最终照片拆成星盘、核心、尘埃、星点四层。前端如果支持键盘纹理，应把这条列为“可交互调试层”的样本。
