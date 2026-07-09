# Sinking

```yaml
id: MsVfWy
name: Sinking
author: zguerrero
source_url: https://www.shadertoy.com/view/MsVfWy
local_folder: assets/love-top-1000/000159-MsVfWy-Sinking
render_sample: artifacts/render-samples/MsVfWy-Sinking.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝绿色发光星点向中心/深处聚集的抽象空间。中心有明亮光源和放射状纹理，周围像粒子、星云或水下荧光漂浮物，画面有明显反馈拖影。

## 代码理解

三文件结构：Common 放 hash、旋转和 `CalculateUv`，Buffer A 生成主要反馈画面，Image pass 做最终采样和 gamma。`CalculateUv(coord,time)` 对 UV 做旋转、平移和扭曲，是整幅画不断下沉/旋涡化的基础。

Buffer A 中 `star`/`starField` 先在网格 cell 内生成动画星点。每个 cell 用 hash 决定局部偏移、颜色和闪烁，颜色偏青绿蓝。主循环叠 15 层，层尺度从大到小变化，时间 `t=iTime*-0.075` 让层级像朝深处移动。每层同时叠加 star field 和噪声纹理，形成从远到近的粒子云。

中心光源使用扭曲后的 `distuv` 计算圆形 glow，并从 `iChannel2` 取角向/径向噪声增强放射光。最后把当前帧颜色 `c` 与上一帧 `old*0.85` 相加，形成反馈残影。反馈让粒子和中心光线不只是当前帧图案，而是留下持续漂移的轨迹。

Image pass 从 Buffer A 读取颜色，mip level 随离中心距离增加而变大，边缘更模糊。最终 `pow(col,2)` 提高对比和发光感。

## 重写简介

一个反馈驱动的蓝绿色星云/下沉空间 shader。它把多层 hash 星点、扭曲 UV、中心放射光和上一帧反馈叠加起来，再用距离相关 mip 采样让边缘漂移模糊。

## 可复用技巧

- feedback buffer 很适合做拖影、下沉、流体感和能量残留。
- 多层 star field 可用尺度/时间错位模拟深度移动。
- 中心光源可叠加角向噪声，避免圆形 glow 太机械。
- 距离中心越远使用更高 mip level，是廉价径向模糊手段。

## 局限

- 视觉严重依赖反馈历史，单帧初始化阶段不代表稳定效果。
- 需要噪声输入通道配合，输入缺失会明显改变画面。
- 不是真实粒子系统，粒子位置由屏幕空间函数近似。

## 二次复查记录

这篇适合放在“反馈 buffer / 屏幕空间星云与拖影”的章节。它没有真实粒子状态表，所有星点都由当前 UV、hash 和时间生成；持续感则来自 `old*0.85` 的上一帧反馈。

Common 里的 `CalculateUv()` 是整体运动核心。它先让 UV 随时间缓慢旋转和平移，再叠加几组 sin 扭曲，制造下沉/旋涡感。Buffer A 中每一帧都先对坐标调用它，所以星点、噪声和中心光源共享同一个空间扭曲。

`starField()` 是局部 cell 星点生成器：`floor(uv)` 做 cell id，`hash42()` 决定颜色、大小和偏移，`star()` 用距离函数画出软星点。主循环叠 15 层，`t2=fract(t+f/itter)` 控制尺度从大到小变化，视觉上就像粒子从远处朝中心漂移。

中心光源不是单纯圆形 glow。代码用 `distuv=uv+disto*.15` 加入噪声位移，再用角向坐标 `atan(distuv.x,distuv.y)` 采样 `iChannel2`，把纹理噪声拉成径向光线。最后 `fragColor=c+old*0.85` 让光线和星点留下缓慢残影。

Image pass 只做最终读取：按离中心距离选择更高 mip level，让边缘天然变模糊，再 `pow(col,2)` 提升发光对比。教学上它是“无粒子状态也能做粒子云”的好案例。

## 后续复查重点

- 可补“当前帧星点 + 旧帧反馈 = 拖影”的可视化说明。
- 前端预览应等待若干帧后截图，初始化第一帧不能代表效果。
- 源码重点跳转 `CalculateUv()`、`starField()`、15 层循环和 `old*0.85`。

## 质量审计记录

审计结论：这是一个 feedback buffer 驱动的屏幕空间星云/拖影案例，源码没有明确统一许可证。它没有粒子状态表，持续感来自当前帧函数图案与上一帧衰减叠加。

教学拆解应围绕 `CalculateUv`、`starField` 和 `old*0.85`：UV 的旋转/平移/扭曲决定整体下沉感；15 层 star field 用 cell hash 和尺度错位制造深度；中心光源通过角向纹理噪声变成放射光；最后把上一帧以 0.85 权重叠回，形成残影。

质量边界：稳定画面依赖反馈历史和噪声输入，首帧截图不可信；这不是真实粒子系统或流体模拟。前端预览应等若干帧后采样。
