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

## 简介

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

## 视觉理解

截图是一组从左侧橙黄高亮过渡到右侧青绿色的扭曲环状轨迹。画面像在贴近观察一个发光 torus/knot 的内部，明亮边缘叠加拖影状线束，中心留出暗洞。

它不是干净实体 torus，而是把 torus 距离场和周期扰动做成能量通道，色彩由黑体/温度函数和累积亮度控制。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`scene` 先旋转三维点，再用 `vec2 q = vec2(length(p.xy)-6., p.z)` 得到 torus 截面坐标；随后对 `q` 做多次旋转和 `fract` 周期扰动，得到扭曲的 knot/stripe 距离。`march` 沿相机射线推进并累积命中信息。

`blackbody` 函数把温度映射到暖色发光，`camera` 构造视线，最终颜色由 march 过程中的距离接近程度和 `ret_col` 累积出来。代码规模不大，但通过旋转截面坐标制造了复杂曲线感。

### 教学拆解建议

- 标签建议：发光 SDF、torus 截面、周期折叠、非保守 march、近距离 glow、NC-SA。
- 可与严格 SDF torus 对比，说明“看起来像实体”与“距离场可保守追踪”不是一回事。
- 手册中建议把 `length(p.xy)-R` 到 `fract(q)` 的变形过程画成截面示意。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、坐标系统、时间驱动与调色。难度 3，定位：案例样本。

学习说明：

一个 raymarched 发光 torus/knot 小品。它从标准 torus 截面距离出发，通过时间旋转和周期坐标扰动制造多条缠绕亮带，再用黑体色函数给近距离区域上色。

学习要点：
- 这条是发光 torus/knot 场案例，不是严格实体 torus 或标准保守 sphere tracing。
- `vec2(length(p.xy)-R, p.z)` 把 3D 空间压到环面截面，是 torus 类距离场的入口。
- 按角度旋转截面、`abs(q)` 和 `fract(q)` 周期折叠，把普通环面切成多条缠绕亮带。
- `scene` 中的反平方近场累积和 `ret_col` 让亮度来自“靠近结构”，而非表面命中后光照。
- `blackbody` 调色适合表现热金属、能量通道和火焰式发光，但需要配合曝光控制。

练习方向：
- 先实现标准 torus 截面距离 `vec2(length(p.xy)-R,p.z)`，分别输出截面坐标 `q`、标准 torus 距离、硬命中表面和法线调试色；这一阶段要把“真正的实体环面”作为对照基线。
- 对 `q` 加角度相关旋转，观察截面坐标如何随 `atan(p.x,p.y)` 改变；建议先显示旋转后的网格线，再恢复距离场，这样能看清缠绕感来自坐标空间变化而不是材质贴图。
- 逐层加入 `abs` 折叠和 `fract` 周期折叠：`abs` 负责镜像对称，`fract` 负责把截面切成重复段。每加一层都保存截图，对比普通环面、分段环面、多条缠绕亮带之间的结构变化。
- 用保守 sphere tracing 和 `dist*.2` 非保守近场采样各做一版。保守版本更像实体 torus，边界干净但发光弱；非保守版本会在结构附近密集采样，形成拖影和能量带，但也更容易穿透或依赖步数。
- 把反平方近场累积单独输出为灰度图，再叠加 `ret_col` 主色，最后才加入黑体色函数；这样可以区分“几何接近度产生的亮度”和“调色函数产生的热色”。
- 加入曝光、gamma、clamp 三个控制项，故意调到过曝和欠曝各一张，记录黑体调色在高强度累积场里的边界；能量类 shader 很容易靠过曝掩盖结构问题。
- 练习一个严格 SDF torus 对照：同样相机、同样半径，只做一次表面命中和普通光照。把它和本例的 glow march 对比，写清“视觉构造型距离场”与“可保守追踪距离场”的区别。
- 最后在笔记里保留 CC BY-NC-SA 授权约束，并把它归为 torus 截面、周期折叠、近场发光和黑体调色的组合案例；它适合学习能量通道视觉，不适合直接当作实体几何模板。

