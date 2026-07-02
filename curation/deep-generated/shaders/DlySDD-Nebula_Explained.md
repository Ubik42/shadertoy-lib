# Nebula Explained

```yaml
id: DlySDD
name: Nebula Explained
author: Xor
source_url: https://www.shadertoy.com/view/DlySDD
local_folder: assets/love-top-1000/000175-DlySDD-Nebula_Explained
render_sample: artifacts/render-samples/DlySDD-Nebula_Explained.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图是黑屏，只剩 preview overlay。渲染日志中出现 `texture` overload 编译错误，原因是 Buffer A 使用了 Shadertoy volume 输入 `iChannel1`，当前本地 renderer 没有正确把它映射成可采样的 volume sampler。因此这张预览不能代表原作画面。

从源码和标题判断，它是 Xor 风格的 code-golf nebula 教学版：通过短小循环在 3D 噪声体和 gyroid 场中累积红色发光，再用反馈做颜色拖尾/色差。

## 代码理解

两 pass：Image 只显示 Buffer A，`color = texture(iChannel0, coord/res.xy)`。Buffer A 才是主体，它有三个输入：上帧 Buffer A、一个 volume 噪声、一个 2D 随机纹理。开头 `color = vec4(0, texture(iChannel0, coord/res.xy)/.7)` 把上帧内容衰减并错位到后续通道，用很少代码制造 chromatic feedback。

主循环固定 100 步。每步用随机纹理给起点加一点抖动，沿视线 `dir` 取样 `pos`，再用 `pos.xz *= mat2(cos(iTime*.1 + asin(vec4(0,1,-1,0))))` 做紧凑的 y 轴旋转。亮度累积到红通道：分母是 `abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))`，也就是 3D 噪声体加 gyroid-like 三角周期场，越接近零越亮。

## 重写简介

一个极短的反馈式体积星云 shader。它把 volume 噪声与 `dot(sin(pos), cos(pos.yzx))` 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。

## 可复用技巧

- code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。
- 反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。
- 随机纹理抖动起点能减轻固定步长 raymarch 的条纹。
- 文档整理时要把本地 renderer 能力和原 Shadertoy 输入类型分开记录。

## 局限

- 当前本地 renderer 对 volume 输入不兼容，预览图为黑屏。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。
