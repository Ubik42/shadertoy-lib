# Heart - 2D

```yaml
id: XsfGRn
name: Heart - 2D
author: iq
source_url: https://www.shadertoy.com/view/XsfGRn
local_folder: assets/love-top-1000/000184-XsfGRn-Heart_-_2D
render_sample: artifacts/render-samples/XsfGRn-Heart_-_2D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个居中的红色心形，背景为暖米色到棕色的柔和渐变，心形内部有随半径变化的明暗和高光。它是典型的 2D 程序形状教学样本，重点在简洁公式和动画缩放。

## 代码理解

单 Image pass。背景 `bcol` 根据 y 坐标和离中心距离做暖色衰减。动画段用 `mod(iTime, 1.5)` 得到周期，再通过指数衰减的正弦项模拟心跳式缩放，且 x/y 方向缩放相反，让形状有弹性。

形状本身不是贴图，而是极坐标公式：先计算 `a = atan(p.x, p.y) / pi`、`r = length(p)` 和 `h = abs(a)`，再用有理多项式 `d = (13h - 22h^2 + 10h^3)/(6 - 5h)` 得到给定角度下的心形半径。`smoothstep(d-r)` 做边缘混合，内部颜色按 x、r 和靠近边缘程度调整。

## 重写简介

一个极简 2D 心形公式 shader。它用极坐标半径函数定义心形轮廓，用 smoothstep 抗锯齿混合背景和心形颜色，再叠加周期性非均匀缩放表现心跳。

## 可复用技巧

- 规则 2D 图形可用“角度到半径”的极坐标函数表达，代码量比 SDF 组合更少。
- 心跳动画不只是 uniform scale，x/y 反向缩放更有弹性。
- 背景和主体都用同一坐标系做轻微 shading，能让纯 2D 形状更有体积感。
- 公式类 shader 的文档应记录轮廓函数，而不是只描述最终形状。

## 局限

- 原作声明有严格使用限制，只适合做本地学习和链接引用。
- 它是平面图形公式，不包含通用 SDF boolean 或复杂 UI icon 系统。
- 自动截图只能捕捉心跳周期中的一个相位。

## 二次复查记录

这条应作为“极坐标轮廓函数”基础案例。心形不是用多个圆和布尔组合拼出来的，而是把当前点转为角度 `a` 和半径 `r`，再根据 `h=abs(a)` 计算目标半径 `d=(13h-22h^2+10h^3)/(6-5h)`。最终用 `smoothstep(-0.01,0.01,d-r)` 在背景和心形颜色之间混合。

动画也很适合教学。`tt=mod(iTime,1.5)/1.5` 控制一个 1.5 秒周期，`sin(tt*2pi*3 + p.y*0.5)*exp(-tt*4)` 让跳动在周期初较强、随后快速衰减。缩放使用 `p *= vec2(0.5,1.5)+ss*vec2(0.5,-0.5)`，也就是 x 方向放大时 y 方向收缩，形状更像有弹性的心跳。

它的价值在于小公式高表现力：背景渐变、形状公式、边缘抗锯齿、内部径向明暗和非均匀缩放都很短。源码顶部使用限制严格，知识库里应只作为学习分析和链接引用，不把代码作为可复用图标库。

## 后续复查重点

- 标签建议：2D 极坐标形状、heart formula、smoothstep AA、非均匀缩放、版权受限学习材料。
- 手册中应把 `a/r/d` 的关系画成“角度到目标半径”的图。
- 可与 SDF boolean 形状对比，说明公式轮廓适合特定图形，不一定适合通用组合。

## 质量审计记录

审计结论：这篇应归入 2D polar contour formula / educational shape shader / non-uniform heartbeat animation。它是一个特定图形公式案例，不是通用 SDF 图标系统。

教学手册中建议重点讲 `angle -> target radius`：当前点转成 `a=atan(p.x,p.y)/pi`、`r=length(p)`，再用 `h=abs(a)` 代入有理多项式 `d=(13h-22h^2+10h^3)/(6-5h)` 得到心形边界。`smoothstep(-0.01,0.01,d-r)` 负责边缘过渡，颜色由 x 偏移、半径和 `r/d` 控制内部明暗。心跳动画用 1.5 秒周期、指数衰减正弦和 x/y 反向缩放，效果比 uniform scale 更有弹性。

质量边界：源码顶部明确写明仅供教育目的和链接/截图引用，不能把代码或修改版作为产品、网站或项目的一部分使用。知识库应只保留学习分析和来源链接；任何前端展示都应避免把它当成可复用 UI 资产。
