# Texture Repetition V

```yaml
id: Xtl3zf
name: Texture Repetition V
author: iq
source_url: https://www.shadertoy.com/view/Xtl3zf
local_folder: assets/love-top-1000/000168-Xtl3zf-Texture_Repetition_V
render_sample: artifacts/render-samples/Xtl3zf-Texture_Repetition_V.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个密集铺满的小纹理图案，但重复边界不明显。它是纹理去平铺实验，不是场景渲染；视觉重点在“同一小纹理覆盖大面积时如何减弱重复感”。

## 代码理解

单 Image pass，`iChannel0` 是被重复的主纹理，`iChannel1` 是低频随机纹理。核心函数 `textureNoTile(x,v)` 先用 `texture(iChannel1,0.005*x).x` 得到低频随机值 `k`，把它映射到 8 个 offset 档位：`l=k*8`，`ia=floor(l)`，`ib=ia+1`，`f=fract(l)`。

两个 offset 由 `sin(vec2(3,7)*ia/ib)` 生成。函数用 `dFdx/dFdy` 保存原始纹理坐标梯度，然后对 `iChannel0` 做两次 `textureGrad(x+v*off, duvdx, duvdy)`，最后用 `smoothstep(0.2,0.8,f-0.1*sum(cola-colb))` 在两个 offset 采样之间混合。主函数随时间改变缩放 `(4+6*s)` 和 offset 强度 `f`，用于展示方法在不同重复尺度下的效果。

## 重写简介

一个 iq 的纹理去重复示例。它用低频随机纹理选择两个主纹理 offset，并在两者之间平滑混合，同时保留显式梯度以维持 mipmap。

## 可复用技巧

- 去平铺可以不切 tile，而是用低频噪声决定采样 offset，cache 友好。
- 两个 offset 之间插值比硬切换更不容易出现块状边界。
- `textureGrad` 保留原坐标导数，避免 offset 采样破坏 mipmap 选择。
- 混合权重略受颜色差影响，可以减少高反差纹理的明显 crossfade。

## 局限

- 仍会有轻微 ghost/crossfade，作者也说明 mipmap 结果只是折中。
- 需要额外低频随机纹理通道。
- 对带方向性或结构语义强的贴图，offset 混合可能产生不合理局部结构。
