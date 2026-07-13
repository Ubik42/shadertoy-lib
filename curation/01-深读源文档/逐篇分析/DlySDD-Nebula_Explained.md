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

## 简介

一个极短的反馈式体积星云 shader。它把 volume 噪声与 `dot(sin(pos), cos(pos.yzx))` 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。

## 视觉理解

本地历史截图是黑屏，只剩预览浮层。旧渲染日志中出现 `texture` overload 编译错误，原因是 Buffer A 使用了 Shadertoy volume 输入 `iChannel1`，当时本地 renderer 还没有正确把它映射成可采样的 volume sampler。当前样张不能代表原作视觉，应把它作为 volume atlas / feedback 链路受限案例处理。

从源码和标题判断，它是 Xor 风格的 code-golf nebula 教学版：通过短小循环在 3D 噪声体和 gyroid 场中累积红色发光，再用反馈做颜色拖尾/色差。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Image 只显示 Buffer A，`color = texture(iChannel0, coord/res.xy)`。Buffer A 才是主体，它有三个输入：上帧 Buffer A、一个 volume 噪声、一个 2D 随机纹理。开头 `color = vec4(0, texture(iChannel0, coord/res.xy)/.7)` 把上帧内容衰减并错位到后续通道，用很少代码制造 chromatic feedback。

主循环固定 100 步。每步用随机纹理给起点加一点抖动，沿视线 `dir` 取样 `pos`，再用 `pos.xz *= mat2(cos(iTime*.1 + asin(vec4(0,1,-1,0))))` 做紧凑的 y 轴旋转。亮度累积到红通道：分母是 `abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))`，也就是 3D 噪声体加 gyroid-like 三角周期场，越接近零越亮。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 3，定位：案例样本。

学习说明：

一个极短的反馈式体积星云 shader。它把 volume 噪声与 `dot(sin(pos), cos(pos.yzx))` 组合成空间密度，用 100 步沿射线累积，再把上帧颜色错通道反馈形成色差拖尾。

学习要点：
- 这是 code-golf 体积星云：密度来自 volume 噪声与 gyroid-like 三角周期场的倒数式分母，越接近零越亮。
- Buffer A 开头用 `vec4(0, texture(iChannel0,...)/.7)` 把上一帧颜色错通道反馈，低成本制造色差拖尾。
- 100 步固定 raymarch 没有真实 SDF 命中，随机纹理抖动起点用于减轻固定步长条纹。
- volume BIN 输入和多帧 feedback 是视觉成立的运行条件；本地黑屏应优先视为 volume/feedback 链路问题。
- Image pass 只显示 Buffer A，学习重点应放在 Buffer A 的密度分母、反馈通道和资源绑定。

练习方向：
- 第一阶段把 `dot(sin(pos), cos(pos.yzx))` 单独作为三维密度场可视化。用 z 切片、沿 ray 的灰阶累积或固定点云方式观察 gyroid-like 周期结构，确认丝状空间结构不依赖颜色公式也能存在。
- 第二阶段加入 volume noise。比较纯周期场、纯 volume 噪声、噪声加周期场三种版本，记录丝状复杂度、空间破碎感和重复感的变化；同时记录 volume atlas 或 3D texture 缺失时会退化成什么样，方便排查本地预览。
- 第三阶段实现倒数式密度累积。用 `1/(abs(field)+eps)` 或类似形式沿 ray 固定步长累积 100 步，调节 epsilon、步数、曝光和步长，观察亮线稳定性、banding、过曝和黑底细节。这里要写清它不是 SDF 命中，而是体积密度积分近似。
- 第四阶段加入随机纹理抖动起点。对比完全固定步长和每像素随机偏移后的 banding，观察噪声如何把条带变成更细的颗粒。必要时比较低分辨率和高分辨率下的效果。
- 第五阶段做通道错位反馈实验。先让当前帧只写红通道，再把上一帧红色错位或衰减后输入到绿/蓝通道，观察色差拖尾如何从单帧星云变成动态电弧感。这个实验要独立于密度场，单独理解反馈。
- 第六阶段分别渲染第 1、30、120 帧，并保存 Buffer A 与 Image 对照。黑屏时优先检查 volume 绑定、反馈历史、随机纹理和 Buffer A 输出，而不是直接否定算法；学习重点是短代码密度分母、固定步长累积和通道反馈三件事。
- 增加 volume/feedback health panel。显示 iChannel1 volume 采样、iChannel2 随机纹理、上一帧 Buffer A、当前 Buffer A 输出和 Image pass 直通结果，服务黑屏排查。
- 做密度分母拆解。volume noise、`dot(sin(pos),cos(pos.yzx))`、二者相加、`abs(field)`、epsilon、倒数亮度和红通道累积逐层显示。
- 建固定步长 raymarch 调试。100 步采样点、随机起点 jitter、旋转后的 pos、banding、过曝和步数/步长参数同屏比较。
- 做 chromatic feedback viewer。上一帧 RGB、通道错位 `vec4(0, old/.7)`、当前红通道新增、30/120 帧拖尾和色差演化队列并排。
- 前端展示建议：提供 volume-atlas sampler check、gyroid-density denominator view、ray-step jitter toggle、feedback-channel timeline、frame-settle queue 和“当前黑屏为运行链路限制/非算法视觉”提示。

