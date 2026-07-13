# Apollian with a twist

```yaml
id: Wl3fzM
name: Apollian with a twist
author: mrange
source_url: https://www.shadertoy.com/view/Wl3fzM
local_folder: assets/love-top-1000/000225-Wl3fzM-Apollian_with_a_twist
render_sample: artifacts/render-samples/Wl3fzM-Apollian_with_a_twist.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

## 视觉理解

截图是灰色背景上的彩色发光圆环与分形轨迹。中心有多层同心圆，周围散布粉、蓝、绿、黄的小圆和装饰性刻度，左上还有一条斜向光带。整体像把 Apollonian 分形转成了发光 UI/星图。

## 代码理解与教学拆解

### 当前代码阅读

`apollian(vec4 p,s)` 是核心：它在 7 次循环中把四维点折回 `[-1,1]` 区间，再按 `k=s/dot(p,p)` 做反演缩放，最后用 `abs(p.y)/scale` 得到距离。`weird` 把二维屏幕点扩展为 4D，加入时间变化 offset，并在不同平面上旋转，再调用 `apollian`。`df` 只是缩放包装。

`color` 把这个 2D 距离场当作平面上的发光线条来渲染。它设置两个虚拟光源，估算平面交点和影子距离，用 HSV 随半径变化调色，并对距离场边缘做指数 glow。`postProcess` 加 gamma、对比、饱和度和 vignette。

### 教学拆解建议

- 教学书中与 3D Apollonian/raymarch 分形区分，补“距离场也可以只做平面图案”的说明。
- 可补 `fract fold + inversion scale` 的公式拆解。
- 前端标签建议补 apollonian-4d-fold、2d-fractal-distance-field、glowing-ui-pattern、cc0。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。

学习说明：

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

学习要点：
- 2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。
- 距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。
- HSV 以半径驱动，适合圆环/星图类分形。
- 通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。
- `fract fold + inversion scale` 是 Apollonian 层次的核心；本例把它用于 2D 装饰图，而不是 3D 实体 raymarch。
- 源码 CC0，适合做改写实验，但教学索引应把 Apollian 拼写归并到 Apollonian 主题。

练习方向：
- 第一阶段拆 `apollian(vec4 p,s)`。实现周期盒折回、`k=s/dot(p,p)` 反演缩放和 scale 累积，逐轮显示 `p` 的长度、scale、最终 `abs(p.y)/scale`。先把 fract fold 与 inversion 的层次感讲清楚。
- 第二阶段把 2D 屏幕点嵌入 4D。先用固定 `vec4(p.x,p.y,0,0)` 做静态切片，再加入时间 offset、`yz/xz` 平面旋转和第四维距离项。用对照图显示固定 2D 切片和 4D 动态切片的复杂度差异。
- 第三阶段只把距离场当平面图案。不要做 3D 命中，直接用 `df` 画细线、圆环、刻度、投影和指数 glow。这个练习负责建立“距离场也可以直接做 2D 装饰/UI/星图”的概念。
- 第四阶段加入发光和投影。用 HSV 半径调色，设置两个虚拟光源/阴影点，通过再次查询 `df` 估计平面投影或遮挡感，再接 postProcess。观察一张平面分形如何变成有空间暗示的发光仪表/星图。
- 第五阶段做参数化改写。暴露折叠次数、反演强度、4D 旋转速度、第四维耦合、线宽、glow 衰减和 HSV 色相速度，制作几组可复用视觉预设。源码 CC0，适合做这种改写实验。
- 第六阶段写技术边界。补一个 3D Apollonian raymarch 的伪代码或最小对照，说明本篇不是三维实体分形，而是 2D 可视化距离场。索引中把 Apollian 拼写归到 Apollonian/fractal fold。
- 增加 4D fold iteration table。逐轮显示 `fract` 折回坐标、`dot(p,p)`、反演缩放 `k`、累计 scale、最终 `abs(p.y)/scale` 距离。
- 做 2D-to-4D embedding 对照。固定 2D 切片、时间 offset、yz/xz 旋转、第四维半径耦合四版比较分形层次变化。
- 建平面距离场渲染剥离。df 线条、HSV 半径调色、两个虚拟光源、投影/阴影估计、指数 glow、postProcess 逐层开关。
- 做 2D 装饰 / 3D 实体边界卡。并排展示本篇平面图案流程与 3D Apollonian raymarch 流程，避免学习路径误归。
- 前端展示建议：提供 Apollonian fold debugger、4D embedding sliders、df-glow layer peel、HSV/glow preset board、CC0 remix badge 和“2D 分形距离场非三维实体”提示。

## 其他信息

### 可复用技巧

- 2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。
- 距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。
- HSV 以半径驱动，适合圆环/星图类分形。
- 通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。

### 局限

- 源码标注 CC0。
- 这是 2D 分形可视化，不是三维 Apollonian raymarch。
- 标题里 Apollian 应视作 Apollonian 相关拼写变体保留。

### 二次复查记录

Apollian with a twist 是“4D Apollonian fold 生成 2D 发光图案”的 CC0 样本。它没有沿三维空间 raymarch 一个实体，而是把屏幕平面点映射进四维分形距离函数，再把距离场当作平面装饰线条渲染。教学时应放在 2D fractal distance-field visualization，而不是 3D fractal object。

`apollian(vec4 p,s)` 里最关键的是两步：`p=-1.+2.*fract(.5*p+.5)` 把四维点折回 `[-1,1]` 周期盒；`k=s/dot(p,p)` 做反演缩放，并把总 scale 累乘起来。循环 7 次后返回 `abs(p.y)/scale`，形成类似 Apollonian packing 的距离层次。因为输入是 vec4，它可以通过额外维度和旋转得到比普通二维公式更丰富的变化。

`weird(vec2 p)` 把 2D 屏幕点扩展成 `vec4(p.x,p.y,0,0)`，加入四维时间 offset，并在 `yz`、`xz` 平面旋转。`pp.w = .125*(1.-tanh(length(pp.xyz)))` 让第四维与离中心距离相关，避免只是固定切片。`df` 包装缩放后，`color` 直接使用这个距离值画线、投影和 glow。

渲染层有两个虚拟光源 `lp1/lp2`，通过平面交点 `bp/sp1/sp2` 和再次查询 `df` 来估计类似阴影/投影的贡献；主体颜色用 HSV 随半径和时间变化，边缘 glow 使用 `exp(-(10.+100.*tanh(l))*max(d,0.))`。独特亮点是它把分形距离场处理成 UI/星图式发光装饰，而不是传统黑底 fractal explorer。

### 质量审计记录

审计结论：这篇应归入 2D fractal distance-field visualization / 4D Apollonian fold / CC0 decorative pattern。它不是三维 Apollonian 实体 raymarch，而是把屏幕平面嵌入 4D 折叠反演空间后，把距离场当作发光 UI/星图线条来画。

教学手册中建议围绕 `apollian(vec4 p,s)` 拆公式：`fract` 把四维点折回周期盒，`k=s/dot(p,p)` 做反演缩放并累积 `scale`，最后 `abs(p.y)/scale` 给出细线距离；`weird` 用时间 offset、yz/xz 旋转和 `pp.w=.125*(1.-tanh(length(pp.xyz)))` 让二维切片变得有层次；`color` 再用虚拟光源、HSV 半径调色和指数 glow 把距离场做成装饰图。它适合放在“距离场不只用于 3D 命中，也可直接画平面图案”的章节。

质量边界：源码明确 CC0，适合改写实验。标题里的 Apollian 拼写按原名保留，但教学索引中应归并到 Apollonian/fractal fold。
