# Nebula Explained

```yaml
id: DlySDD
name: Nebula Explained
author: Xor
source_url: https://www.shadertoy.com/view/DlySDD
local_folder: assets/love-top-1000/000175-DlySDD-Nebula_Explained
render_sample: artifacts/render-samples/DlySDD-Nebula_Explained.png
deep_status: reviewed_code_local_preview_issue_volume_feedback_nebula
```

## 视觉判断

本地历史截图是黑屏，只剩 preview overlay。旧渲染日志中出现 `texture` overload 编译错误，原因是 Buffer A 使用了 Shadertoy volume 输入 `iChannel1`，当时本地 renderer 还没有正确把它映射成可采样的 volume sampler。当前 capability 报告已把 volume 标为可支持，但这个条目仍需要重新渲染有效样张。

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

- 历史预览图为黑屏；当前本地 renderer 已有 volume atlas 支持，但本条还需要重新渲染确认。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 preview issue、volume input、multi-pass feedback、体积星云主题和 code-golf 结构；需要区分旧渲染失败与当前 capability 状态。
- Pass / 状态结构：Buffer A 是主体，读取上一帧 Buffer A、volume 噪声和 2D 随机纹理；开头 `vec4(0, texture(iChannel0,coord/res.xy)/.7)` 把上一帧颜色错通道反馈，随后 100 步沿 `dir` 采样，`texture(iChannel1,pos*.1).r + dot(sin(pos),cos(pos.yzx))` 作为密度/gyroid-like 场，越接近零越向红通道累积。Image pass 只显示 Buffer A。
- 资源判断：没有模型资源；需要 Shadertoy BIN volume、随机纹理和多帧 feedback。当前 capability 报告显示 volume 可加载为 atlas texture，但旧样张仍是失败样张。
- 当前预览问题：需要在新 viewer 能力下重新导出有效截图，并保留 Buffer A 与 Image 的对照；单看旧黑屏不能评价作品。
- 后续排查动作：重跑 volume 样张、导出第 1/30/120 帧反馈演化；知识库拆“code-golf nebula density denominator”“volume atlas sampling requirement”“chromatic feedback via channel shift”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“code-golf 体积星云 / volume 噪声 + gyroid 密度 / 通道错位反馈 / 随机抖动 raymarch”。它不是普通 SDF 几何，也不是外部贴图展示；视觉主体来自沿射线累积的空间密度。
- 源码证据：Buffer A 先用 `vec4(0, texture(iChannel0, coord/res.xy)/.7)` 把上一帧颜色错位反馈到后续通道，再执行 100 步循环。每步根据随机纹理扰动起点，旋转 `pos.xz`，并用 `abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))` 的倒数式分母累积高亮丝状结构。
- 资源证据：ch1 是 Shadertoy BIN volume，ch2 是随机纹理，Image pass 只是显示 Buffer A。没有模型资源；如果 volume 采样或反馈历史失败，画面会直接黑屏或缺少丝状星云。
- 预览状态：当前本地 render sample 仍是黑屏，而缩略图显示蓝白电弧状体积星云；保留 `local_preview_issue_volume_feedback_nebula`，后续需要在 volume atlas/3D texture 路径稳定后重新导出样张。
- 教学拆法：把它当作“短代码体积密度公式”案例：先拆密度分母，再拆 100 步固定步长累积，最后解释通道错位反馈如何把单帧体积变成带色差拖尾的动态画面。
