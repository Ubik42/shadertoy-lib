# Sculpture III

```yaml
id: XtjSDK
name: Sculpture III
author: iq
source_url: https://www.shadertoy.com/view/XtjSDK
local_folder: assets/love-top-1000/000195-XtjSDK-Sculpture_III
render_sample: artifacts/render-samples/XtjSDK-Sculpture_III.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一团银白、黑红相间的光滑抽象雕塑，像被拉伸扭曲的陶瓷/金属片互相卷曲。材质有强反射和柔和阴影，背景是简洁灰色，重点集中在形体轮廓、凹陷和高光。

## 代码理解

这是 iq 的单 pass 程序雕塑。`map`/`mapP` 定义变形后的几何距离场，`intersect` 做 raymarch，`calcNormal`、`calcAO`、`calcAO2` 估算法线和环境遮蔽。原始描述说是对球体做 sine/cosine deformation，截图中的薄片和卷曲结构就是球面被三角函数场反复扰动后的结果。

纹理输入通过 `texCube` 参与环境或材质采样，不是主体形体来源。复用价值在于：一个简单基元加周期形变、AO、反射就能变成有雕塑感的复杂体块。

## 重写简介

一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。

## 可复用技巧

- 简单 SDF 基元加周期形变可以快速产生有机雕塑。
- AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。
- 中性背景能突出高光轮廓，适合展示几何本身。
- 环境采样可作为材质层，而不是形体建模层。

## 局限

- 形体高度抽象，可控语义不强。
- 依赖硬编码三角形变参数，局部编辑比较困难。
- 权利标记包含再分发/商业限制，后续公开数据集或训练用途需要过滤。
