# Light Circles

```yaml
id: MlyGzW
name: Light Circles
author: Deefunct
source_url: https://www.shadertoy.com/view/MlyGzW
local_folder: assets/love-top-1000/000116-MlyGzW-Light_Circles
thumbnail: assets/love-top-1000/000116-MlyGzW-Light_Circles/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_minimal_eclipse_halo_deep
```

## 简介

Light Circles 是一个 19 行极简日食 halo shader。它用 `distance(normalize(uv), uv)` 得到像素到单位圆边缘的距离，再用倒数函数把圆边变成强光环；圆盘内部通过第二个带鼠标偏移的倒数距离项调制，形成 Sun/Moon 式遮挡感。它的学习价值在于展示“发光”可以先从距离函数的奇异值开始理解。

## 视觉理解

画面是一个极简日食/月食光环：中央是接近纯黑的圆盘，圆盘边缘有暖白到橙色的强 halo，背景从光环向外迅速暗下去。它是 19 行以内的 beginner shader，但视觉意图很清楚。

这个案例适合教学“距离奇异值如何生成光环”。它没有真实天体散射，也没有 bloom pass；亮边来自一个简单的倒数距离函数，在圆半径附近形成强峰值。

原始标签包括：2d, simple, sun, beginner, light, circle, glow, moon, eclipse, halo。

原始描述线索：Sun/Moon

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无纹理输入。所有效果都来自 `mainImage` 里的坐标归一化、圆边距离和颜色缩放。

- GLSL 行数：19
- GLSL 字节数：580
- 主要函数名：`mainImage`
- 关键技术：2D radial coordinates、inverse-distance halo、mouse offset、eclipse disk、beginner glow

### 圆边光环

核心表达式是：

- `light = 0.1 / distance(normalize(uv), uv)`

`normalize(uv)` 永远落在单位圆上。`distance(normalize(uv), uv)` 等价于当前点到单位圆边界的径向距离。越靠近半径 1 的圆，分母越接近 0，亮度越高，于是自然形成一圈强光。

这是一种非常短的 halo 写法：不用 smoothstep 画边，也不用 blur，直接用倒数距离制造发光峰。

### 黑色圆盘和第二光环

代码只在 `length(uv) < 1.0` 时乘第二个倒数距离：

- `light *= 0.1 / distance(normalize(uv-offset), uv-offset)`

`offset` 由鼠标和时间的 cos/sin 产生。如果鼠标不动或接近中心，这个第二项会让圆盘内部更暗、边缘更集中；移动鼠标时，它可以制造内部偏移的次级亮环或遮挡变化。

由于最终直接输出 `light * light_color`，圆盘内部不是显式填黑，而是因为离光环远、亮度低而变暗。

### 颜色

`light_color = vec3(0.9, 0.65, 0.5)` 是暖色日光。没有色调映射、gamma 或后处理，所以高亮区域会非常直接，适合作为入门示例。

### 教学拆解

1. 把屏幕坐标归一化到以中心为原点。
2. 用 `normalize(uv)` 找到同方向上的单位圆点。
3. 用当前 uv 到单位圆点的距离表示“离圆边多远”。
4. 用 `1/distance` 把边界变成亮环。
5. 用 `length(uv) < 1` 区分圆盘内部，再乘一个偏移光环。
6. 最后乘暖色常量得到日食色调。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度。难度 1，定位：案例样本。

学习说明：

Light Circles 是一个 19 行极简日食 halo shader。它用 `distance(normalize(uv), uv)` 得到像素到单位圆边缘的距离，再用倒数函数把圆边变成强光环；圆盘内部通过第二个带鼠标偏移的倒数距离项调制，形成 Sun/Moon 式遮挡感。它的学习价值在于展示“发光”可以先从距离函数的奇异值开始理解。

学习要点：
- 极简 halo 可从 1 / distanceToEdge 开始，再逐步加 clamp 或 tone mapping。
- distance(normalize(uv), uv) 是快速求单位圆边距离的短写法。
- 鼠标 offset 可以把静态圆盘扩展成可交互遮挡/双圆关系。
- 这种写法适合教学概念，不需要一开始引入 bloom。

