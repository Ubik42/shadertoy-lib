# Sunset [280]

```yaml
id: wXjSRt
name: Sunset [280]
author: Xor
source_url: https://www.shadertoy.com/view/wXjSRt
local_folder: assets/love-top-1000/000239-wXjSRt-Sunset_280_
render_sample: artifacts/render-samples/wXjSRt-Sunset_280_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条横向日落云带：中间亮橙/白色地平线，两侧和上下有蓝青、金黄、红紫的流体状云纹。画面像压缩代码生成的抽象夕阳，而不是几何场景。

## 代码理解

这是 Xor 的 280 字符风格展开版。`mainImage` 做 100 步 raymarch，每步用屏幕方向得到采样点 `p`，再在小循环里用多频 `sin(p.yzx*d - .2*t)/d` 做 turbulence。距离项由 `s=.3-abs(p.y)` 控制：接近水平云带时步长变小，因此积累更多颜色。

颜色直接用 `cos(s/.07+p.x+.5*t-vec4(3,4,5,0))` 生成相位错开的 RGB，并用 `exp(s/.1)/d` 按云深和步距增亮。最后 `tanh(O*O/4e8)` 做强压缩 tonemap，得到高亮但不过曝的夕阳带。

## 重写简介

一个极短代码的日落云带 raymarch shader。它用水平带状距离场控制步长，在每步对采样点施加正弦 turbulence，并把云层深度、横向位置和时间相位映射成蓝橙色高亮，形成发光的抽象日落。

## 可复用技巧

- 通过让目标区域步长变小，可以在短 raymarch 中自然增加局部密度。
- 多频正弦扰动是短码 shader 替代噪声函数的常见办法。
- `cos(vec4 phase)` 能用极少代码得到多通道调色。
- `tanh` tonemap 很适合压缩高亮累积。

## 局限

- 未在源码中看到明确许可声明。
- 代码为短码艺术，语义和参数都高度压缩。
- 效果是抽象云带，不提供真实天空/地形模型。
