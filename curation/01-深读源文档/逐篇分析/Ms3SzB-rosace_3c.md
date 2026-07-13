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

## 简介

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

## 视觉理解

截图是黑底上排列成网格的绿色花结/环带图案。每个小格里都是不同转数和瓣数的圆环、三叶结、四叶结或星形结，带有简单伪 3D 阴影。

## 代码理解与教学拆解

### 当前代码阅读

这是短代码 rosace/ribbon 变体。主函数把屏幕按 `ceil(U)` 分成小格，局部坐标转为极坐标 `a` 和 `r`。每个格子的 `K.x/K.y` 决定角度倍频，也就是闭合回路的翼数/绕数。循环 7 次把 `a += 6.28`，相当于沿多个 turn 检查同一条 ribbon。

亮度 `v` 由 `(1+.8*cos(A))/1.8` 做深度阴影，再乘 `smoothstep(... abs(r-.2*sin(A)-.5))` 作为抗锯齿带状距离。结果是由极坐标公式直接画出的伪 3D 绳结/花结矩阵。

### 教学拆解建议

- 教学书中与其他 polar/parametric/ribbon shader 合并，讲公式图案和伪 3D 阴影。
- 可补 `K.x/K.y` 对闭合花结的影响表。
- 前端标签建议补 polar-ribbon、rosace-pattern、formula-family-grid、short-code-2d。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：案例样本。

学习说明：

一个短代码极坐标花结 shader。它按屏幕格子生成不同倍频参数，用半径正弦曲线和抗锯齿 smoothstep 绘制闭合 ribbon，再用 cos 相位模拟深度阴影。

学习要点：
- 这篇是极坐标公式族展示，不是 3D 管线绳结；所有花结都在 2D 局部格子里用 `r` 与目标半径曲线比较画出来。
- `ceil(U)` 得到格子索引 `K`，`fract(U)` 回到格子内局部坐标，因此一屏可以用同一公式展示多个参数变体。
- `K.x/K.y * a` 是每格的角度倍频，决定闭合花结的绕数、瓣数和分数倍频形态。
- 循环里反复 `a += 6.28` 检查多个 turn，让分数倍频 ribbon 也能补齐闭合路径。
- `(1+.8*cos(A))/1.8` 是伪深度明暗，让纯 2D 带状图案看起来像前后穿插的绳带。

练习方向：
- 第一阶段做单格版本：把局部坐标转成 `a/r`，画 `abs(r - (.2*sin(k*a)+.5))` 的带状 mask。先只输出黑白距离带，确认极坐标曲线闭合后再加颜色和明暗。
- 第二阶段把 `k` 改成 1、2、3、3/2、5/3，记录花结闭合、绕数和瓣数变化。整数倍频通常更直观，分数倍频需要多 turn 才能显示完整路径。
- 第三阶段加入 `ceil/fract` 分屏，把格子索引变成参数，一屏展示公式族。这个练习重点是“格子索引就是参数表”：同一份 shader 公式可以同时展示多个变体。
- 第四阶段加入多 turn 循环和 `a += 2*pi`，比较有无多圈检查时的断裂差异。没有多圈检查时，分数倍频 ribbon 容易只画出局部。
- 第五阶段加入相位 cos 明暗和抗锯齿 `smoothstep`，得到伪 3D ribbon 读感。cos 明暗模拟绳带前后起伏，抗锯齿让短代码图案在不同分辨率下保持干净。
- 第六阶段把固定绿色换成按 `K.x/K.y` 变化的 palette，并输出每格参数文字或颜色编码，方便把它当成 polar formula atlas 阅读。
- 第七阶段和真实 3D 绳结、Lissajous 曲线、Flower of Life 图案对照，说明它是 2D 极坐标公式 ribbon，不是三维拓扑结。
- 第八阶段写复用边界：源码许可未明且受其他 ribbon variant 启发；工程中可重写公式族展示方法，避免直接搬用短代码。