练习方向：
- 第一阶段先画距离函数本身。输出 `distance(normalize(uv), uv)` 的灰度图、等值线和数值范围，确认它近似表示像素到单位圆边缘的径向距离；同时观察中心点附近 `normalize(0)` 的数值风险。
- 第二阶段比较三种 halo 生成方式。把 `1/distance`、`1/(distance + epsilon)`、`smoothstep` 圆环并排显示，记录奇异光环、稳定性、边缘硬度、亮度峰值和过曝风险。
- 第三阶段加入安全亮度控制。逐步添加 epsilon、clamp、曝光、gamma 和简单 tone mapping，观察裸倒数公式如何从概念演示变成可控光环；这一步适合建立“发光不等于无限亮”的工程直觉。
- 第四阶段实现双圆遮挡。用鼠标 offset 或默认偏移生成第二个圆边距离项，观察两个圆盘偏心、重合、掠过时的日食感；把鼠标为零时的默认状态也做出来，保证前端无交互时仍可展示。
- 第五阶段补抗锯齿。用 `fwidth` 扩展边缘宽度，或做少量超采样，专门处理圆边 aliasing 和过曝闪烁；比较不同分辨率、缩放和圆半径下的稳定性。
- 第六阶段做形状扩展。把单位圆换成椭圆、圆角矩形、多个圆点或偏心轨道，保持倒数距离发光逻辑不变；学习距离函数如何从一个 halo 扩展成 UI 光圈、标记点和抽象天体。
- 第七阶段和 bloom/体积光对照。把该 shader 的直接距离发光、后处理 bloom、raymarch 近场发光放在一起比较，明确它是最小 2D shaping 公式，不包含真实散射或镜头光学。
- 最后在说明中标清边界：它不是物理日食、大气散射、真实天体细节或完整 bloom pass，而是帮助理解距离函数奇异值如何产生发光峰值的入门案例。

### 学习拆解与前端展示补充

- 这篇应作为 2D 距离奇异值 glow 入门。前端要先显示 `distance(normalize(uv),uv)` 灰度图和等值线，再显示倒数光环。
- 稳定性实验要可见：裸 `1/d`、`1/(d+epsilon)`、clamp、曝光、gamma、tone mapping 和 `fwidth` 抗锯齿对照。
- 双圆遮挡要拆：主圆边距离、offset 圆边距离、圆内条件、鼠标偏移和最终日食感。
- 应与 bloom/体积光对照：直接距离发光、后处理 bloom、raymarch 发光三种路线的成本和物理含义要分清。
- 前端展示建议：做成“Light Circles 最小 Halo 公式页”，包含距离场、倒数奇异值、安全亮度控制、双圆交互、AA 对照和非物理日食提示。

## 其他信息

### 可复用技巧

- 极简 halo 可从 `1 / distanceToEdge` 开始，再逐步加 clamp 或 tone mapping。
- `distance(normalize(uv), uv)` 是快速求单位圆边距离的短写法。
- 鼠标 offset 可以把静态圆盘扩展成可交互遮挡/双圆关系。
- 这种写法适合教学概念，不需要一开始引入 bloom。

### 局限

- 亮度没有 clamp，接近边界时可能过曝和 aliasing。
- 没有真实大气散射、色散、镜头 bloom 或曝光控制。
- 圆盘边界完全数学化，缺少太阳表面、月面或云层细节。
- 鼠标为零时互动性不明显，更适合当基础公式示范。

### 二次复查记录

这个条目应放在 2D 距离函数和 glow 入门之间。它的价值不是最终效果复杂，而是用一行 `1 / distanceToCircleEdge` 把“距离场”和“发光峰值”联系起来。读者理解它之后，再学习 bloom、体积光或镜头眩光会更有基础。

`distance(normalize(uv), uv)` 是很好的短公式教材。`normalize(uv)` 找到同方向单位圆上的点，和当前 `uv` 的距离就是径向离圆边有多远；倒数后，圆边自然成为高亮环。这个公式比一开始写多个 `smoothstep` 更能说明为什么边界附近会亮。

它也适合拿来讲工程补全：真实项目里会给分母加 epsilon、做 clamp/tone mapping、加抗锯齿和曝光控制。但教学顺序应该先保留这个裸公式，让读者看到奇异值带来的 halo，再逐步加安全处理。这样比直接给出完整 bloom pipeline 更生动。

### 质量审计记录

- 分类确认：应放在基础 shaping/2D glow 入门案例。它不是物理日食或 bloom pass，而是倒数距离奇异值生成光环。
- 技术可信度：已有分析准确说明 `distance(normalize(uv),uv)` 的圆边距离、`1/distance` halo、鼠标 offset 和裸亮度风险。需要强调工程中要补 epsilon/clamp/AA。
- 学习价值：适合让初学者把距离函数和发光峰值建立直觉联系，再进入 bloom、体积光和镜头眩光。
- 对照关系：可与 Glowing Offset Triangles、程序圆形 mask、bokeh blur 和 glow accumulation 案例对照；本例代表最小 halo 公式。
