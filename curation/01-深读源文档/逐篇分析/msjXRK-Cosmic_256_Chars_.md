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

## 简介

一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。

## 视觉理解

截图是黑底上倾斜的多彩发光圆盘/轨道：蓝、橙、黄、紫色弧线围绕中心旋转，像一个抽象宇宙轨道盘。画面非常干净，主要靠曲线 glow 和色彩相位。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 是 Xor 的短码发光圆盘实验。它把像素坐标先中心化，再乘一个 `mat2(1,-1,2,2)` 做倾斜/拉伸变换。循环 30 次，每次把变换后的坐标除以与屏幕尺寸和位置相关的量，得到新的局部坐标 `I`，然后用 `abs(length(I)*80 - i)` 生成同心 ring attenuation。

弧线不是完整圆：`clamp(cos(atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i),0,.6)` 只保留角度余弦为正的一段段 arc。颜色来自同一角度相位 `cos(a-i+vec4(0,1,2,0))+1`，不同通道错相形成彩色轨道。

### 教学拆解建议

- 教学书中和 Accretion、Sunset、Singularity 放入短码公式分支。
- 可补“ring attenuation + angular arc clipping”的最小公式说明。
- 前端标签建议补 code-golf-arcs、orbital-disc-formula、cosine-palette。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：星空、星云、行星与宇宙尺度、2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。

学习说明：

一个 256 字符级别的彩色宇宙轨道 shader。它用坐标矩阵变换和 30 层 ring attenuation 构造倾斜圆盘，再用角度余弦截断成发光弧段，并用相位错开的 cos 生成霓虹色。

学习要点：
- 这是 code-golf 圆环盘，不是真实宇宙轨道；视觉来自屏幕坐标矩阵变换、同心环衰减和角度裁剪。
- 同心环可用 `abs(length(coord) * scale - index)` 做便宜衰减，每次循环贡献一圈亮线。
- 角度余弦裁剪能把完整 ring 切成分段 arc，角向重复数和时间相位决定轨道层的节奏。
- 矩阵预变换比完整 3D 相机更适合短码制造倾斜盘面和偏心构图。
- 同一个角度变量同时驱动遮罩和颜色，相位一致性会让短代码图案更完整。

练习方向：
- 第一阶段去 code-golf。把短码拆成 `tiltedCoord`、`ringDistance`、`anglePhase`、`arcMask`、`cosPalette` 五个变量，先恢复可读性。
- 第二阶段只画同心环。用 `abs(length(coord)*scale-index)` 生成 30 层 ring attenuation，输出每层贡献和总亮度。
- 第三阶段加入角度裁剪。用角度余弦把完整圆环切成轨道弧段，输出 arc mask 灰度图，观察完整圆盘如何变成 cosmic arcs。
- 第四阶段调矩阵预变换。分别做正圆、倾斜圆盘、拉伸唱片和魔法阵四种构图，记录矩阵预变换如何替代完整 3D 相机。
- 第五阶段复用和错开相位。让颜色和 arc mask 使用同一个相位，再故意错开相位，对比短代码图案整体感的变化。
- 第六阶段做迁移参数表。调整环数、角向重复数、时间相位和色相频率，观察唱片纹、宇宙轨道、魔法阵、UI 雷达四类效果的迁移范围。
- 第七阶段保留可复用公式。总结 ring attenuation + angular arc clipping 两个公式，并和真实吸积盘、轨道模型、粒子轨道区分。
- 第八阶段写授权和分类边界。未见明确许可时只作为个人学习公式；短码图案不包含真实星体、重力或物理轨道运动，归为 compact 2D orbital arcs。
- 增加原始 256 字符公式与可读改写的双栏。左侧保留 code-golf 版本，右侧展开变量名、循环层级和颜色累加，让读者学习压缩写法时仍能追踪真实算法。
- 做每个 loop index 的 ring contribution 热力图。按 `i` 单独输出亮度贡献，再叠加总图，展示细密圆盘并不是一个形状，而是几十层窄环叠加。
- 建角向 arc mask 相位检查器。分别显示 `ceil(i*.1)`、时间速度、弧段 mask 和 cos palette，解释为什么短公式能产生错开的彩色轨道。
- 做矩阵预变换实验表。记录不同 `mat2` 如何改变圆盘倾斜、偏心率和构图用途，把同一公式迁移到 UI 雷达、魔法阵、唱片纹和抽象宇宙盘。
- 前端展示建议：压缩公式、可读变量、ring stack、arc mask、palette 和 final 六层要能一键切换，重点是教短码如何把二维公式压成丰富图案。

## 其他信息

### 可复用技巧

- 同心环可用 `abs(length(coord)*scale - index)` 做便宜衰减。
- 角度余弦裁剪能把完整 ring 变成分段 arc。
- 矩阵预变换比复杂相机更适合短码制造倾斜透视。
- 用同一个角度变量驱动遮罩和颜色，相位一致性会更强。

### 局限

- 未在源码中看到明确许可声明。
- 短码压缩牺牲了可读性和精细控制。
- 画面是抽象轨道盘，不包含真实星体或物理运动。

### 二次复查记录

Cosmic [256 Chars] 是“短码分段圆环盘”的典型样本。它没有 3D 相机、raymarch 或真实星体轨道，而是把屏幕坐标做一次矩阵倾斜变换后，用 30 层 ring attenuation 和角度裁剪构成彩色弧线。教学时应放在 compact 2D formula / orbital arcs。

坐标层非常短但有效：`p = (I-r*.6)*mat2(1,-1,2,2)` 同时做偏心、旋转和拉伸，让圆环看起来像倾斜的盘。循环中 `I = p/(r+r-p).y` 是一个压缩的透视式归一化，越靠近某些区域尺度越变形；`abs(length(I)*80.0-i)+40.0/r.y` 让每个 `i` 贡献一圈细环，并用分母控制亮度衰减。

弧线裁剪来自角度项：`a = atan(I.y,I.x)*ceil(i*.1)+iTime*sin(i*i)+i*i`。`ceil(i*.1)` 让不同层有不同角向重复数，`iTime*sin(i*i)` 让每层相位速度不同，`clamp(cos(a),0,.6)` 把完整环切成一段段 arc。颜色 `(cos(a-i+vec4(0,1,2,0))+1)` 与同一相位绑定，所以亮弧和色彩变化统一。

复用时它适合做宇宙 UI、唱片盘、魔法阵、抽象轨道背景。若需要真实轨道、星云、吸积盘或天体遮挡，需要引入深度、物体层级和物理/几何模型。源码未见明确许可证。

### 质量审计记录

审计结论：这篇应归入 compact 2D orbital arcs / code-golf disc。它没有 3D 几何和真实天体运动，彩色宇宙盘来自屏幕坐标矩阵变换、同心环衰减和角度余弦裁剪。

教学手册中建议把公式拆开：`mat2(1,-1,2,2)` 同时制造旋转和倾斜拉伸；`I=p/(r+r-p).y` 是压缩的透视式坐标归一化；`abs(length(I)*80-i)` 为每个迭代层生成一圈细环；`ceil(i*.1)` 改变角向重复数，`iTime*sin(i*i)` 给不同层不同速度；`clamp(cos(a),0,.6)` 把完整环切成 arc，`cos(a-i+vec4(0,1,2,0))+1` 给同相位颜色。

质量边界：源码来自 Xor 的 tweet/Twigl/<300 chars 系列，未见明确许可证。它适合抽象 UI、魔法阵、唱片盘、宇宙轨道背景；不能当真实轨道或吸积盘模型。
