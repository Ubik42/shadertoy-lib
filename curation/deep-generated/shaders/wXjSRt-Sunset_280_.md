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

## 二次复查记录

Sunset [280] 是 Xor 风格的“短码云带 raymarch”。它不是真实大气散射，也不是带太阳盘和地形的天空系统，而是用很少变量把水平云层、正弦湍流、多通道余弦调色和 tanh tonemap 压进一个 100 步循环。教学时应放在 code-golf atmospheric formula。

每步采样点 `p = z*normalize(vec3(I+I,0)-iResolution.xyy)`，本质是从屏幕像素构造一条固定相机射线。内层 `for(d=5.; d<2e2; d+=d)` 让 d 依次 5、10、20、40、80、160，用 `p += .6*sin(p.yzx*d - .2*t)/d` 添加多频正弦 turbulence。这里没有 noise 函数，正弦叠频就是短码替代噪声的手段。

距离/密度控制来自 `s=.3-abs(p.y)`。当采样点接近水平云带中心，`s` 为正，`z += .005 + s/4`；离开云带时使用 `max(s, -s*.2)` 让步长变化更平滑。颜色累积 `(cos(s/.07+p.x+.5*t-vec4(3,4,5,0))+1.5)*exp(s/.1)/d` 把云层深度、横向坐标和时间直接映射到 RGB 相位，除以步长让小步区域更亮。

最后 `O = tanh(O*O/4e8)` 是这类短码高亮累积的关键保险：允许循环里疯狂叠亮，再用 tanh 压回 0 到 1。复用时最值得保留的是水平带密度、正弦多频湍流和余弦调色；若要物理可信天空，应转向大气散射、云层密度积分或 HDR sun/sky 模型。源码未见明确许可证。

## 后续复查重点

- 教学书中和 Singularity [381] 放在短码公式章节，比较“主题暗示靠哪些变量完成”。
- 可补“step size controls density”的短码 raymarch 图解。
- 前端标签建议补 code-golf-sunset、sine-turbulence、formula-atmosphere。

## 质量审计记录

审计结论：这篇应归入 code-golf atmospheric formula / sine turbulence raymarch。它不是物理天空、真实云或地形日落，而是用极短代码把水平密度带、多频正弦扰动、余弦调色和 tanh tone mapping 组合成抽象夕阳。

教学手册中建议重点讲三个压缩技巧：内层 `for(d=5.; d<2e2; d+=d)` 用倍频正弦近似噪声；`s=.3-abs(p.y)` 让水平云带附近步长变小、累积变亮；`cos(s/.07+p.x+.5*t-vec4(3,4,5,0))` 用相位错开生成多通道色彩。最后 `tanh(O*O/4e8)` 允许前面积累很亮，再稳定压回显示范围。

质量边界：元信息说明它基于 Xor 的 tweet shader，未见明确许可证。教学中适合展开变量语义和短码取舍；工程上若需要可控天空，应改用明确的云密度、太阳/天空模型和 HDR 后期。
