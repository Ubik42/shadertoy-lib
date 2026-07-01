# Playing Marble

```yaml
id: MtX3Ws
name: Playing marble
author: guil
source_url: https://www.shadertoy.com/view/MtX3Ws
local_folder: assets/love-top-1000/000794-MtX3Ws-Playing_marble
render_sample: artifacts/render-samples/MtX3Ws-Playing_marble.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个占满画面的透明绿色玻璃弹珠，内部有白绿云状/纤维状大理石纹理，外层有 Fresnel 边缘和环境反射，背景像木质桌面。整体是“折射球体中的三维纹理”。

## 代码理解

单 Image pass，输入是 cubemap。`iSphere` 做球体求交，`map` 生成球体内部的三维 marble/fractal 纹理，`raymarch` 在球体内部前进采样。未命中球体时采样 cubemap 做背景；命中时用法线/反射方向采样 cubemap，并叠加 Fresnel 反射。

## 重写简介

一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。

## 可复用技巧

- 把“几何外壳”和“内部体积纹理”分开处理，能做出玻璃/宝石/弹珠。
- cubemap 对透明球体很重要，能快速提供环境反射可信度。
- 体内 march 不需要完整场景，只要纹理层次足够丰富。

## 局限

- 依赖 cubemap 环境，换环境后观感会大变。
- 只适用于球体，复杂透明形体需要更完整折射路径。