### 学习拆解与前端展示补充

- 这篇应作为 polar formula ribbon 和公式族网格案例。前端要明确它是 2D 伪 3D ribbon，不是真实管线 raymarch 或三维绳结。
- 单格公式要拆：局部坐标、`a/r` 极坐标、目标半径 `.2*sin(k*a)+.5`、带状距离、smoothstep 抗锯齿和 cos 伪深度。
- 公式族要有参数表：`K.x/K.y`、整数/分数倍频、turn 数、闭合状态、瓣数和绕数。
- Grid 展示要可交互：`ceil/fract` 分格、每格参数、鼠标平移、palette 编码和单格放大。
- 前端展示建议：做成“rosace 3c 极坐标公式族页”，包含单格距离场、倍频参数表、多 turn 对照、伪 3D 明暗、公式族 atlas 和许可证未明提示。

## 其他信息

### 可复用技巧

- `ceil(U)` 分格后把格子索引当参数，可以一屏展示大量公式变体。
- `K.x/K.y*a` 是生成不同闭合花结/绕数的紧凑方式。
- 极坐标 ribbon 只需比较半径和 `sin(angle)` 的距离。
- 短代码 demo 适合做公式族可视化。

### 局限

- 源码中未看到明确许可声明。
- 它是 2D 伪 3D ribbon，不是真正管线 raymarch。
- 分类时应标为 polar ribbon / rosace short-code。

### 二次复查记录

rosace 3c 是“极坐标公式族一屏展示”的短代码图案。它不是 raymarch 管状绳结，而是在每个屏幕格子里用极坐标半径公式直接画 ribbon，并用余弦相位伪造深度明暗。教学时应放在 polar formula pattern / short-code ribbon。

主函数先 `U=4.*(U+iMouse.xy)/h` 把屏幕归一化并支持鼠标平移，再 `K=ceil(U)` 取当前格子索引，`U=2.*fract(U)-1.` 得到格子内局部坐标。`K.x/K.y` 是每个格子的参数，决定角度倍频和闭合路径的翼数/绕数，因此同一份公式能在一屏生成多种 rosace 变体。

每个格子把局部坐标转成 `a=atan(U.y,U.x)` 和 `r=length(U)`。循环 7 次，每次用 `A=K.x/K.y*a+iTime` 计算 ribbon 中心半径 `.2*sin(A)+.5`，再用 `smoothstep(1.,1.-120./h,8.*abs(r-center))` 得到抗锯齿带状遮罩。循环末尾 `a += 6.28`，相当于检查多圈 turn，让分数倍频也能闭合成复杂花结。

亮度 `(1.+.8*cos(A))/1.8` 是伪深度：同一条 ribbon 随相位明暗起伏，产生类似绳子前后穿插的错觉。最后 `v*vec4(.8,1,.3,1)` 固定成绿色，`O.g=sqrt(O.g)` 提亮绿通道。独特亮点是短小、公式化、可批量展示参数空间，适合作为“用格子索引生成公式族”的教材。

### 质量审计记录

审计结论：这篇应归入 polar formula ribbon / short-code rosace family grid。它不是 3D 绳结 raymarch，而是在每个屏幕格子里用极坐标公式直接画闭合 ribbon，并用相位明暗伪装前后穿插。

教学手册中建议讲“公式族一屏展示”：`ceil(U)` 得到格子索引 `K`，`K.x/K.y` 成为每格不同的倍频参数；局部坐标转成 `a=atan` 和 `r=length` 后，循环多次 `a+=6.28` 检查多个 turn；`abs(r-.2*sin(A)-.5)` 给 ribbon 距离，`smoothstep` 做抗锯齿边缘，`(1.+.8*cos(A))/1.8` 给伪深度。它适合放在 2D shaping/polar pattern，而不是几何建模。

质量边界：源码未见明确许可证，并注明 inspired from Shane 的 ribbon variant。可作为公式理解案例；复用公开图案时应重新实现并调整参数/配色。
