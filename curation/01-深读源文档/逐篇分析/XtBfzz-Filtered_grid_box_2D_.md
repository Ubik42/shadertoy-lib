# Filtered grid (box, 2D)

```yaml
id: XtBfzz
name: "Filtered grid (box, 2D)"
author: iq
source_url: https://www.shadertoy.com/view/XtBfzz
local_folder: assets/love-top-1000/000159-XtBfzz-Filtered_grid_box_2D_
render_sample: artifacts/render-samples/XtBfzz-Filtered_grid_box_2D_.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 `fract + step` 网格进行左右对比。

## 视觉理解

截图是一个左右对比画面：同样的网格贴在球体和地面上，一侧有明显锯齿/闪烁倾向，另一侧网格线被平滑过滤。它是程序化网格抗锯齿的教学 shader。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，主题是不用 supersampling 或 mipmap，直接解析过滤程序化 2D grid。`gridTexture(p)` 是朴素版，用 `fract(p)` 和 `step` 判断格线，远处或斜视角下会 alias。`gridTextureGradBox(p, ddx, ddy)` 是过滤版，先估计一个像素在纹理空间里的覆盖宽度 `w=max(abs(ddx),abs(ddy))+0.01`，再解析积分格线在 `[p-w/2, p+w/2]` 内覆盖了多少比例。

过滤函数的关键式是把坐标端点 `a`、`b` 拆成 `floor` 与 `fract`，并用 `min(fract(x)*N,1)` 计算每个周期内格线占比。最终返回 `(1-i.x)*(1-i.y)`，相当于 box filter 下的格子填充率。

场景部分是常规解析 raytrace：一个平面和四个球，配软阴影、AO 和简单光照。更重要的是它手动计算 ray differentials：对邻近像素的相机射线求交，再转成当前命中面的纹理坐标差分 `ddx_uv/ddy_uv`。这样即使不是 rasterizer pipeline，也能给程序化纹理提供过滤 footprint。

屏幕分割由 `iMouse.x` 或默认阈值控制，左/右分别显示 naive 与 filtered 结果，方便直接比较。

### 教学拆解建议

- 标签建议：procedural AA、ray differentials、box filter、grid texture、MIT、sampling theory。
- 手册中建议配公式说明 `p +- w/2` 的 box 覆盖率如何替代 `step(fract(p))`。
- 可和 Sphere antialias 对比：一个过滤纹理，一个估计几何轮廓覆盖率。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 `fract + step` 网格进行左右对比。

学习要点：
- 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。
- 对周期性线条，解析积分通常比简单 smoothstep 更稳定。
- 教学型 shader 可用屏幕分割同时显示错误版和修正版。
- 平面和球体都能统一到 texCoords + differentials 接口。

练习方向：
- 第一阶段实现朴素 `fract+step` 网格。把远处地面、斜视角平面和球面上的 alias 作为对照基线，保存静帧和相机移动录屏。
- 第二阶段手动求 ray differentials。计算当前像素、右邻像素、上邻像素的 ray，并投到当前命中表面的切平面，得到世界空间位置差分。
- 第三阶段可视化 footprint。用颜色显示 footprint 大小、方向、主轴长度和命中表面类型，让远处和斜视角的覆盖范围变大这一点可见。
- 第四阶段统一纹理接口。把位置差分通过 `texCoords` 转成 `ddx_uv/ddy_uv`，让平面和球面都走同一套 footprint 接口。
- 第五阶段实现 box 覆盖率积分。写 `gridTextureGradBox`，调大/调小 footprint 观察过糊、过锐和线宽丢失，并把 `p +- w/2` 覆盖公式写成旁注。
- 第六阶段做策略对比。用 `iMouse.x` 或固定分屏对比 naive、解析 box filter、简单 `smoothstep` 线宽和 supersampling 四种网格过滤策略。
- 第七阶段测不同表面。把同一网格投到平面、球体和倾斜墙面，验证不同表面不需要各写一套过滤逻辑。
- 第八阶段写边界说明。它属于程序纹理抗锯齿章节；box filter 稳定但不一定最锐，复杂程序图案需要重新推导积分。
- 增加 `p +- w/2` 覆盖可视化。对一个像素画出它在纹理空间中的 box footprint、跨越的 grid 周期和被格线覆盖的比例，让解析积分不只是公式。
- 做 ray differential 误差测试。比较邻近像素 ray 投到切平面、直接用屏幕导数估计、固定 footprint 三种方法，记录斜视角和球面边缘的误差。
- 做线宽与频率矩阵。横轴为 grid 频率，纵轴为 footprint 尺寸，显示 alias、过糊、正确过滤和线条消失四类区域。
- 做 MIT 工具卡。把 `gridTexture`、`gridTextureGradBox`、ray differential 生成函数和适用边界整理成可复用公式页。
- 前端学习页建议提供 naive/filtered 分屏、footprint overlay、surface selector 和 filter strategy selector，作为程序纹理 AA 核心教材。

## 其他信息

### 可复用技巧

- 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。
- 对周期性线条，解析积分通常比简单 smoothstep 更稳定。
- 教学型 shader 可用屏幕分割同时显示错误版和修正版。
- 平面和球体都能统一到 texCoords + differentials 接口。

### 局限

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。

### 二次复查记录

这条应放进“程序化纹理抗锯齿：footprint、box filter 与 ray differential”章节。它的重点不是球和平面场景，而是对比 `gridTexture` 的朴素 `fract+step` 与 `gridTextureGradBox` 的解析过滤。后者先用 `ddx/ddy` 估计像素在网格纹理空间里的覆盖宽度，再直接积分格线覆盖率。

源码里最值得学习的是 ray differential 的来源。因为这是解析 raytrace 而不是传统 rasterizer，主函数对当前像素、右邻像素、上邻像素分别调用 `calcRayForPixel`，再把邻近射线与当前命中点切平面求交，得到 `ddx_pos/ddy_pos`，最后转成 `ddx_uv/ddy_uv` 提供给 grid filter。

教学上它应作为“程序图案也要采样理论”的核心案例。屏幕分割 `iMouse.x` 让 naive 和 filtered 结果同屏对比，能直接说明远处格线 alias 的原因。局限是 box filter 只适用于这类周期网格，复杂图案需要重新推导 footprint 积分。

### 质量审计记录

审计结论：这是 IQ 的 MIT 授权程序化网格过滤教材，核心是对周期 grid 做解析 box filter，并手动构造 ray differentials。它应放在 sampling theory/程序纹理 AA 章节。

教学拆解应分两步：先对比 `gridTexture` 的 `fract+step` alias 与 `gridTextureGradBox` 的 footprint 积分；再讲 differential 的来源，因为 raytrace 场景没有自动 rasterizer 导数，源码通过当前像素、右邻像素和上邻像素的相机 ray 求交，把相邻 hit point 差转成 `ddx_uv/ddy_uv`。

质量边界：box filter 稳定但不一定最锐利，只覆盖 2D 周期网格这一类图案；复杂程序纹理需要重新推导积分。手册中可与 Sphere antialias 并列：一个处理纹理 footprint，一个处理几何 silhouette coverage。
