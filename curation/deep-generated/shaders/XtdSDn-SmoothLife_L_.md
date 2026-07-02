# SmoothLife(L)

```yaml
id: XtdSDn
name: SmoothLife(L)
author: chronos
source_url: https://www.shadertoy.com/view/XtdSDn
local_folder: assets/love-top-1000/000178-XtdSDn-SmoothLife_L_
render_sample: artifacts/render-samples/XtdSDn-SmoothLife_L_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的青色细胞网络，既像 Conway Life 的 glider/colony，又因为连续卷积规则呈现出柔软的胶状边界。当前画面有许多发亮边缘和小圆点，说明系统已经进入自组织的 SmoothLife 动态。

## 代码理解

两 pass：Buffer A 保存并迭代状态，Image pass 把状态映射成颜色。Buffer A 的状态通道含义很明确：`x` 是当前细胞值，`y/z` 存外环和内盘卷积结果。`convolve` 对半径 `r.x=10`、`r.y=3` 的邻域求积分，分别得到 ring 与 disk 的平均占用率。

SmoothLife 规则由四个阈值 `b1/b2/d1/d2` 和两个平滑宽度 `alpha_n/alpha_m` 定义。`transition_function` 用 sigmoid 组合 birth/survival 曲线，再以 `dt=0.30` 更新 `color.x += dt * (2*transition - 1)`。空格或前 10 帧会用 hash 加 texture 初始化；鼠标可画环形扰动；上下键用于清空或查看 transition function。Image pass 用 `buffer.x/y/z` 给细胞、外环、内盘上色，并用相邻采样增强边缘发光。

## 重写简介

一个 SmoothLife 连续细胞自动机实现。它在反馈 buffer 中持续保存细胞场和卷积统计，使用内盘/外环平均密度进入平滑 sigmoid 规则，产生比离散 Life 更连续的游走细胞、丝带和收缩网络。

## 可复用技巧

- 连续 cellular automaton 文档应先说明状态通道含义和卷积半径。
- ring/disk 两类邻域可以在同一卷积循环里同时累积。
- 用 sigmoid 代替硬阈值能把 Life 规则推广到连续密度场。
- 交互调试键可以显示 transition function 或重置场，便于调参。

## 局限

- 朴素卷积双循环代价随半径平方增长，分辨率高时很贵。
- 初始纹理和随机场会显著影响短时间截图形态。
- 规则参数很敏感，稍微改动可能从活跃图案变成全灭或全满。
