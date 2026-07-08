# molten bismuth

```yaml
id: WdVXWy
name: molten bismuth
author: flockaroo
source_url: https://www.shadertoy.com/view/WdVXWy
local_folder: assets/love-top-1000/000469-WdVXWy-molten_bismuth
render_sample: artifacts/render-samples/WdVXWy-molten_bismuth.png
deep_status: reviewed_visual_and_code_metallic_feedback_fluid_material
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、simulation/fluid、keyboard interaction、多 buffer feedback 和 preview visual-only；需要说明反馈状态、初始化键和金属材质链路。
- Pass / 状态结构：Common 提供缩放/平滑采样和鼠标 zoom；Buffer B 记录鼠标位置与运动差。Buffer A 通过多尺度 `getRot` 从上一帧场中估计旋转，累积速度 `v` 后做反向 advection，并把速度少量写回颜色场；未移动鼠标时中心有慢速旋转流，鼠标运动注入局部流，按 `I` 可用随机纹理初始化。Image pass 把 Buffer A 的颜色长度当高度，`getGrad` 转法线，用 cubemap `myenv` 做环境反射。
- 资源判断：没有模型资源；依赖 feedback buffer、keyboard、随机纹理和 cubemap。默认截图可看视觉，但无法覆盖按键初始化、鼠标扰动和长时间演化。
- 当前预览问题：需要记录 settle 帧数和是否按 `I` 初始化；否则同一 shader 在不同运行时段会呈现不同流纹。
- 后续排查动作：导出初始、按键初始化后、鼠标扰动后三组序列；知识库拆“rotational self-advection without pressure solve”“screen-field gradient to metallic normal”“keyboard initialized feedback fluid”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“旋度反馈流体 / 金属材质表面 / 屏幕场梯度法线 / cubemap 环境反射”。它不是体积液体，也不是真实 3D 液面；核心是 2D feedback 场被解释成带金属反射的表面。
- 源码证据：Buffer A 注释明确说 self-advection 通过多尺度 rotational sampling 完成；`getRot` 在多个尺度估算局部旋转，累积速度 `v` 后对上一帧做反向 advection，并把少量速度写回状态。`KEY_I` 和鼠标运动提供初始化与扰动入口。
- 材质证据：Image pass 的 `getVal/getGrad` 从 Buffer A 估计高度梯度，构造法线后用 `reflect` 和 `myenv` 采样 cubemap；银绿熔融铋质感主要来自“卷曲反馈纹理 + 梯度法线 + 环境反射”三者叠加。
- 预览状态：本地 render sample 可用，已经能显示银绿金属旋涡；后续若做教学动图，应补初始帧、按 `I` 后帧和鼠标扰动帧，说明反馈场如何积累出材质纹理。
- 教学拆法：先关掉环境反射只看 Buffer A 流纹，再打开梯度法线，最后叠加 cubemap。这样能看清“模拟层”和“材质层”的职责分界。
