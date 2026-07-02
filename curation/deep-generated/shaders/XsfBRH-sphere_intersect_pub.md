# sphere intersect pub

```yaml
id: XsfBRH
name: sphere intersect pub
author: nt4t
source_url: https://www.shadertoy.com/view/XsfBRH
local_folder: assets/love-top-1000/000152-XsfBRH-sphere_intersect_pub
render_sample: artifacts/render-samples/XsfBRH-sphere_intersect_pub.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中的红色发光球体。球面像熔岩或风暴表面，左侧有红色粒子/流体尾迹，整体亮度偏低但主体清楚。

## 代码理解

单 Image pass，依赖一个噪声/纹理输入。`RSph` 是解析 ray-sphere intersection，返回射线击中球体的距离；`cube` 是未启用的 AABB intersect。主函数设定绕原点的相机，用 `RSph` 命中一个随时间轻微移动、半径受纹理扰动的球。

命中后根据球面 normal 反射视线，先用 `background` 生成红色多光源环境。随后用 `snow(nml.xy)` 采样球面局部坐标，`snow` 内部沿伪体积步进累积 `wind(p)`。`wind` 把点按球体附近距离做径向扰动，再用 `abs(fract(...)-.5)` 和多轮 `p=abs(p)/dot(p,p)-fractparam` 生成类似 fractal flow 的热流纹理。

后面的条件分支把 `snoise` 加到红/蓝通道，并根据 normal xy 范围裁出球面中心区域和局部红斑。最终得到一个红色、带湍流发光纹理的球体。

## 重写简介

一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 `RSph` 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。

## 可复用技巧

- 简单球体不必 raymarch，解析交点更便宜且法线直接可得。
- 把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。
- `abs(p)/dot(p,p)-c` 这类折叠迭代适合制造热流/等离子体纹理。

## 局限

- 代码里保留较多实验分支和注释，结构不够干净。
- 纹理输入参与噪声强度，本地缺失或替换纹理会明显改变外观。
- 光照和表面物理都很经验化，更像 procedural texture demo。
