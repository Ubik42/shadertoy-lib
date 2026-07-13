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
```

## 简介

一个 2D 方形 tunnel 平面变形 shader。它把屏幕像素映射到 `(depth, angle)` 纹理坐标：`1/r` 产生向中心延伸的深度，`atan` 产生环绕墙面的坐标，高阶 Lp norm 让圆形 tunnel 变成方形 tunnel。为了解决 `atan` 分支导致的纹理导数不连续，它使用 `textureGrad`，用折叠后的角度坐标计算导数、用原始坐标采样颜色，从而修复接缝 mip artifact。

在学习地图里，它是“为什么 shader 需要理解导数”的案例。很多平面变形效果不是公式本身错，而是隐式纹理梯度不适合不连续坐标。

## 视觉理解

画面是一个向中心无限延伸的方形隧道，墙面贴着灰蓝色纹理，越靠中心越暗，像镜头正对一个金属/石材通道。它并不是 3D 几何 raymarch，而是 2D 平面变形：每个屏幕像素被映射到“半径/角度”纹理坐标，看起来就像沿隧道看进去。

这个 shader 的重点不是隧道本身，而是纹理导数修复。使用 `atan` 做角度坐标时，角度在分支切线处会从 pi 跳到 -pi，普通 `texture` 会把这个不连续当成巨大梯度，导致左侧接缝处 mip 采样错误。代码用 `textureGrad` 手动传入修正后的导数，避免这个 artifact。

它适合放在“平面变形与显式纹理导数”章节。对学习者来说，这是一个很典型的工程问题：视觉公式看似正确，但纹理采样器的隐式导数会因为坐标不连续而出错。

依赖输入：`iChannel0` 是 tunnel 墙面纹理。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

建议按五步读：

1. 先读 `p`、`a`、`r`。它们分别是中心坐标、角度、方形半径。
2. 再读 `uv=(0.3/r+time, a/pi)`。这就是 tunnel 变形的核心。
3. 再把 `IMPLEMENTATION` 改成 0。观察普通采样在 `atan` 分支处的问题。
4. 再读 `uv2`。它只用于导数，不用于实际采样位置。
5. 最后读 `textureGrad`。显式传入梯度可以控制 mip/filter 行为。

练习时可以把 `SHAPE` 改成 0 比较圆形隧道；把 Lp 指数从 8 改成 4 或 16，观察方形程度；也可以用高频棋盘纹理替换墙面，更明显地看到导数修复的重要性。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 1，定位：案例样本。

学习说明：

一个 2D 方形 tunnel 平面变形 shader。它把屏幕像素映射到 `(depth, angle)` 纹理坐标：`1/r` 产生向中心延伸的深度，`atan` 产生环绕墙面的坐标，高阶 Lp norm 让圆形 tunnel 变成方形 tunnel。为了解决 `atan` 分支导致的纹理导数不连续，它使用 `textureGrad`，用折叠后的角度坐标计算导数、用原始坐标采样颜色，从而修复接缝 mip artifact。

在学习地图里，它是“为什么 shader 需要理解导数”的案例。很多平面变形效果不是公式本身错，而是隐式纹理梯度不适合不连续坐标。

学习要点：
- `atan + 1/r` 是老派 tunnel 变形核心：角度做环绕墙面坐标，`1/r` 做向中心延伸的深度坐标。
- 高阶 Lp norm `pow(x^8+y^8,1/8)` 把圆形半径平滑推向方形截面，得到方形 tunnel 观感。
- `atan` 分支会让 `uv.y` 从 pi 跳到 -pi，GPU 隐式 `dFdx/dFdy` 会误判巨大梯度并选择错误 mip。
- `textureGrad` 让采样坐标和导数坐标分离：用原始 `uv` 取色，用折叠后的 `uv2` 提供连续梯度。
- 这是屏幕空间假 3D tunnel，没有真实遮挡和光照；它的核心教学价值是显式纹理导数。

练习方向：
- 第一阶段实现圆形老派 tunnel。用 `uv=(depth=1/r+time, angle=atan/pi)` 采简单棋盘纹理，观察中心透视运动、角度环绕、深处收缩和纹理重复。先保留圆形截面，确认 tunnel 变形的基本视觉成立。
- 第二阶段把圆截面推成方截面。把半径替换成 Lp norm，测试指数 2、4、8、16，对比圆形、圆角方形、接近方形和过硬方形 tunnel 的墙面变形。把 Lp 半径场直接画成灰度图，帮助理解方形感来自距离度量变化。
- 第三阶段暴露 `atan` 分支问题。使用高频棋盘、墙砖或斜线纹理，先用普通 `texture` 采样，放大角度从 pi 跳到 -pi 的接缝，观察 mip/filter artifact、模糊线和闪烁。问题不是纹理错，而是隐式导数被分支跳变污染。
- 第四阶段用 `textureGrad` 修复导数。构造折叠角度 `uv2` 只用于 `dFdx/dFdy`，原始 `uv` 仍用于取色，对比普通采样、错误折叠采样、正确 gradient 修复和手动 LOD 四种结果。这个阶段是本案例的核心。
- 第五阶段做导数调试图。显示原始 uv、折叠 uv2、隐式梯度长度、显式梯度长度、mip 选择和接缝位置，理解导数影响的是采样质量而不是图案坐标本身。
- 第六阶段加入运动与抗闪烁测试。让相机持续向前飞、旋转和缩放，录制普通采样与 `textureGrad` 的动态对比。导数问题在静帧中可能不明显，但动画中会产生明显闪烁。
- 第七阶段扩展材质。把棋盘换成墙砖、科幻网格、文字纹理和噪声纹理，记录哪些纹理最能暴露导数问题。高频纹理和文字尤其适合作为测试素材。
- 第八阶段写边界。说明这是屏幕空间假 3D tunnel，没有真实遮挡、几何光照或碰撞；价值在极坐标变形、Lp 方形距离和显式纹理导数，不在几何隧道建模。

### 学习拆解与前端展示补充

- 这篇应作为屏幕空间 tunnel 和显式纹理导数教材。前端要突出视觉公式正确但隐式导数可能错误。
- 坐标层要拆：中心坐标 `p`、角度 `atan`、Lp 半径、`1/r` depth、原始 `uv` 和折叠 `uv2`。
- 导数调试要可见：隐式梯度长度、显式梯度长度、mip 选择、`atan` 分支接缝和动画闪烁。
- 采样对照要并排：普通 `texture`、错误折叠采样、正确 `textureGrad`、手动 LOD 和高频测试纹理。
- 前端展示建议：做成“Square Tunnel textureGrad 页”，包含圆/方截面对照、接缝 artifact 放大、导数热力图、动态闪烁测试和屏幕空间假 3D 边界提示。

## 其他信息

### 可复用技巧

- `atan` + `1/r` 是 tunnel/极坐标变形的基本公式。
- 高阶 Lp norm 可以把圆形距离平滑推向方形距离。
- 纹理坐标不连续时，隐式导数会影响 mip 选择。
- `textureGrad` 允许采样坐标和导数坐标分离。
- 对称折叠坐标可用于构造连续导数。

### 局限

- 这不是真实 3D 隧道，不能处理几何遮挡或灯光。
- 修复主要针对 `atan` 分支接缝，其他变形仍需单独分析导数。
- tunnel 质感强依赖外部墙面纹理。
- 中心深处只是 2D 映射收缩，没有真实空间终点。

### 二次复查记录

这个条目应作为“导数意识”的关键教材，而不只是 tunnel trick。公式本身很短：`1/r` 给深度，`atan` 给环绕坐标，高阶 Lp norm 把圆形半径推成方形半径。真正的知识点是：当 UV 存在角度分支跳变时，GPU 的隐式导数会误判 mip/filter 需求。

`textureGrad` 的使用非常值得展开。它把“采样位置”和“用于过滤的梯度”分开：颜色仍按原始 `uv` 采样，导数却来自折叠后的 `uv2`，避开 `atan` 从 pi 到 -pi 的突变。这个例子能让读者第一次具体看到 `dFdx/dFdy` 不是抽象 API，而是纹理质量和接缝 artifact 的直接原因。

在学习地图里，它应连接三类内容：老派 2D tunnel、极坐标/屏幕空间变形、显式纹理导数。和 `Oldschool Tube` 相比，本例甚至不求 3D 圆柱交点，而是纯屏幕映射；和 raymarch tunnel 相比，它没有遮挡和真实光照，却能用极低成本得到强透视运动。这个边界讲清楚后，读者才能按需求选择正确技术。

### 质量审计记录

审计结论：这是 2D tunnel 变形与显式纹理导数的关键教学样本，应放在 foundation.shaping-2d / polar deformation and texture derivatives 节点。它的重点不是方形隧道视觉，而是 `atan` 坐标分支导致隐式导数错误时，如何用 `textureGrad` 修复 mip/filter artifact。

教学拆解应先讲变形：屏幕中心坐标 `p` 转成角度 `a=atan(p.y,p.x)`，高阶 Lp norm `pow(p.x^8+p.y^8,1/8)` 得到方形半径 `r`，`uv=(0.3/r+time,a/pi)` 形成老派 tunnel 贴图。再讲导数：原始 `uv.y` 在 `atan` 分支处跳变，GPU 自动 `dFdx/dFdy` 会把它误判成巨大梯度；代码用折叠后的 `uv2` 计算连续导数，再让 `textureGrad` 用原始 `uv` 采颜色、用 `uv2` 梯度选 mip。

质量边界：它是屏幕空间假 3D，没有真实几何遮挡和光照，也依赖外部墙面纹理。手册中应把它作为“导数影响视觉质量”的第一批实例。
