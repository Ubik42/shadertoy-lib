# Ring Twister

```yaml
id: Xt23z3
name: Ring Twister
author: Flyguy
source_url: https://www.shadertoy.com/view/Xt23z3
local_folder: assets/love-top-1000/000181-Xt23z3-Ring_Twister
render_sample: artifacts/render-samples/Xt23z3-Ring_Twister.png
deep_status: reviewed_visual_and_code
```

## 简介

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

## 视觉理解

截图是黑底上的扭转环带，形体像一个四面分段的 torus/twister。环面上有青色到橙色的渐变、棋盘状明暗变化和较干净的抗锯齿边缘，视觉上是经典 2D polar trick 做出的伪 3D 几何。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`mainImage` 把像素转为以屏幕中心为原点的坐标，再用 `vec2(length(uv), atan(...))` 得到极坐标。半径方向减去 `OUT_RADIUS` 后，环带被当成沿角度展开的一条窄 strip。

`NUM_FACES = 4` 决定四个面。每个面用当前角度 `angle = uvr.y + 2.0*iTime + sin(uvr.y)*sin(iTime)*pi` 计算两个边界 `x0/x1`，再交给 `slice`。`slice` 根据局部参数 `u` 做青橙渐变、近似 lighting、边缘 smoothstep 和滚动 checker。alpha/clip 用平滑窗口裁掉区间外区域，主循环按 face alpha 混合到背景，从而获得“前后面覆盖”的错觉。

### 教学拆解建议

- 标签建议：极坐标、伪 3D、twisted ring、slice alpha、checker、resolution-aware AA。
- 可与 torus SDF 对比，说明本条没有真实体积、法线和遮挡。
- 手册中应把“圆环展开成 strip”作为主要图解。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：核心样本。

学习说明：

一个完全 2D 的扭转环带 shader。它把屏幕坐标转成极坐标，在半径轴上画多个随角度正弦摆动的 slice，通过渐变、条纹和按序混合制造出类似扭转四棱环的空间感。

学习要点：
- 极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。
- 伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。
- aaSize = 2.0 / iResolution.y 让 smoothstep 抗锯齿随分辨率稳定。
- 棋盘纹理可直接基于局部 u 和滚动的 uv.y，不用额外纹理。

练习方向：
- 第一阶段转极坐标。把屏幕坐标转成 `vec2(length(uv), atan(...))`，单独显示半径、角度、环内局部坐标和中心裁切四张 debug 图。
- 第二阶段展开圆环。将半径减去 `OUT_RADIUS`，把圆环看成沿角度展开的一条 strip，先画静态环带和 strip 坐标网格，理解“圆环展开成条带”的主思路。
- 第三阶段切 slice。设置 `NUM_FACES=4`，按角度和时间生成多个 slice 边界，用 alpha 覆盖制造面片前后关系；输出 slice id 和覆盖顺序。
- 第四阶段做伪材质。给 `slice` 加局部渐变、滚动 checker、边缘暗化和速度相位，观察这些 2D 材质如何制造伪 lighting 与扭转感。
- 第五阶段做分辨率稳定 AA。用 `aaSize=2/iResolution.y` 控制边缘 smoothstep，再与固定线宽版本对比不同分辨率下的稳定性和边缘闪烁。
- 第六阶段参数化动效。改变 `NUM_FACES`、环宽、扭转速度、checker 频率和颜色，记录哪些参数影响“环体感”，哪些只改变图案装饰。
- 第七阶段和真实 torus 对照。说明本例没有真实体积、法线或遮挡，深度关系来自 slice 顺序和 alpha 覆盖；需要相机穿越或物体交互时应转 SDF/mesh。
- 做极坐标展开示意：左边显示屏幕圆环，右边显示展开后的 strip，实时标出当前像素对应的半径和角度。这个图能直接解释为什么 2D 也能制造扭转体错觉。
- 建立 slice 排序实验：改变绘制顺序、alpha 混合方式和面片数量，观察前后覆盖感如何变化。伪 3D 的“深度”来自合成顺序，必须让学习者看见。
- 输出局部材质坐标：显示 `u`、checker 坐标、边缘 mask、渐变色和最终 alpha。扭转感一半来自几何切片，一半来自局部纹理随 slice 滚动。
- 做移动端尺寸测试：窄屏、小画布和高 DPI 下检查 ring width、AA、中心空洞和边缘闪烁。极坐标 UI 效果对屏幕比例很敏感。
- 前端可把它归入“2D 伪 3D/UI 动效”小节，提供 faces、twist、ringWidth、checkerFreq 和 aaScale 滑块，方便理解参数和空间错觉的关系。

## 其他信息

### 可复用技巧

- 极坐标不只适合画圆，也可以把环展开成一维 strip 后再做分段动画。
- 伪 3D 结构可以用多个 slice 的 alpha 覆盖实现，不一定需要 raymarch。
- `aaSize = 2.0 / iResolution.y` 让 smoothstep 抗锯齿随分辨率稳定。
- 棋盘纹理可直接基于局部 `u` 和滚动的 `uv.y`，不用额外纹理。

### 局限

- 深度关系来自循环顺序和区间覆盖，不是真实几何相交。
- 只适合中心环形构图；要做复杂相机或遮挡需要换成 SDF/mesh 思路。
- `NUM_FACES`、半径和速度都是宏常量，交互参数化较弱。

### 二次复查记录

这条应放在“2D 极坐标伪 3D”章节。它的关键是把屏幕空间转成 `uvr = vec2(length(uv), atan(uv.y,uv.x)+pi)`，再把半径减去外半径，使圆环变成一条沿角度展开的 strip。后续所有“扭转体”都是在这条 strip 上做区间裁切。

`NUM_FACES=4` 让每个角度位置生成四个 face 边界。`angle = uvr.y + 2*iTime + sin(uvr.y)*sin(iTime)*pi` 给 face 边界加非线性扭转，`slice` 根据局部 `u` 做渐变、宽度相关 lighting、边缘暗化和滚动 checker。主循环按顺序把每个 slice 的 alpha 混进背景，形成面片前后覆盖的错觉。

教学上它非常适合说明：很多看似 3D 的图形可以通过坐标选择和覆盖顺序完成，不必马上上 raymarch。它也展示了分辨率相关 AA：`aaSize=2/iResolution.y` 保持边界平滑，不让中心环形 UI 在不同分辨率下崩边。

### 质量审计记录

审计结论：这篇应归入 2D polar-space pseudo-3D / strip slice compositing / resolution-aware shape AA。它看起来像扭转环体，但没有真实 torus 几何、法线或深度交互。

教学手册中建议用一张图说明：屏幕坐标先变成 `vec2(length(uv), atan(...))`，圆环被展开成沿角度方向的一条窄 strip；`NUM_FACES=4` 把 strip 切成四个随角度和时间摆动的 slice。`slice` 内部负责局部渐变、边缘 smoothstep、伪 lighting 和滚动 checker；主循环按固定顺序 alpha 混合，制造面片前后覆盖错觉。

质量边界：源码未见明确许可证。它适合 UI、motion graphic 或教学 demo；若需要相机穿越、真实遮挡、阴影或与其他物体交互，应改为 SDF/mesh torus，而不是继续堆 2D slice。
