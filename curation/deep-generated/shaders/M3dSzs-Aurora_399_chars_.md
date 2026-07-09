# Aurora [399 chars]

```yaml
id: M3dSzs
name: Aurora [399 chars]
author: kishimisu
source_url: https://www.shadertoy.com/view/M3dSzs
local_folder: assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_
thumbnail: assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_aurora_blue_noise_cc_by_nc_sa
draft_source: curation/generated/shaders/M3dSzs-Aurora_399_chars_.md
```

## 视觉判断

画面是强中心光源向四周发散的彩色极光/棱镜光束：中心近白，外围是蓝、橙、紫等光带，带有轻微随机颗粒和体积光感。它是极短代码的视觉实验，重点是 raymarch 近似体积光和 blue noise 抖动。

原始标签包括：raymarching, light, volumetric, prism, rainbow, neon, godray。原始描述说明作者在尝试用 blue noise 和 raymarching 近似 volumetric lights。源码内写明 CC BY-NC-SA 4.0。

## 代码理解

这是单 Image pass，`iChannel3` 是 blue noise 纹理：`_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png`。源码刻意压缩成 399 字符风格，所有逻辑都在 `mainImage()` 中。

主循环执行 44 次。每步用当前距离 `R` 生成射线点 `p = R * normalize(vec3(F+F-A.xy, A.y))`，将 `p.z` 前移并按距离归一化，再对 `p.xz` 做随时间旋转。步进量 `o` 取 `min(r - .3, texture(iChannel3, F/1024.).r*.1) + .1`，blue noise 给步进和光束边缘提供抖动。

颜色累积来自三部分：`1/(.4+o)` 控制近亮远暗，三角函数组合的 `smoothstep()` 形成条带状体积结构，`1. + cos(R*3. + vec4(0,1,2,0))` 生成彩虹相位。`smoothstep(5., 0., r)` 把远处渐隐，最终得到中心爆发式光束。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture `_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |

## 重写简介

一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。

## 可复用技巧

- Blue noise 可直接参与步进扰动，减少短循环体积光的条带感。
- 彩色光束可用距离相位 `cos(R*freq + channelPhase)` 生成，不一定需要调色板纹理。
- 代码 golf 风格适合展示紧凑思路，但改写时建议先拆出 ray setup、step、density 和 color。

## 局限

- 源码高度压缩，变量语义不明显，不适合作为教学模板直接复制。
- 体积光是视觉近似，没有真实散射、遮挡体或能量守恒。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

## 后续复查重点

- 前端主题补充 `blue-noise`, `godray`, `code-golf`, `cc-by-nc-sa`。
- 与其它 volumetric light 和 aurora 条目建立交叉引用。
- 可补一版去 golf 的伪代码，方便 AI 生成时引用。

## 二次复查记录

这条应放在“短代码体积光与 blue-noise 抖动”的章节。主循环只有 44 步，但每步都构造一个朝向中心的采样点 `p = R*normalize(...)`，推进距离 `R += o`，再用三角函数、半径衰减和彩色相位累积光。它不是真实极光模拟，而是短循环 godray/prism 视觉公式。

`iChannel3` 的 blue noise 是关键依赖。步进量 `o = min(r-.3, texture(iChannel3,F/1024.).r*.1)+.1` 把蓝噪声引入采样距离，能在短步数下打散体积条带和边缘硬感。对 code-golf 体积 shader 来说，这比增加大量步数更划算。

颜色由 `1.+cos(R*3.+vec4(0,1,2,0))` 做相位分离，`smoothstep(5.,0.,r)` 控制远处消失，中心则靠 `1/(.4+o)` 类项积亮。教学建议先还原为 ray setup、step jitter、density mask、phase color 四段，再讨论如何用 blue noise 优化低步数体积光。源码为 CC BY-NC-SA 4.0。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/M3dSzs-Aurora_399_chars_.md`
- Local folder: `assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_`
- Thumbnail: `assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_/thumbnail.jpg`

## 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的短代码体积光/极光案例，应放在 composition.performance-codegolf / compact volumetric light 节点。它不是物理极光或真实体积散射，而是低步数 raymarch、blue-noise 抖动和相位调色的紧凑视觉公式。

教学拆解应先去 golf：主循环约 44 步，按屏幕中心构造采样 ray，`R` 累积前进距离，`o` 同时受半径和 blue-noise texture 控制以打散条带；density 由三角函数与 `smoothstep` 组织，颜色用 `cos(R*3.+channelPhase)` 做彩虹相位，中心亮度由 `1/(.4+o)` 积累。这样可把 399 字代码拆成 ray setup、jittered step、density mask、phase color 四段。

质量边界：强依赖 blue-noise 输入和高压缩变量语义，直接复制不利于教学。手册中应提供展开伪代码，并保留非商业相同方式共享授权约束。