### 学习拆解与前端展示补充

- 这篇适合做“视觉构造型距离场”案例，而不是严格 torus SDF 模板。前端应先显示标准 torus 截面 `vec2(length(p.xy)-R,p.z)`，再逐层展示角度旋转、`abs` 折叠、`fract` 周期折叠如何把环面切成缠绕亮带。
- march 过程要特别标注为非保守近场采样。它用缩小步长和近距离累积获得 glow/trail，而不是只追求精确表面命中；前端可并排显示“保守实体 torus”和“近场发光 march”两版。
- 调色应拆为几何接近度、反平方发光、`ret_col` 主色和 blackbody 热色。这样用户能看到发光强度来自靠近结构的采样累积，暖色只是后续调色函数。
- 曝光控制必须纳入学习界面。能量线类 shader 很容易靠过曝掩盖结构问题，前端应提供曝光、gamma、clamp、步数和黑体温度参数，让用户看到欠曝、正常、过曝的区别。
- 前端展示建议：做成“发光 torus/knot 距离场实验台”，提供 torus 截面示意、折叠层开关、保守/非保守 march 对照、近场 glow 热力图、blackbody 调色和 NC-SA 授权提示。

## 其他信息

### 可复用技巧

- `vec2(length(p.xy)-R, p.z)` 是 torus 类 SDF 的核心截面变换。
- 对截面坐标做旋转和 `fract`，可以把普通环面变成缠绕线束。
- 黑体色函数适合给能量、火焰、热金属类距离场做自然暖色。
- 近距离累积比硬命中更适合表现 glow/volumetric trail。

### 局限

- 几何语义不清，参数调节更像探索式试错。
- 过曝区域较大，换背景或分辨率时需要重新调曝光。
- 单 pass 没有后处理 bloom，亮边主要靠内部累积模拟。

### 二次复查记录

这条应放进“发光距离场与非严格 SDF march”章节。它从标准 torus 截面开始：`q = vec2(length(p.xy)-6, p.z)` 把三维空间压到环面截面，再用角度 `var = atan(p.x,p.y)` 控制截面旋转和分支扰动。后续 `abs(q)-2.5`、条件旋转和 `fract(q*...)` 让普通环面变成分段缠绕的能量束。

它的 march 不是保守 sphere tracing。`dist.y += dist.x*.2` 把步长缩小到距离的 20%，并用一个 log 条件提前退出，所以更像沿射线采样发光场，而不是只追求精确表面命中。`h` 在 `scene` 中持续用反平方形式累积彩色高光，`ret_col` 则提供主色，因此画面亮度来自“靠近结构时累积发光”，不是硬表面光照。

教学时应强调它的可学习点是视觉构造而非几何严谨性：torus 截面、角度调制、周期折叠、近距离发光累积、黑体色辅助。源码标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，知识库中可以做学习拆解，但不应当把它当成可自由商用的效果模块。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA emissive torus/knot field / non-conservative glow march / blackbody-style energy coloring。它不是严格实体 torus，而是利用 torus 截面和周期折叠构成的发光通道。

教学手册中建议从 `q = vec2(length(p.xy)-6., p.z)` 讲起：这一步把 3D 点压到标准环面截面；之后 `abs(q)-2.5`、按 `atan(p.x,p.y)` 的条件旋转，以及 `fract(q*.5*(3.+3.*sin(...)))-.5` 把截面切成多条缠绕亮带。`scene` 里全局 `h` 用多个反平方项持续累积彩色近场发光，`ret_col` 提供主色。`march` 每次只走 `dist.x*.2`，并用 log 条件提前退出，所以它更像密集采样发光场的非保守 march，而不是标准 sphere tracing。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用 aiekick 的 blackbody 函数。学习书中应把它作为“视觉构造型距离场”的案例：可学 torus 截面、周期折叠和近距离 glow，但不要当作严格 SDF 或可自由商用模块。
