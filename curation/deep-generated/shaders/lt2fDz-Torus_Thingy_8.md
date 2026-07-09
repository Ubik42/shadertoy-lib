# Torus_Thingy_8

```yaml
id: lt2fDz
name: Torus_Thingy_8
author: balkhan
source_url: https://www.shadertoy.com/view/lt2fDz
local_folder: assets/love-top-1000/000191-lt2fDz-Torus_Thingy_8
render_sample: artifacts/render-samples/lt2fDz-Torus_Thingy_8.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一组从左侧橙黄高亮过渡到右侧青绿色的扭曲环状轨迹。画面像在贴近观察一个发光 torus/knot 的内部，明亮边缘叠加拖影状线束，中心留出暗洞。

它不是干净实体 torus，而是把 torus 距离场和周期扰动做成能量通道，色彩由黑体/温度函数和累积亮度控制。

## 代码理解

单 Image pass，无外部资源。`scene` 先旋转三维点，再用 `vec2 q = vec2(length(p.xy)-6., p.z)` 得到 torus 截面坐标；随后对 `q` 做多次旋转和 `fract` 周期扰动，得到扭曲的 knot/stripe 距离。`march` 沿相机射线推进并累积命中信息。

`blackbody` 函数把温度映射到暖色发光，`camera` 构造视线，最终颜色由 march 过程中的距离接近程度和 `ret_col` 累积出来。代码规模不大，但通过旋转截面坐标制造了复杂曲线感。

## 重写简介

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

## 可复用技巧

- `vec2(length(p.xy)-R, p.z)` 是 torus 类 SDF 的核心截面变换。
- 对截面坐标做旋转和 `fract`，可以把普通环面变成缠绕线束。
- 黑体色函数适合给能量、火焰、热金属类距离场做自然暖色。
- 近距离累积比硬命中更适合表现 glow/volumetric trail。

## 局限

- 几何语义不清，参数调节更像探索式试错。
- 过曝区域较大，换背景或分辨率时需要重新调曝光。
- 单 pass 没有后处理 bloom，亮边主要靠内部累积模拟。

## 二次复查记录

这条应放进“发光距离场与非严格 SDF march”章节。它从标准 torus 截面开始：`q = vec2(length(p.xy)-6, p.z)` 把三维空间压到环面截面，再用角度 `var = atan(p.x,p.y)` 控制截面旋转和分支扰动。后续 `abs(q)-2.5`、条件旋转和 `fract(q*...)` 让普通环面变成分段缠绕的能量束。

它的 march 不是保守 sphere tracing。`dist.y += dist.x*.2` 把步长缩小到距离的 20%，并用一个 log 条件提前退出，所以更像沿射线采样发光场，而不是只追求精确表面命中。`h` 在 `scene` 中持续用反平方形式累积彩色高光，`ret_col` 则提供主色，因此画面亮度来自“靠近结构时累积发光”，不是硬表面光照。

教学时应强调它的可学习点是视觉构造而非几何严谨性：torus 截面、角度调制、周期折叠、近距离发光累积、黑体色辅助。源码标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，知识库中可以做学习拆解，但不应当把它当成可自由商用的效果模块。

## 后续复查重点

- 标签建议：发光 SDF、torus 截面、周期折叠、非保守 march、近距离 glow、NC-SA。
- 可与严格 SDF torus 对比，说明“看起来像实体”与“距离场可保守追踪”不是一回事。
- 手册中建议把 `length(p.xy)-R` 到 `fract(q)` 的变形过程画成截面示意。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA emissive torus/knot field / non-conservative glow march / blackbody-style energy coloring。它不是严格实体 torus，而是利用 torus 截面和周期折叠构成的发光通道。

教学手册中建议从 `q = vec2(length(p.xy)-6., p.z)` 讲起：这一步把 3D 点压到标准环面截面；之后 `abs(q)-2.5`、按 `atan(p.x,p.y)` 的条件旋转，以及 `fract(q*.5*(3.+3.*sin(...)))-.5` 把截面切成多条缠绕亮带。`scene` 里全局 `h` 用多个反平方项持续累积彩色近场发光，`ret_col` 提供主色。`march` 每次只走 `dist.x*.2`，并用 log 条件提前退出，所以它更像密集采样发光场的非保守 march，而不是标准 sphere tracing。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用 aiekick 的 blackbody 函数。学习书中应把它作为“视觉构造型距离场”的案例：可学 torus 截面、周期折叠和近距离 glow，但不要当作严格 SDF 或可自由商用模块。
