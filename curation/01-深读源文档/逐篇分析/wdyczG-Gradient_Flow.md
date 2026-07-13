# Gradient Flow

```yaml
id: wdyczG
name: Gradient Flow
author: hahnzhu
source_url: https://www.shadertoy.com/view/wdyczG
local_folder: assets/love-top-1000/000125-wdyczG-Gradient_Flow
thumbnail: assets/love-top-1000/000125-wdyczG-Gradient_Flow/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_gradient_mesh_wave_warp_deep
```

## 简介

Gradient Flow 是一个纯 2D mesh gradient / wave warp shader。它用 gradient noise 决定整张 uv 场的旋转，再用两组正弦波轻微扭曲坐标，最后混合两层线性渐变，生成柔和的蓝粉米色流动背景。它的学习价值在于展示很多 UI/海报式动态背景并不需要复杂模拟，只要把“坐标变形”和“分层渐变”组织好。

## 视觉理解

画面是柔和的蓝、粉、米黄色渐变流动背景，像移动端海报里的 mesh gradient。它没有真实水面、海浪或三维体积；主体是 2D 渐变层经过噪声旋转和正弦波扭曲后的抽象流场。

这个案例适合学习“极简 procedural gradient background”。它用很少代码把两个线性渐变层混合，再对 uv 做 noise rotation 和 wave warp，得到流动、柔软、不规则的色块过渡。

原始标签包括：distortion, flow。

原始描述线索：random background with noise rotation / mesh warp / wave warp

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部纹理。源码中使用 iq 风格 2D gradient noise，但不是为了生成可见噪声纹理，而是为了控制整张图的旋转角度。

- GLSL 行数：75
- GLSL 字节数：2075
- 主要函数名：`Rot`, `hash`, `mainImage`, `noise`
- 关键技术：2D gradient noise、uv rotation、aspect-ratio correction、wave warp、layered linear gradients、mesh gradient composition

### 噪声旋转

屏幕坐标 `uv` 先转到中心坐标 `tuv -= .5`。然后：

- `degree = noise(vec2(iTime*.1, tuv.x*tuv.y))`
- `tuv *= Rot(radians((degree-.5)*720.+180.))`

噪声值控制旋转角。`tuv.y` 在旋转前后用 aspect ratio 纠正，避免宽屏下旋转变成椭圆拉伸。这一步让原本规则的线性渐变方向随时间和位置缓慢变化。

### wave warp

旋转后，代码再叠加两项正弦扭曲：

- `tuv.x += sin(tuv.y*frequency+speed)/amplitude`
- `tuv.y += sin(tuv.x*frequency*1.5+speed)/(amplitude*.5)`

这是一种 mesh/wave warp：x 受 y 驱动，y 又受新 x 驱动，产生轻微流动感。amplitude=30，幅度不大，所以画面保持柔和而不是强烈扭曲。

### 两层渐变混合

第一层从米黄色混到深蓝，第二层从粉红混到浅蓝。两层都使用旋转后的 x 坐标作为 mix 参数：

- `layer1 = mix(colorYellow, colorDeepBlue, smoothstep(... x ...))`
- `layer2 = mix(colorRed, colorBlue, smoothstep(... x ...))`

最后用 `tuv.y` 把两层再混合。结果是一个四种颜色互相流动的软渐变背景。

### 教学拆解

1. 建立中心化 uv，并做宽高比校正。
2. 用低频 noise 生成缓慢变化的旋转角。
3. 旋转 uv，让渐变方向不固定。
4. 用两个正弦项做轻微 mesh/wave warp。
5. 生成两层不同配色的线性渐变。
6. 用 y 坐标把两层渐变混合成柔和流场。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 1，定位：案例样本。

学习说明：

Gradient Flow 是一个纯 2D mesh gradient / wave warp shader。它用 gradient noise 决定整张 uv 场的旋转，再用两组正弦波轻微扭曲坐标，最后混合两层线性渐变，生成柔和的蓝粉米色流动背景。它的学习价值在于展示很多 UI/海报式动态背景并不需要复杂模拟，只要把“坐标变形”和“分层渐变”组织好。

学习要点：
- UI 背景类 shader 可以优先从 uv warp + gradient layer 设计。
- aspect correction 要包住旋转，否则宽屏会产生不受控拉伸。
- 波形扭曲幅度小，画面更像高级背景；幅度大则会变成水波/故障风格。
- 噪声不一定直接显示，也可以作为变换参数。

