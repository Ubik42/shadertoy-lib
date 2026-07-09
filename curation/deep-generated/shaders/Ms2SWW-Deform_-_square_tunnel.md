# Deform - square tunnel

```yaml
id: Ms2SWW
name: Deform - square tunnel
author: iq
source_url: https://www.shadertoy.com/view/Ms2SWW
local_folder: assets/love-top-1000/000127-Ms2SWW-Deform_-_square_tunnel
thumbnail: assets/love-top-1000/000127-Ms2SWW-Deform_-_square_tunnel/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_square_tunnel_texturegrad_derivatives_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个向中心无限延伸的方形隧道，墙面贴着灰蓝色纹理，越靠中心越暗，像镜头正对一个金属/石材通道。它并不是 3D 几何 raymarch，而是 2D 平面变形：每个屏幕像素被映射到“半径/角度”纹理坐标，看起来就像沿隧道看进去。

这个 shader 的重点不是隧道本身，而是纹理导数修复。使用 `atan` 做角度坐标时，角度在分支切线处会从 pi 跳到 -pi，普通 `texture` 会把这个不连续当成巨大梯度，导致左侧接缝处 mip 采样错误。代码用 `textureGrad` 手动传入修正后的导数，避免这个 artifact。

它适合放在“平面变形与显式纹理导数”章节。对学习者来说，这是一个很典型的工程问题：视觉公式看似正确，但纹理采样器的隐式导数会因为坐标不连续而出错。

依赖输入：`iChannel0` 是 tunnel 墙面纹理。

## 代码理解

屏幕坐标先归一化到中心：

```glsl
vec2 p = (2.0*fragCoord-iResolution.xy)/iResolution.y;
```

角度坐标来自：

```glsl
float a = atan(p.y,p.x);
```

圆形 tunnel 可直接用 `length(p)` 作为半径；当前 `SHAPE=1` 使用 square-ish 半径：

```glsl
vec2 p2 = p*p, p4 = p2*p2, p8 = p4*p4;
float r = pow(p8.x+p8.y, 1.0/8.0);
```

这相当于 Lp norm，p 的指数很高时，等距线趋近方形。指数 8 让 tunnel 横截面比圆更接近方形，但边角仍然有一点圆润。

纹理坐标：

```glsl
vec2 uv = vec2(0.3/r + 0.2*iTime, a/kPi);
```

`0.3/r` 让越靠中心的点采样越远处的纹理，相当于沿隧道深度前进；`0.2*iTime` 让隧道向前移动；`a/kPi` 是环绕墙面的角度坐标。

如果直接：

```glsl
texture(iChannel0, uv)
```

在 `atan` 分支处，`uv.y` 会突然跳变，GPU 自动估算的 `dFdx/dFdy` 会认为纹理坐标变化极大，选择错误 mip 层，产生接缝。

修复版构造了一个只用于导数的 `uv2`：

```glsl
vec2 uv2 = vec2(uv.x, atan(p.y,abs(p.x))/kPi);
vec3 col = textureGrad(iChannel0, uv, dFdx(uv2), dFdy(uv2)).xyz;
```

`atan(p.y,abs(p.x))` 把左右两侧折到没有分支跳变的一侧，用它计算导数；真正采样坐标仍然是原始 `uv`。也就是说颜色位置正确，mip/过滤梯度更合理。最后 `col *= r` 让隧道中心变暗，增强深度。

## 重写简介

一个 2D 方形 tunnel 平面变形 shader。它把屏幕像素映射到 `(depth, angle)` 纹理坐标：`1/r` 产生向中心延伸的深度，`atan` 产生环绕墙面的坐标，高阶 Lp norm 让圆形 tunnel 变成方形 tunnel。为了解决 `atan` 分支导致的纹理导数不连续，它使用 `textureGrad`，用折叠后的角度坐标计算导数、用原始坐标采样颜色，从而修复接缝 mip artifact。

在学习地图里，它是“为什么 shader 需要理解导数”的案例。很多平面变形效果不是公式本身错，而是隐式纹理梯度不适合不连续坐标。

## 教学拆解

建议按五步读：

1. 先读 `p`、`a`、`r`。它们分别是中心坐标、角度、方形半径。
2. 再读 `uv=(0.3/r+time, a/pi)`。这就是 tunnel 变形的核心。
3. 再把 `IMPLEMENTATION` 改成 0。观察普通采样在 `atan` 分支处的问题。
4. 再读 `uv2`。它只用于导数，不用于实际采样位置。
5. 最后读 `textureGrad`。显式传入梯度可以控制 mip/filter 行为。

练习时可以把 `SHAPE` 改成 0 比较圆形隧道；把 Lp 指数从 8 改成 4 或 16，观察方形程度；也可以用高频棋盘纹理替换墙面，更明显地看到导数修复的重要性。

## 可复用技巧

- `atan` + `1/r` 是 tunnel/极坐标变形的基本公式。
- 高阶 Lp norm 可以把圆形距离平滑推向方形距离。
- 纹理坐标不连续时，隐式导数会影响 mip 选择。
- `textureGrad` 允许采样坐标和导数坐标分离。
- 对称折叠坐标可用于构造连续导数。

## 局限

- 这不是真实 3D 隧道，不能处理几何遮挡或灯光。
- 修复主要针对 `atan` 分支接缝，其他变形仍需单独分析导数。
- tunnel 质感强依赖外部墙面纹理。
- 中心深处只是 2D 映射收缩，没有真实空间终点。

## 二次复查记录

这个条目应作为“导数意识”的关键教材，而不只是 tunnel trick。公式本身很短：`1/r` 给深度，`atan` 给环绕坐标，高阶 Lp norm 把圆形半径推成方形半径。真正的知识点是：当 UV 存在角度分支跳变时，GPU 的隐式导数会误判 mip/filter 需求。

`textureGrad` 的使用非常值得展开。它把“采样位置”和“用于过滤的梯度”分开：颜色仍按原始 `uv` 采样，导数却来自折叠后的 `uv2`，避开 `atan` 从 pi 到 -pi 的突变。这个例子能让读者第一次具体看到 `dFdx/dFdy` 不是抽象 API，而是纹理质量和接缝 artifact 的直接原因。

在学习地图里，它应连接三类内容：老派 2D tunnel、极坐标/屏幕空间变形、显式纹理导数。和 `Oldschool Tube` 相比，本例甚至不求 3D 圆柱交点，而是纯屏幕映射；和 raymarch tunnel 相比，它没有遮挡和真实光照，却能用极低成本得到强透视运动。这个边界讲清楚后，读者才能按需求选择正确技术。

## 质量审计记录

审计结论：这是 2D tunnel 变形与显式纹理导数的关键教学样本，应放在 foundation.shaping-2d / polar deformation and texture derivatives 节点。它的重点不是方形隧道视觉，而是 `atan` 坐标分支导致隐式导数错误时，如何用 `textureGrad` 修复 mip/filter artifact。

教学拆解应先讲变形：屏幕中心坐标 `p` 转成角度 `a=atan(p.y,p.x)`，高阶 Lp norm `pow(p.x^8+p.y^8,1/8)` 得到方形半径 `r`，`uv=(0.3/r+time,a/pi)` 形成老派 tunnel 贴图。再讲导数：原始 `uv.y` 在 `atan` 分支处跳变，GPU 自动 `dFdx/dFdy` 会把它误判成巨大梯度；代码用折叠后的 `uv2` 计算连续导数，再让 `textureGrad` 用原始 `uv` 采颜色、用 `uv2` 梯度选 mip。

质量边界：它是屏幕空间假 3D，没有真实几何遮挡和光照，也依赖外部墙面纹理。手册中应把它作为“导数影响视觉质量”的第一批实例。
