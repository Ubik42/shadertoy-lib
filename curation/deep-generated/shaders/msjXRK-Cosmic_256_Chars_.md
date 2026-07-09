# Cosmic [256 Chars]

```yaml
id: msjXRK
name: Cosmic [256 Chars]
author: Xor
source_url: https://www.shadertoy.com/view/msjXRK
local_folder: assets/love-top-1000/000237-msjXRK-Cosmic_256_Chars_
render_sample: artifacts/render-samples/msjXRK-Cosmic_256_Chars_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上倾斜的多彩发光圆盘/轨道：蓝、橙、黄、紫色弧线围绕中心旋转，像一个抽象宇宙轨道盘。画面非常干净，主要靠曲线 glow 和色彩相位。

## 代码理解

这个 shader 是 Xor 的短码发光圆盘实验。它把像素坐标先中心化，再乘一个 `mat2(1,-1,2,2)` 做倾斜/拉伸变换。循环 30 次，每次把变换后的坐标除以与屏幕尺寸和位置相关的量，得到新的局部坐标 `I`，然后用 `abs(length(I)*80 - i)` 生成同心 ring attenuation。

弧线不是完整圆：`clamp(cos(atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i),0,.6)` 只保留角度余弦为正的一段段 arc。颜色来自同一角度相位 `cos(a-i+vec4(0,1,2,0))+1`，不同通道错相形成彩色轨道。

## 重写简介

一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。

## 可复用技巧

- 同心环可用 `abs(length(coord)*scale - index)` 做便宜衰减。
- 角度余弦裁剪能把完整 ring 变成分段 arc。
- 矩阵预变换比复杂相机更适合短码制造倾斜透视。
- 用同一个角度变量驱动遮罩和颜色，相位一致性会更强。

## 局限

- 未在源码中看到明确许可声明。
- 短码压缩牺牲了可读性和精细控制。
- 画面是抽象轨道盘，不包含真实星体或物理运动。

## 二次复查记录

Cosmic [256 Chars] 是“短码分段圆环盘”的典型样本。它没有 3D 相机、raymarch 或真实星体轨道，而是把屏幕坐标做一次矩阵倾斜变换后，用 30 层 ring attenuation 和角度裁剪构成彩色弧线。教学时应放在 compact 2D formula / orbital arcs。

坐标层非常短但有效：`p = (I-r*.6)*mat2(1,-1,2,2)` 同时做偏心、旋转和拉伸，让圆环看起来像倾斜的盘。循环中 `I = p/(r+r-p).y` 是一个压缩的透视式归一化，越靠近某些区域尺度越变形；`abs(length(I)*80.0-i)+40.0/r.y` 让每个 `i` 贡献一圈细环，并用分母控制亮度衰减。

弧线裁剪来自角度项：`a = atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i`。`ceil(i*.1)` 让不同层有不同角向重复数，`iTime*sin(i*i)` 让每层相位速度不同，`clamp(cos(a),0,.6)` 把完整环切成一段段 arc。颜色 `(cos(a-i+vec4(0,1,2,0))+1)` 与同一相位绑定，所以亮弧和色彩变化统一。

复用时它适合做宇宙 UI、唱片盘、魔法阵、抽象轨道背景。若需要真实轨道、星云、吸积盘或天体遮挡，需要引入深度、物体层级和物理/几何模型。源码未见明确许可证。

## 后续复查重点

- 教学书中和 Accretion、Sunset、Singularity 放入短码公式分支。
- 可补“ring attenuation + angular arc clipping”的最小公式说明。
- 前端标签建议补 code-golf-arcs、orbital-disc-formula、cosine-palette。
## 质量审计记录

审计结论：这篇应归入 compact 2D orbital arcs / code-golf disc。它没有 3D 几何和真实天体运动，彩色宇宙盘来自屏幕坐标矩阵变换、同心环衰减和角度余弦裁剪。

教学手册中建议把公式拆开：`mat2(1,-1,2,2)` 同时制造旋转和倾斜拉伸；`I=p/(r+r-p).y` 是压缩的透视式坐标归一化；`abs(length(I)*80-i)` 为每个迭代层生成一圈细环；`ceil(i*.1)` 改变角向重复数，`iTime*sin(i*i)` 给不同层不同速度；`clamp(cos(a),0,.6)` 把完整环切成 arc，`cos(a-i+vec4(0,1,2,0))+1` 给同相位颜色。

质量边界：源码来自 Xor 的 tweet/Twigl/<300 chars 系列，未见明确许可证。它适合抽象 UI、魔法阵、唱片盘、宇宙轨道背景；不能当真实轨道或吸积盘模型。
