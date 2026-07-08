# 大龙猫 - Tunnel Cable

```yaml
id: MfVfz3
name: 大龙猫 - Tunnel Cable
author: totetmatt
source_url: https://www.shadertoy.com/view/MfVfz3
local_folder: assets/love-top-1000/000153-MfVfz3-_-_Tunnel_Cable
render_sample: artifacts/render-samples/MfVfz3-_-_Tunnel_Cable.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰暗岩洞/隧道内的亮白出口。左右有暖色圆形灯或电缆端点，中心光源强烈，周围像低多边形洞壁。

## 代码理解

单 Image pass。`stepNoise` 是分段平滑随机函数，`path(p)` 用 z 坐标生成隧道中心线偏移，x/y 会分段移动。相机 `ro` 和目标 `rt` 都随时间沿 z 前进并加上同一个 path，从而沿弯曲隧道飞行。

raymarch 中先把当前点减去 `path(p)`，进入隧道局部坐标。洞壁距离 `h` 来自 `diam2(p.xy,7.)` 的菱形截面，再叠加一个四层循环生成的噪声扰动 `r`。同时把点绕 z 旋转后，`t = length(abs(p.xy)-.5)-.1` 生成沿隧道扭转的 cable/rail 结构，最终取 `min(t,h)`。

累积颜色时，如果命中 cable，就用棕色并叠加随 `fract(p.z*.25+iTime)` 衰减的闪烁亮度和棋盘式间隔；洞壁则累积较暗颜色。远处按 `g` 混入淡蓝白雾。

## 重写简介

一个分段随机路径隧道 runner。它用菱形截面做洞壁，用多层三角/三角函数噪声破坏表面，再在旋转局部坐标中插入闪烁 cable，形成穿行洞穴的效果。

## 可复用技巧

- 相机和场景同时减去同一个 path，可快速构造弯曲隧道。
- `stepNoise` 比连续噪声更像分段轨道转向，适合 runner 镜头。
- 用 `t==h` 判断最近结构，在小型 shader 中可直接区分材质。

## 局限

- 几何主要靠经验公式，SDF 保守性不强，画面依赖固定步数。
- 材质和照明都在累积项里混合，没有独立光照模型。
- 标题含“Cable”，但 cable 是风格化条带，不是物理线缆建模。

## 二次复查记录

这篇适合归到“路径隧道/runner 镜头”的学习路径。它的核心不是洞穴材质，而是相机和场景共享 `path(p)`：相机位置、目标点和当前采样点都按同一条分段随机路径偏移，于是直线 march 被解释成沿弯曲隧道前进。这个结构是很多隧道、管道、飞行 demo 的共同骨架。

几何上，洞壁来自菱形截面 `diam2` 加多层扰动，cable/rail 则是在旋转后的局部坐标中用 `length(abs(p.xy)-.5)-.1` 生成条带。`stepNoise` 让路径呈现分段转向，不像连续 Perlin 那么柔，而更像 runner 关卡切段。画面里的光不是严格光照，而是在 raymarch 循环中按结构类型累计颜色和远雾，命中 cable 时叠加随 `fract(p.z*.25+iTime)` 闪动的条带亮度。

这篇适合和霓虹隧道类 shader 对照：它没有强反射和复杂材质，靠路径扰动、截面变化、条带闪烁和雾构成速度感。教学时可以把它作为“用少量公式搭建可飞行空间”的案例，而不是洞穴 SDF 的严谨模板。

## 后续复查重点

- 抽象出通用路径隧道模板：相机 path、局部坐标、截面距离、条带/轨道装饰。
- 对比连续噪声路径和 `stepNoise` 分段路径的镜头感差异。
- 复查 `t==h` 材质判断的脆弱性，给出更稳健的 id 返回写法。
