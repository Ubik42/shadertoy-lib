# molten bismuth

```yaml
id: WdVXWy
name: molten bismuth
author: flockaroo
source_url: https://www.shadertoy.com/view/WdVXWy
local_folder: assets/love-top-1000/000469-WdVXWy-molten_bismuth
render_sample: artifacts/render-samples/WdVXWy-molten_bismuth.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一层银绿、灰白和深色交织的熔融金属表面，纹理呈旋涡状卷曲，有明显高光和环境反射。它读起来不是普通流体墨水，而是有厚度、有金属反射的黏稠液态材质。

局部重复边界能看到一点平铺感，但整体效果已经很接近“流动的铋/金属薄膜”。

## 代码理解

这是多 pass 反馈流体。Buffer A 是核心：它从上一帧颜色/速度场中多尺度采样旋转量 `getRot`，累积成速度 `v`，然后用这个速度反向 advect 当前场，并把计算出的速度少量写回颜色场，形成“self-consistent-ish velocity field”。Buffer B 只记录鼠标运动，Common 提供缩放 UV 和平滑采样。

Image pass 把 Buffer A 当作高度/颜色场。`getVal` 取颜色长度，`getGrad` 做屏幕梯度，把梯度转成法线 `n`；再用 cubemap 环境反射 `myenv` 乘上颜色。材质感主要来自“流体纹理的高度梯度 + 环境反射”，而不是真正 3D 几何。

## 重写简介

一个自反馈的金属流体表面 shader。它用多尺度旋转采样形成近似流速，反向平流上一帧纹理，并把速度场反馈回状态；最终把颜色场梯度解释成法线，叠加环境反射，做出熔融铋一样的金属旋涡表面。

## 可复用技巧

- 2D 反馈场也能通过梯度法线和 cubemap 反射变成“材质表面”。
- 多尺度旋转采样可以生成稳定的卷曲流动，不一定要完整 Navier-Stokes。
- 鼠标扰动和初始化键适合做可交互流体画布。

## 局限

- 依赖反馈累积；刚启动时和长时间运行后的视觉差异很大。
- 本质是屏幕空间高度/颜色场，不是可从侧面观察的液体。
- 后续如果用于知识库，应归到“反馈流体材质/金属反射”，不要只按 `fluid` 标签归类。

