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

## 简介

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

## 视觉理解

截图左侧有白色 DVD 标志，背景是被放大、模糊和反射后的彩色轨迹，像经典屏保的弹跳路径在屏幕边界反复留下波纹。它不是单纯让 logo 反弹，而是把边界碰撞变成了彩色光波和镜像残影。

## 代码理解与教学拆解

### 当前代码阅读

`dvd_d`、`dvd_v`、`dvd_c` 和 `dvd` 用 2D SDF 拼出 DVD 字样和下方椭圆盘。`calcHitPos` 根据移动向量、方向和画面尺寸计算上一次/下一次撞墙位置，`drawHit` 和 `drawReflectedHit` 把这些碰撞点画成扩散波纹。`flip` 与 `ref` 把坐标按屏幕边界折叠，形成多次反射后的路径感。

最终画面分两层：前景是当前弹跳位置处清晰的 DVD logo，背景是由历史碰撞位置、镜像空间和调色函数 `spectrum`/`pal` 生成的柔化光带。这让一个很简单的屏保规则变成了带有波传播和反射错觉的视觉系统。

### 教学拆解建议

- 教学书中和 2D SDF UI、event ripple、analytic motion 放在交互/小系统章节。
- 可补“无限直线运动通过 mirror cell 折叠成屏幕反弹”的图解。
- 前端标签建议补 analytic-bounce-motion、event-ripple-heightfield、sdf-logo-reference。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：案例样本。

学习说明：

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

学习要点：
- DVD 标志由 2D SDF 字形和椭圆盘组合出来，适合学习如何不用贴图也能拼出简单 logo 或 UI 标记。
- `flip` 把无限直线运动折叠回屏幕矩形内，比逐帧反向速度更适合纯 fragment shader 的解析运动。
- `calcHitPos` 从当前时间和方向反推最近边界穿越点，因此波纹历史不需要 feedback buffer 也能稳定重算。
- 撞墙事件被 `drawHit/drawReflectedHit` 画成扩散波前，再把 alpha 当高度场估法线，形成背景反射和 specular。
- 前景清晰 logo 与背景历史波纹分层，说明简单屏保规则可以升级成“事件驱动的 2D 视觉系统”。

练习方向：
- 第一阶段先做原创 SDF 标志。用 circle、ellipse、segment、rounded box 拼一个自己的简化图形，显示前景清晰 logo、描边、填充 mask 和局部坐标；先把品牌相关 DVD 字样替换掉。
- 第二阶段实现解析反弹。写 `flip` 镜像坐标，让一个点沿固定方向无限直线移动但显示上始终在屏幕矩形内反弹；对比逐帧速度反向、解析折叠、直接 `mod` 三种运动思路，理解为什么纯 fragment shader 更适合解析公式。
- 第三阶段解析撞墙事件。实现 `calcHitPos`，从当前时间、方向和屏幕边界反推最近几次边界穿越点；把事件点编号、发生时间和所在边显示出来，证明不需要 feedback buffer 也能重算历史。
- 第四阶段把事件画成扩散波纹。用最近 5 次撞墙事件生成圆环、水波或彩色扩散前沿，分别调波速、衰减、宽度和颜色；观察事件驱动视觉和连续运动轨迹的差别。
- 第五阶段把波纹 alpha 当高度场。对事件波纹做邻近采样差分法线，叠加 specular、高光扫过、背景反射和衰减；学习如何从 2D alpha mask 提升到带光照的伪高度场。
- 第六阶段分层输出调试。分别显示前景 logo、当前位置、撞墙事件点、波纹高度、法线、specular 和最终合成，确认简单屏保规则如何升级成事件驱动的 2D 视觉系统。
- 第七阶段做机制迁移。把反弹物体换成原创图标、光点或 UI badge，把波纹换成冲击波、音符、像素爆炸或水面涟漪；保留“解析反弹 + 事件重算 + 波纹高度场”的核心机制。
- 最后在教学笔记中标清真实 DVD 标志和品牌语义不作为通用素材，公开演示应使用原创图形。

## 其他信息

### 可复用技巧

- 2D logo 可以直接由 SDF 字形组合出来，不必依赖贴图。
- 对边界碰撞做解析求解，比逐帧积分更稳定。
- 镜像坐标能自然表现屏幕边界反射。
- 把“事件点”画成波纹，可以让简单运动留下丰富历史感。

### 局限

- 源码中未看到明确许可声明。
- DVD 标志本身涉及真实品牌/格式标识，后续用于素材库时应作为复刻/致敬类处理。
- 视觉重点是屏保运动和碰撞痕迹，不适合归为一般 logo shader。

### 二次复查记录

DVD Bounce 是“解析边界反弹 + 事件波纹 + SDF logo”的 2D 运动系统样本。它不靠历史 buffer 存轨迹，也不逐帧积分；所有当前 logo 位置和过去几次撞墙点都由时间、方向、屏幕尺寸和解析公式重新算出。这一点比普通屏保复刻更值得学。

Logo 层由 `dvd_d`、`dvd_v`、`dvd_c` 和 `dvd` 拼出 DVD 字样与椭圆盘，全部是 2D SDF，没有贴图。运动层先取固定方向 `dir=normalize(vec2(9,16)*screenSize)`，`move=dir*t/1.5`，再按可移动区域 `size=screenSize-logoSize*2` 归一化。`flip` 把每个第二格镜像，使无限直线运动折叠成屏幕内反弹，这比写 if 判断反向更紧凑。

撞墙事件由 `calcHitPos` 解析求解：它比较到 x/y cell 边界的交点，返回上一次穿越边界的位置。循环 5 次向前追溯历史 hit，`drawReflectedHit` 再把 hit 点反射到上下左右边界，`drawHit` 将每个事件绘制成扩散波前。波纹不只是颜色，`col.a` 还被当成高度场，后面通过 `col.a-colFx.a/colFy.a` 估计 normal，做 specular 和 bump 光照。

最终画面是两层：背景是碰撞波纹造成的彩色折射/反射高度场，前景是当前位置的白色 DVD logo。复用时可以替换 logo 或把事件点换成鼠标点击、粒子碰撞、节拍触发；但 DVD 标志是现实品牌/格式标识，公开素材库中应避免直接当通用 logo 资产。源码未见明确许可证。

### 质量审计记录

审计结论：这篇应归入 analytic 2D motion / event ripple heightfield / SDF logo reference，而不是普通 logo shader。它把经典 DVD bounce 的边界碰撞解析成事件点，再用事件点画扩散波纹和法线光照。

教学手册中建议讲三个层次：`dvd_d/dvd_v/dvd_c` 用 2D SDF 直接拼 logo；`flip` 把无限直线运动折叠成屏幕内反弹，`calcHitPos` 解析求最近边界穿越点，所以不需要历史 buffer；`drawHit/drawReflectedHit` 把最近 5 次撞墙事件变成彩色波前，并把 `col.a` 当高度场，用邻近采样差 `colFx/colFy` 估算 normal 产生 specular。这个案例适合放在“事件驱动的 2D shader 小系统”章节。

质量边界：源码未见明确许可证，DVD 标志涉及真实品牌/格式标识。可学习解析运动和波纹机制，公开素材或工具里应替换 logo 与品牌语义。
