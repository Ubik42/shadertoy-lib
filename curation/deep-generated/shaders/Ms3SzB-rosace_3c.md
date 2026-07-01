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
