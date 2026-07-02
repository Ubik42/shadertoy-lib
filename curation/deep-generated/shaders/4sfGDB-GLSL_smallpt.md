# GLSL smallpt

```yaml
id: 4sfGDB
name: GLSL smallpt
author: Zavie
source_url: https://www.shadertoy.com/view/4sfGDB
local_folder: assets/love-top-1000/000184-4sfGDB-GLSL_smallpt
render_sample: artifacts/render-samples/4sfGDB-GLSL_smallpt.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 Cornell box path tracing 场景：红色左墙、蓝色右墙、白色顶灯，地面上有一个镜面/玻璃小球和一个较大的半透明球。画面有明显 Monte Carlo 噪声，但全局光、彩色墙面反弹和焦散/反射已经可见。

左下角显示 `image:buffer, buffer:buffer`，说明它用自反馈 buffer 做跨帧累积。

## 代码理解

两 pass：Buffer A 负责路径追踪和累积，Image pass 只做 gamma 输出。`initSpheres` 用 9 个大/小 sphere 构造 smallpt 经典 Cornell box：超大球模拟墙面、两个物体球和顶光。`intersect` 做解析球求交。

`radiance` 是核心路径追踪循环，支持 `DIFF`、`SPEC`、`REFR` 三种材质：漫反射用随机半球 `jitter`，镜面用 reflect，折射用 Fresnel/Russian roulette 分支。Buffer A 每帧读取上一帧颜色和样本数 `accum.a`，把新样本平均进去。Image pass 对 buffer 结果做 clamp 和 `pow(1/2.2)`。

## 重写简介

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

## 可复用技巧

- 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。
- 自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。
- path tracer 文档要明确材质分支：diffuse、specular、refractive。
- 解析求交场景适合教学全局光，比 SDF raymarch 更直观。

## 局限

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。
