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

## 二次复查记录

DVD Bounce 是“解析边界反弹 + 事件波纹 + SDF logo”的 2D 运动系统样本。它不靠历史 buffer 存轨迹，也不逐帧积分；所有当前 logo 位置和过去几次撞墙点都由时间、方向、屏幕尺寸和解析公式重新算出。这一点比普通屏保复刻更值得学。

Logo 层由 `dvd_d`、`dvd_v`、`dvd_c` 和 `dvd` 拼出 DVD 字样与椭圆盘，全部是 2D SDF，没有贴图。运动层先取固定方向 `dir=normalize(vec2(9,16)*screenSize)`，`move=dir*t/1.5`，再按可移动区域 `size=screenSize-logoSize*2` 归一化。`flip` 把每个第二格镜像，使无限直线运动折叠成屏幕内反弹，这比写 if 判断反向更紧凑。

撞墙事件由 `calcHitPos` 解析求解：它比较到 x/y cell 边界的交点，返回上一次穿越边界的位置。循环 5 次向前追溯历史 hit，`drawReflectedHit` 再把 hit 点反射到上下左右边界，`drawHit` 将每个事件绘制成扩散波前。波纹不只是颜色，`col.a` 还被当成高度场，后面通过 `col.a-colFx.a/colFy.a` 估计 normal，做 specular 和 bump 光照。

最终画面是两层：背景是碰撞波纹造成的彩色折射/反射高度场，前景是当前位置的白色 DVD logo。复用时可以替换 logo 或把事件点换成鼠标点击、粒子碰撞、节拍触发；但 DVD 标志是现实品牌/格式标识，公开素材库中应避免直接当通用 logo 资产。源码未见明确许可证。

## 后续复查重点

- 教学书中和 2D SDF UI、event ripple、analytic motion 放在交互/小系统章节。
- 可补“无限直线运动通过 mirror cell 折叠成屏幕反弹”的图解。
- 前端标签建议补 analytic-bounce-motion、event-ripple-heightfield、sdf-logo-reference。
## 质量审计记录

审计结论：这篇应归入 analytic 2D motion / event ripple heightfield / SDF logo reference，而不是普通 logo shader。它把经典 DVD bounce 的边界碰撞解析成事件点，再用事件点画扩散波纹和法线光照。

教学手册中建议讲三个层次：`dvd_d/dvd_v/dvd_c` 用 2D SDF 直接拼 logo；`flip` 把无限直线运动折叠成屏幕内反弹，`calcHitPos` 解析求最近边界穿越点，所以不需要历史 buffer；`drawHit/drawReflectedHit` 把最近 5 次撞墙事件变成彩色波前，并把 `col.a` 当高度场，用邻近采样差 `colFx/colFy` 估算 normal 产生 specular。这个案例适合放在“事件驱动的 2D shader 小系统”章节。

质量边界：源码未见明确许可证，DVD 标志涉及真实品牌/格式标识。可学习解析运动和波纹机制，公开素材或工具里应替换 logo 与品牌语义。