## 其他信息

### 可复用技巧

- code-golf 场景常把“噪声 + gyroid + 反比分母”压成一行来生成高亮丝状体积。
- 反馈 buffer 不只用于累积，也能通过通道错位产生低成本色差。
- 随机纹理抖动起点能减轻固定步长 raymarch 的条纹。
- 文档整理时要把本地 renderer 能力和原 Shadertoy 输入类型分开记录。

### 局限

- 历史预览图为黑屏；当前分析以源码和缩略图为准，补图时需要确认 volume atlas 与 feedback 历史都正常。
- 代码高尔夫写法可读性低，很多构造依赖 GLSL 构造器和隐式类型细节。
- 画面强依赖外部 3D volume 噪声，不能仅靠源码完整复现。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是“短代码体积星云 + 通道错位反馈”的案例，预览问题主要暴露本地 volume/feedback 运行链路，不影响源码层面的技术拆解。
- Pass / 状态结构：Buffer A 是主体，读取上一帧 Buffer A、volume 噪声和 2D 随机纹理；开头 `vec4(0, texture(iChannel0,coord/res.xy)/.7)` 把上一帧颜色错通道反馈，随后 100 步沿 `dir` 采样，`texture(iChannel1,pos*.1).r + dot(sin(pos),cos(pos.yzx))` 作为密度/gyroid-like 场，越接近零越向红通道累积。Image pass 只显示 Buffer A。
- 资源判断：没有模型资源；需要 Shadertoy BIN volume、随机纹理和多帧 feedback。当前能力报告显示 volume 可加载为 atlas texture，但旧样张仍是失败样张。
- 调试建议：补图时应导出 Buffer A 与 Image 对照，并采样第 1/30/120 帧反馈演化；单看旧黑屏不能评价作品。
- 教学拆分：可拆成“code-golf nebula density denominator”“volume atlas sampling requirement”“chromatic feedback via channel shift”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“code-golf 体积星云 / volume 噪声 + gyroid 密度 / 通道错位反馈 / 随机抖动 raymarch”。它不是普通 SDF 几何，也不是外部贴图展示；视觉主体来自沿射线累积的空间密度。
- 源码证据：Buffer A 先用 `vec4(0, texture(iChannel0, coord/res.xy)/.7)` 把上一帧颜色错位反馈到后续通道，再执行 100 步循环。每步根据随机纹理扰动起点，旋转 `pos.xz`，并用 `abs(texture(iChannel1,pos*.1).r + dot(sin(pos), cos(pos.yzx)))` 的倒数式分母累积高亮丝状结构。
- 资源证据：ch1 是 Shadertoy BIN volume，ch2 是随机纹理，Image pass 只是显示 Buffer A。没有模型资源；如果 volume 采样或反馈历史失败，画面会直接黑屏或缺少丝状星云。
- 预览状态：当前本地样张仍是黑屏，而缩略图显示蓝白电弧状体积星云；读者应把当前样张视为 volume atlas / 3D texture / feedback 历史链路的运行限制，不应据此否定体积星云算法本身。
- 教学拆法：把它当作“短代码体积密度公式”案例：先拆密度分母，再拆 100 步固定步长累积，最后解释通道错位反馈如何把单帧体积变成带色差拖尾的动态画面。
