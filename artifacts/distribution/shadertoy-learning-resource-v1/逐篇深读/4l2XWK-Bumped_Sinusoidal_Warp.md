# Bumped Sinusoidal Warp

```yaml
id: 4l2XWK
name: Bumped Sinusoidal Warp
author: Shane
source_url: https://www.shadertoy.com/view/4l2XWK
local_folder: assets/love-top-1000/000261-4l2XWK-Bumped_Sinusoidal_Warp
render_sample: artifacts/render-samples/4l2XWK-Bumped_Sinusoidal_Warp.png
deep_status: reviewed_visual_and_code
```

## 简介

一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。

## 视觉理解

截图是一张金属/岩石般的浮雕表面，灰银色基底上有金色和蓝色高光，表面被正弦流形挤压成凹槽、褶皱和圆滑凸起。它看起来像实际三维凹凸，但本质是平面 bump mapping。

## 代码理解与教学拆解

### 当前代码阅读

`W(vec2 p)` 是核心 warp：坐标先放大，然后三轮叠加 `cos(p.yx*3...)` 和 `sin(p.yx...)` 的反馈扰动，每轮再乘以 1.3，最后加一点 jitter 并映射到 `[-1,1]`。`bumpFunc` 直接返回 `length(W(p))*.7071`，把二维 warp 的长度当作高度场。

主渲染不是 raymarch 复杂几何，而是对一个平面求交后，根据 `bumpFunc` 的局部差分生成法线，做点光源、specular、Fresnel、反射色和纹理调制。画面中真实的凹凸感主要来自法线扰动和高光，而不是改变几何轮廓。

### 教学拆解建议

- 教学书中和普通 normal map、parallax mapping、SDF displacement 分开讲，避免把视觉凹凸误归为真实几何。
- 可补一张“高度函数采样 -> 梯度 -> 法线 -> 高光”的小示意。
- 前端标签建议补 procedural-bump、sinusoidal-warp、finite-difference-normal。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：核心样本。

学习说明：

一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。

学习要点：
- 这篇是程序高度场 bump mapping，不是真实位移；轮廓仍是平面，凹凸来自差分法线和高光。
- `W(vec2 p)` 用多轮 sin/cos 坐标反馈生成连续 warp，`length(W(p))*.7071` 再把二维 warp 转成高度。
- 法线通过当前点、x 偏移点、y 偏移点的高度差计算梯度，再扰动平面法线。
- diffuse、specular、attenuation、伪环境反射都在放大这条法线扰动，因此高光是读出浮雕感的关键。
- 它适合和 normal map、parallax mapping、heightfield raymarch 分档对比：成本最低，视差和遮挡也最弱。

练习方向：
- 第一阶段写最小高度到法线。用 `h=sin(x)*sin(y)` 作为高度函数，有限差分生成平面 bump 法线，只显示法线颜色。先理解高度、梯度、法线三者关系。
- 第二阶段替换成 sinusoidal feedback warp。实现三轮 sin/cos 坐标反馈，逐轮输出 warp 后坐标、高度和局部频率，观察褶皱密度如何从简单波纹增长为浮雕纹理。
- 第三阶段拆渲染贡献。分别只显示高度、只显示法线、只显示 diffuse、只显示 specular 和最终材质，明确观众读出凹凸主要靠法线扰动和高光，而不是几何轮廓。
- 第四阶段扫描 `bumpFactor` 与 eps。把 `bumpFactor` 从 0 调到高值，并改变有限差分步长，记录何时可信浮雕变成法线过强、阴影方向混乱、高光碎裂或采样不稳定。
- 第五阶段处理高频采样问题。加入 jitter、AA 或降低高频强度，对比褶皱区域锯齿变化。说明这些处理解决的是采样 aliasing，不会提供真实位移遮挡。
- 第六阶段和更高阶方法对照。与 normal map、parallax occlusion、heightfield raymarch 做小对照，标明 bump mapping 成本最低，但缺少真实轮廓、遮挡和大视差位移。
- 第七阶段做材质迁移。把同一高度场调成金属、湿塑料、石材和皮革四版，观察材质读感主要由法线、高光和粗糙度决定，而不是高度函数名字。
- 第八阶段输出资产通道。导出或显示 height、normal、roughness mask、final 四格，形成从程序函数到材质贴图思维的桥梁。
- 第九阶段做轮廓反例。把相机角度压低到掠射视角，记录 bump mapping 没有真实轮廓位移的问题，为后续 parallax/raymarch 章节埋下对照。
- 增加 height-to-normal inspector。显示 `W(p)` warp 后坐标、`bumpFunc` 高度、x/y 偏移采样、有限差分梯度、扰动法线和最终高光。
- 做 sinusoidal feedback 分层。逐轮展示 sin/cos 坐标反馈、尺度放大、jitter、`mod` 折回和 height map，解释褶皱纹理从哪里增长。
- 建 bump factor / epsilon 扫描。比较不同差分步长、法线强度、采样频率和 jitter 对浮雕可信度、闪烁、锯齿和高光破碎的影响。
- 做几何真实性对照。并排显示 bump mapping、normal map、parallax occlusion、heightfield raymarch 和真实位移的轮廓、遮挡、性能与适用场景。
- 前端展示建议：提供 height/normal/final split、sinusoidal-warp layer viewer、finite-difference normal debugger、bumpFactor-epsilon sweep、parallax/raymarch compare 和“程序 bump 平面非真实几何位移”提示。

