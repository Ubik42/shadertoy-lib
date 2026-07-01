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
