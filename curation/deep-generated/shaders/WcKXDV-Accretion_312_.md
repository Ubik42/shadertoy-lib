# Accretion [312]

```yaml
id: WcKXDV
name: Accretion [312]
author: Xor
source_url: https://www.shadertoy.com/view/WcKXDV
local_folder: assets/love-top-1000/000237-WcKXDV-Accretion_312_
render_sample: artifacts/render-samples/WcKXDV-Accretion_312_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑洞/吸积盘式发光环：中心是深黑圆洞，周围有白蓝高亮环和左右两侧彩色扭曲的能量流。它是短码风格的抽象吸积盘，而不是物理黑洞模拟。

## 代码理解

`mainImage` 只有 20 步主循环。每步从屏幕方向得到采样点 `p`，再把它转成极坐标空间：角度、深度和半径偏移共同组成新的 `p`。内部 7 次 turbulence 循环把 `sin(p.yzx*d+iTime+.3*i)/d` 加到 `p`，这里把主 raymarch 迭代号 `i` 加入扰动相位，作者称这是产生折射感的关键。

距离项 `length(vec4(.4*cos(p)-.4, p.z))` 把三通道余弦波和 z 组合成管状/环状场，颜色用 `cos(p.x+i*.4+z+vec4(...))` 按角度、步数和深度调色。最终 `tanh(O*O/4e2)` 压缩亮度。

## 重写简介

一个 312 字符短码风格的吸积盘 shader。它在 raymarch 中把采样点转到极坐标环空间，再把迭代号混入正弦 turbulence，制造类似折射和流体扭曲的彩色发光环。

## 可复用技巧

- 极坐标变换是短码吸积盘/旋涡类效果的核心。
- 把 raymarch 迭代号混入扰动相位，可以制造随深度变化的折射感。
- 余弦向量距离场能用很少代码生成亮环和条纹。
- 短码 shader 仍然值得记录具体公式，否则只剩视觉标签。

## 局限

- 未在源码中看到明确许可声明。
- 这是艺术化短码效果，不是物理准确吸积盘。
- 参数高度压缩，微小改动可能显著改变画面。

## 二次复查记录

Accretion [312] 是“短码吸积盘/折射环”的公式样本。它不做光线弯曲、黑洞物理或真实体积盘，而是在 20 步循环中把采样点压成极坐标环空间，再让迭代号参与 turbulence 相位，制造沿深度变化的折射错觉。教学时应和 Singularity、Sunset、Cosmic 这类 code-golf atmospheric/space formula 放在一起。

每步的 `p = z*normalize(vec3(I+I,0)-iResolution.xyx)+.1` 先从像素方向取样，然后 `p = vec3(atan(p.y/.2,p.x)*2., p.z/3., length(p.xy)-5.-z*.2)` 把世界点变成角度、压缩深度和半径偏移。这里的 `length(p.xy)-5.-z*.2` 是吸积盘环带/深度偏移的骨架，`atan` 提供沿环的相位。

内层 7 次 `p += sin(p.yzx*d+iTime+.3*i)/d` 是整条的亮点：`i` 是外层 raymarch 迭代号，被加入扰动相位后，不同深度的正弦噪声错位，视觉上像折射或流体扭曲。距离 `length(vec4(.4*cos(p)-.4, p.z))` 把三通道余弦波和 z 组合成环状亮场，颜色 `cos(p.x+i*.4+z+vec4(6,1,2,0))` 又用角度、迭代和深度调色。

复用时不要追求物理解释，应提取三个公式思路：极坐标环空间、深度相关 turbulence、tanh 高亮压缩。若要真实黑洞吸积盘，需要完全不同的光线弯曲、盘密度、温度和相机模型。源码未见明确许可证。

## 后续复查重点

- 教学书中建立“公式吸积盘 vs 物理吸积盘”的对照小节。
- 可补“把迭代号加入 turbulence 为何产生折射感”的文字示意。
- 前端标签建议补 code-golf-accretion、polar-ring-formula、iteration-phase-refraction。
## 质量审计记录

审计结论：这篇应归入 code-golf accretion / polar ring formula，而不是物理黑洞或真实吸积盘。画面中的黑洞感来自极坐标环空间、深度错相 turbulence 和高亮压缩，不包含引力透镜、温度盘或相对论红移。

教学手册中建议拆成三步：先用 `atan(p.y/.2,p.x)` 与 `length(p.xy)-5.-z*.2` 把采样点变成环带坐标；再把外层 raymarch 迭代号 `i` 加入 `sin(p.yzx*d+iTime+.3*i)`，让不同深度的扰动相位错开，形成类似折射的扭曲；最后用 `length(vec4(.4*cos(p)-.4,p.z))` 作为亮环距离，并用 `cos(p.x+i*.4+z+...)` 调色。它适合放在“短码如何用变量复用制造空间错觉”的章节。

质量边界：源码来自 Xor/Twigl 链接，未见明确许可证。它的学习价值在公式结构，不应与 Kerr-Newman Black Hole 这类物理模拟混在同一个难度层级。
