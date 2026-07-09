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

## 视觉判断

截图是灰色背景上的彩色发光圆环与分形轨迹。中心有多层同心圆，周围散布粉、蓝、绿、黄的小圆和装饰性刻度，左上还有一条斜向光带。整体像把 Apollonian 分形转成了发光 UI/星图。

## 代码理解

`apollian(vec4 p,s)` 是核心：它在 7 次循环中把四维点折回 `[-1,1]` 区间，再按 `k=s/dot(p,p)` 做反演缩放，最后用 `abs(p.y)/scale` 得到距离。`weird` 把二维屏幕点扩展为 4D，加入时间变化 offset，并在不同平面上旋转，再调用 `apollian`。`df` 只是缩放包装。

`color` 把这个 2D 距离场当作平面上的发光线条来渲染。它设置两个虚拟光源，估算平面交点和影子距离，用 HSV 随半径变化调色，并对距离场边缘做指数 glow。`postProcess` 加 gamma、对比、饱和度和 vignette。

## 重写简介

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

## 可复用技巧

- 2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。
- 距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。
- HSV 以半径驱动，适合圆环/星图类分形。
- 通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。

## 局限

- 源码标注 CC0。
- 这是 2D 分形可视化，不是三维 Apollonian raymarch。
- 标题里 Apollian 应视作 Apollonian 相关拼写变体保留。

## 二次复查记录

Apollian with a twist 是“4D Apollonian fold 生成 2D 发光图案”的 CC0 样本。它没有沿三维空间 raymarch 一个实体，而是把屏幕平面点映射进四维分形距离函数，再把距离场当作平面装饰线条渲染。教学时应放在 2D fractal distance-field visualization，而不是 3D fractal object。

`apollian(vec4 p,s)` 里最关键的是两步：`p=-1.+2.*fract(.5*p+.5)` 把四维点折回 `[-1,1]` 周期盒；`k=s/dot(p,p)` 做反演缩放，并把总 scale 累乘起来。循环 7 次后返回 `abs(p.y)/scale`，形成类似 Apollonian packing 的距离层次。因为输入是 vec4，它可以通过额外维度和旋转得到比普通二维公式更丰富的变化。

`weird(vec2 p)` 把 2D 屏幕点扩展成 `vec4(p.x,p.y,0,0)`，加入四维时间 offset，并在 `yz`、`xz` 平面旋转。`pp.w = .125*(1.-tanh(length(pp.xyz)))` 让第四维与离中心距离相关，避免只是固定切片。`df` 包装缩放后，`color` 直接使用这个距离值画线、投影和 glow。

渲染层有两个虚拟光源 `lp1/lp2`，通过平面交点 `bp/sp1/sp2` 和再次查询 `df` 来估计类似阴影/投影的贡献；主体颜色用 HSV 随半径和时间变化，边缘 glow 使用 `exp(-(10.+100.*tanh(l))*max(d,0.))`。独特亮点是它把分形距离场处理成 UI/星图式发光装饰，而不是传统黑底 fractal explorer。

## 后续复查重点

- 教学书中与 3D Apollonian/raymarch 分形区分，补“距离场也可以只做平面图案”的说明。
- 可补 `fract fold + inversion scale` 的公式拆解。
- 前端标签建议补 apollonian-4d-fold、2d-fractal-distance-field、glowing-ui-pattern、cc0。

## 质量审计记录

审计结论：这篇应归入 2D fractal distance-field visualization / 4D Apollonian fold / CC0 decorative pattern。它不是三维 Apollonian 实体 raymarch，而是把屏幕平面嵌入 4D 折叠反演空间后，把距离场当作发光 UI/星图线条来画。

教学手册中建议围绕 `apollian(vec4 p,s)` 拆公式：`fract` 把四维点折回周期盒，`k=s/dot(p,p)` 做反演缩放并累积 `scale`，最后 `abs(p.y)/scale` 给出细线距离；`weird` 用时间 offset、yz/xz 旋转和 `pp.w=.125*(1.-tanh(length(pp.xyz)))` 让二维切片变得有层次；`color` 再用虚拟光源、HSV 半径调色和指数 glow 把距离场做成装饰图。它适合放在“距离场不只用于 3D 命中，也可直接画平面图案”的章节。

质量边界：源码明确 CC0，适合改写实验。标题里的 Apollian 拼写按原名保留，但教学索引中应归并到 Apollonian/fractal fold。
