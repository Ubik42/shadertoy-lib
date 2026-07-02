# marble

```yaml
id: XsSGDh
name: marble
author: mmalex
source_url: https://www.shadertoy.com/view/XsSGDh
local_folder: assets/love-top-1000/000188-XsSGDh-marble
render_sample: artifacts/render-samples/XsSGDh-marble.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅色背景中的半透明玻璃弹珠，球体内部有棕橙色羽毛状/螺旋状纹理，外壳有柔和折射、阴影和环境反射。背景墙上还有淡灰色的波纹纹理，强化了透镜折射感。

这是一个 improvised glass marble：重点是透明球体内部 warp 纹理，而不是石材 marble 材质。

## 代码理解

单 Image pass，输入一张纹理和两个 cubemap。`map` 给出球体/边界距离，`trace` 处理进入/离开玻璃、反射折射和内部采样，`warp` 生成球内的扭曲花纹。`nor` 用差分估计法线，`noise` 与纹理采样给内部纹路增加细节。

代码在玻璃内部按步进采样纹理和 warp 坐标，同时用 cubemap 给反射/折射提供环境色。最后加入少量 hash 噪声，模拟采样颗粒。

## 重写简介

一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。

## 可复用技巧

- 透明材质要同时处理外壳命中、内部步进、反射和折射。
- 内部程序纹理可以用 warp 坐标控制，避免只贴在表面。
- 背景图案越明确，玻璃折射效果越容易被看出来。
- cubemap 环境能以较低成本提升透明物体可信度。

## 局限

- 依赖外部纹理/cubemap，换资源会显著改变视觉。
- 折射和内部散射是近似实现，不是物理准确 glass renderer。
- 本地截图已经可用，但单帧难以判断动态旋转时的内部结构连续性。