## 其他信息

### 可复用技巧

- 多轮 `p += sin/cos(p.yx)` 能快速生成流动褶皱。
- 高度场不一定要存纹理，可以从 warp 函数实时计算。
- bump mapping 加强高光后，可以让平面看起来像真实雕刻表面。
- 少量 jitter 可减轻高频区域的规则锯齿。

### 局限

- 轮廓仍是平面，近边缘或大视差下不会有真实几何遮挡。
- 材质观感高度依赖光照方向和高光参数。
- 结构是抽象 warp，不对应可控物体形状。

### 二次复查记录

Bumped Sinusoidal Warp 是“程序高度场 + 差分法线”的清晰样本。截图有金属浮雕和湿润凹槽感，但源码没有真正移动几何，也没有 raymarch 体积；所有深度错觉都来自 `bumpFunc` 的高度差、法线扰动、点光源和高光。这一点适合放在 bump mapping 入门之后，用来说明“平面如何靠法线变成可感知的表面”。

`W(vec2 p)` 是视觉纹理的根。它先把坐标放大，再用三轮 `cos(p.yx*3.0...)` 与 `sin(p.yx...)` 做反馈式坐标扰动，每轮乘以 1.3，最后用 `mod(p, 2.0)-1.0` 折回局部单元。`bumpFunc` 只取 `length(W(p))*.7071`，这会把二维 warp 的距离场变成 0 到 1 的高度场，因此沟槽并不是建模出来的，而是函数值的梯度被解释成表面坡度。

法线构造是教学重点：主程序对当前点、x 偏移点、y 偏移点各采样一次高度，然后用 `(fx-f)/eps.x` 和 `(fy-f)/eps.x` 得到局部梯度，再把 `vec3(fx, fy, 0)*bumpFactor` 加到平面法线 `vec3(0,0,-1)` 上。后面的 diffuse、specular、attenuation、伪环境反射都在强化这个扰动法线。它展示了一个很实用的结论：如果高度函数连续且高光够明确，即使没有真实位移，观众也会读出凹凸、湿润和金属感。

复用时应把它看成“程序纹理 bump 材质模板”，而不是空间变形模板。能复用的是 warp 函数、差分法线、纹理坐标轻微偏移和 crevice darkening；不能直接提供物体轮廓、遮挡、投影或大视角下的视差。若要升级成真实表面，需要结合 parallax occlusion mapping、heightfield raymarch 或实际网格位移。

### 质量审计记录

审计结论：这篇应归入程序高度场 bump mapping，而不是几何变形或真实位移。截图的金属褶皱、凹槽和湿润高光来自二维高度函数的差分法线，画面轮廓仍是一个平面。

教学重点应落在 `W(vec2 p)` 和 `bumpFunc` 的关系上：三轮 sin/cos 坐标反馈产生连续 warp，`length(W(p))*.7071` 把它转成高度；随后用当前点、x 偏移点、y 偏移点做有限差分，得到局部梯度并扰动 `vec3(0,0,-1)` 平面法线。这个样本特别适合解释“法线、高光、环境反射如何让没有位移的平面读起来像浮雕”。

质量边界：输入 texture 只提供颜色/细节，核心凹凸由程序函数给出。教学书中要把它和 normal map、parallax mapping、heightfield raymarch 分开排布：它是成本最低、视差最弱的一档，但对于材质表面学习非常清晰。
