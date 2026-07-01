# DVD Bounce

```yaml
id: wtcSzN
name: DVD Bounce
author: tdhooper
source_url: https://www.shadertoy.com/view/wtcSzN
local_folder: assets/love-top-1000/000235-wtcSzN-DVD_Bounce
render_sample: artifacts/render-samples/wtcSzN-DVD_Bounce.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图左侧有白色 DVD 标志，背景是被放大、模糊和反射后的彩色轨迹，像经典屏保的弹跳路径在屏幕边界反复留下波纹。它不是单纯让 logo 反弹，而是把边界碰撞变成了彩色光波和镜像残影。

## 代码理解

`dvd_d`、`dvd_v`、`dvd_c` 和 `dvd` 用 2D SDF 拼出 DVD 字样和下方椭圆盘。`calcHitPos` 根据移动向量、方向和画面尺寸计算上一次/下一次撞墙位置，`drawHit` 和 `drawReflectedHit` 把这些碰撞点画成扩散波纹。`flip` 与 `ref` 把坐标按屏幕边界折叠，形成多次反射后的路径感。

最终画面分两层：前景是当前弹跳位置处清晰的 DVD logo，背景是由历史碰撞位置、镜像空间和调色函数 `spectrum`/`pal` 生成的柔化光带。这让一个很简单的屏保规则变成了带有波传播和反射错觉的视觉系统。

## 重写简介

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

## 可复用技巧

- 2D logo 可以直接由 SDF 字形组合出来，不必依赖贴图。
- 对边界碰撞做解析求解，比逐帧积分更稳定。
- 镜像坐标能自然表现屏幕边界反射。
- 把“事件点”画成波纹，可以让简单运动留下丰富历史感。

## 局限

- 源码中未看到明确许可声明。
- DVD 标志本身涉及真实品牌/格式标识，后续用于素材库时应作为复刻/致敬类处理。
- 视觉重点是屏保运动和碰撞痕迹，不适合归为一般 logo shader。
