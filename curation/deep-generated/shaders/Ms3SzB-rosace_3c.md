# rosace 3c

```yaml
id: Ms3SzB
name: rosace 3c
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/Ms3SzB
local_folder: assets/love-top-1000/000223-Ms3SzB-rosace_3c
render_sample: artifacts/render-samples/Ms3SzB-rosace_3c.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上排列成网格的绿色花结/环带图案。每个小格里都是不同转数和瓣数的圆环、三叶结、四叶结或星形结，带有简单伪 3D 阴影。

## 代码理解

这是短代码 rosace/ribbon 变体。主函数把屏幕按 `ceil(U)` 分成小格，局部坐标转为极坐标 `a` 和 `r`。每个格子的 `K.x/K.y` 决定角度倍频，也就是闭合回路的翼数/绕数。循环 7 次把 `a += 6.28`，相当于沿多个 turn 检查同一条 ribbon。

亮度 `v` 由 `(1+.8*cos(A))/1.8` 做深度阴影，再乘 `smoothstep(... abs(r-.2*sin(A)-.5))` 作为抗锯齿带状距离。结果是由极坐标公式直接画出的伪 3D 绳结/花结矩阵。

## 重写简介

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

## 可复用技巧

- `ceil(U)` 分格后把格子索引当参数，可以一屏展示大量公式变体。
- `K.x/K.y*a` 是生成不同闭合花结/绕数的紧凑方式。
- 极坐标 ribbon 只需比较半径和 `sin(angle)` 的距离。
- 短代码 demo 适合做公式族可视化。

## 局限

- 源码中未看到明确许可声明。
- 它是 2D 伪 3D ribbon，不是真正管线 raymarch。
- 分类时应标为 polar ribbon / rosace short-code。

## 二次复查记录

rosace 3c 是“极坐标公式族一屏展示”的短代码图案。它不是 raymarch 管状绳结，而是在每个屏幕格子里用极坐标半径公式直接画 ribbon，并用余弦相位伪造深度明暗。教学时应放在 polar formula pattern / short-code ribbon。

主函数先 `U=4.*(U+iMouse.xy)/h` 把屏幕归一化并支持鼠标平移，再 `K=ceil(U)` 取当前格子索引，`U=2.*fract(U)-1.` 得到格子内局部坐标。`K.x/K.y` 是每个格子的参数，决定角度倍频和闭合路径的翼数/绕数，因此同一份公式能在一屏生成多种 rosace 变体。

每个格子把局部坐标转成 `a=atan(U.y,U.x)` 和 `r=length(U)`。循环 7 次，每次用 `A=K.x/K.y*a+iTime` 计算 ribbon 中心半径 `.2*sin(A)+.5`，再用 `smoothstep(1.,1.-120./h,8.*abs(r-center))` 得到抗锯齿带状遮罩。循环末尾 `a += 6.28`，相当于检查多圈 turn，让分数倍频也能闭合成复杂花结。

亮度 `(1.+.8*cos(A))/1.8` 是伪深度：同一条 ribbon 随相位明暗起伏，产生类似绳子前后穿插的错觉。最后 `v*vec4(.8,1,.3,1)` 固定成绿色，`O.g=sqrt(O.g)` 提亮绿通道。独特亮点是短小、公式化、可批量展示参数空间，适合作为“用格子索引生成公式族”的教材。

## 后续复查重点

- 教学书中与其他 polar/parametric/ribbon shader 合并，讲公式图案和伪 3D 阴影。
- 可补 `K.x/K.y` 对闭合花结的影响表。
- 前端标签建议补 polar-ribbon、rosace-pattern、formula-family-grid、short-code-2d。

## 质量审计记录

审计结论：这篇应归入 polar formula ribbon / short-code rosace family grid。它不是 3D 绳结 raymarch，而是在每个屏幕格子里用极坐标公式直接画闭合 ribbon，并用相位明暗伪装前后穿插。

教学手册中建议讲“公式族一屏展示”：`ceil(U)` 得到格子索引 `K`，`K.x/K.y` 成为每格不同的倍频参数；局部坐标转成 `a=atan` 和 `r=length` 后，循环多次 `a+=6.28` 检查多个 turn；`abs(r-.2*sin(A)-.5)` 给 ribbon 距离，`smoothstep` 做抗锯齿边缘，`(1.+.8*cos(A))/1.8` 给伪深度。它适合放在 2D shaping/polar pattern，而不是几何建模。

质量边界：源码未见明确许可证，并注明 inspired from Shane 的 ribbon variant。可作为公式理解案例；复用公开图案时应重新实现并调整参数/配色。