练习方向：
- 先固定 uv 不变，只做两层线性渐变混合，确认颜色和 `smoothstep` 过渡范围。这个阶段要把它当作 UI/海报背景设计，而不是流体模拟；颜色层次、过渡宽度和混合方向决定了最终画面的“高级背景感”。
- 加入中心化 uv 和宽高比校正，再旋转 uv，观察如果不做 aspect correction 会怎样被拉伸。宽屏下若直接旋转未校正坐标，渐变会被椭圆化或方向失真；把 aspect correction 放在旋转前后合适的位置，是可复用背景 shader 的基础工程细节。
- 用低频 gradient noise 控制旋转角，让噪声作为变换参数而不是直接显示出来。这里噪声不应该变成可见颗粒，而是缓慢改变整张 uv 场的方向和局部流向。这个思路适合很多产品界面背景：噪声控制运动，画面仍保持干净。
- 加入两组小幅 sine warp，使 x/y 互相扰动；分别测试小幅背景感和大幅水波/故障感。小幅 warp 会让渐变像缓慢流动的丝绸或 mesh gradient，大幅 warp 会迅速变成水波、热扰动或 glitch。记录幅度阈值有助于后续做主题参数。
- 将颜色、旋转速度、frequency、amplitude 参数化，并补一层轻微 dither 处理渐变 banding。UI 背景最容易出现色带，尤其在暗部和低饱和渐变中；轻微 dither 可以提升观感，但要控制强度，避免破坏柔和质感。
- 在设计文档中把它归为 UI mesh-gradient 背景：没有法线、反射、折射或水体物理，颜色硬编码需要转成主题参数。复用时应沉淀为“渐变层 + 坐标微扰 + 低频噪声控制”的背景模板。

## 其他信息

### 可复用技巧

- UI 背景类 shader 可以优先从 uv warp + gradient layer 设计。
- aspect correction 要包住旋转，否则宽屏会产生不受控拉伸。
- 波形扭曲幅度小，画面更像高级背景；幅度大则会变成水波/故障风格。
- 噪声不一定直接显示，也可以作为变换参数。

### 局限

- 它不是水体模拟，没有法线、反射、折射或体积。
- 没有抗 banding/dither，低色深输出可能出现渐变条带。
- 所有颜色硬编码，作为设计系统背景时需要参数化。
- 动态结构较简单，长时间观看会暴露周期性波动。

### 二次复查记录

### 学习定位

这个案例适合放在“2D 图形背景与 UI shader”。它的重点是 mesh gradient 的组织方法：用低频噪声控制整体旋转，用正弦微扰坐标，再把两层线性渐变柔和混合，得到适合界面/海报背景的动态色场。

### 源码确认

源码很短：`noise` 提供随机梯度噪声，`degree = noise(vec2(iTime*.1, tuv.x*tuv.y))` 控制旋转角，`Rot` 作用在中心化 uv 上。随后用 `frequency=5`、`amplitude=30` 的两组 sine warp 修改 `tuv.x/y`，再用 `colorYellow`、`colorDeepBlue`、红蓝组合生成 `layer1` / `layer2`，最后按 `tuv.y` 混合。

### 和相邻案例的区别

它和 liquid warp 都属于 2D 坐标变形，但这里变形很轻，服务于渐变设计；liquid warp 则用多层 fbm 递归扭曲制造纹理复杂度。它也不同于水体 shader，没有法线、反射、折射或物理波传播。

### 学习建议

学习时先固定 `degree`，只看渐变层；再打开 sine warp，观察背景如何从静态渐变变成流动 mesh。工程化时应把颜色、旋转速度、波形幅度参数化，并加入轻微 dither 处理低色深 banding。

### 质量审计记录

审计结论：这是轻量 UI/海报式 mesh gradient 背景案例，应放在 foundation.hash-random-noise / gradient background warp 节点。它不是水体或流体，而是用低频噪声旋转、正弦坐标微扰和两层线性渐变做柔和动态色场。

教学拆解应按背景设计流程讲：中心化 uv 后做宽高比校正，用 `noise(vec2(iTime*.1,tuv.x*tuv.y))` 生成缓慢变化的旋转角；旋转后用两组小幅 sine warp 让 x/y 互相影响；最后用旋转后的坐标生成米黄-深蓝与粉红-浅蓝两层渐变，再按 y 混合。噪声在这里不直接显示，而是作为变换参数，这是 UI shader 很常见的用法。

质量边界：没有 dither、颜色硬编码、长时间会看到周期波动。手册中应把它和 liquid warp 对照：本条服务柔和设计背景，后者服务高复杂纹理。
