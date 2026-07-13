# sin_wave

```yaml
id: tsKSzR
name: sin_wave
author: skaplun
source_url: https://www.shadertoy.com/view/tsKSzR
local_folder: assets/love-top-1000/000162-tsKSzR-sin_wave
render_sample: artifacts/render-samples/tsKSzR-sin_wave.png
deep_status: reviewed_visual_and_code
```

## 简介

一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。

## 视觉理解

截图是黑底白线的正弦波高度场。多条沿深度方向重复的线段组成一个起伏曲面，像用切片线框观察一张随时间摆动的波面。

## 代码理解与教学拆解

### Pass 与数据流

两 pass，但 Common 主要是共享结构体和相机工具：`rayDirection`、`viewMatrix`、`calcLookAtMatrix` 负责从相机位置和目标点生成射线。

| Pass | 源码 | 输入 | 输出 | 教学作用 |
|---|---|---|---|---|
| Common | `common.glsl` | 无纹理输入 | 相机射线和 look-at 矩阵工具 | 把屏幕像素变成世界空间 ray。 |
| Image | `image.glsl` | `iTime`、`iResolution` | 黑白线框高度场 | 定义高度函数、切片距离场、保守 raymarch 和亮度。 |

这篇的读法应从 `heightAtPos -> world -> march -> color` 顺着走：先有一个可独立画成 2D 图的高度函数，再用 z 方向薄切片把连续曲面变成线框，最后用保守步进找到白线。Common 的相机工具是通用基础，不是本例的算法核心。

### 核心函数与带注释代码

Image pass 的核心是 `heightAtPos(p)`。它先计算 `p.x + sin(p.z*.5+iTime)*3`，并 clamp 到 `[-PI, PI]`，再取 cos 映射到 0..1，随后 `pow(abs(val),4)` 强化峰谷，最后乘以 `sin(p.z*.5+iTime)*3` 得到沿 z 方向变化的高度。

```glsl
float heightAtPos(vec3 p){
    float phase = p.x + sin(p.z*.5+iTime) * 3.;
    float val = cos(clamp(phase, -PI, PI)) * .5 + .5;
    return pow(abs(val), 4.) * sin(p.z*.5+iTime) * 3.;
}
```

`phase` 让 x 方向的波形随 z/time 横向偏移；`pow(abs(val), 4.)` 把普通余弦波压成更尖的脊线；最后一项让整体高度沿 z 起伏。把 `pow` 指数降到 1，会得到更圆滑的连续波面；把最后的 `sin` 去掉，则高度不再沿深度方向翻动。

`world(p)` 把这个高度函数转成距离场式的线框切片。它设定 z 方向 spacing 为 `.2`，通过 `mod(mp.z, spacing)-spacing*.5` 取得当前切片内偏移 `v`，再用两次 `opSubtraction` 把一个薄 z 条带和高度面组合起来，留下接近波面高度的细线。

```glsl
float world(vec3 p){
    float spacing = .2;
    float v = mod(p.z, spacing) - spacing * .5;
    float surface = -p.y + heightAtPos(p);      // 离高度面的符号距离近似
    float stripe = opSubtraction(v + .001, v - .001); // z 方向薄条带
    return opSubtraction(surface, stripe);      // 高度面 ∩ 薄条带
}
```

这里不是严格 SDF。`surface` 只表示“像素点在高度面上方还是下方”，`stripe` 只限制 z 向线宽，组合后更像一个可 march 的 mask。线宽从 `.001` 加大时，白线变粗也更不容易漏检；spacing 加大时，深度方向切片减少，曲面读起来更稀疏。

`march` 最多 128 步，每步前进 `hit*.25`，阈值 `.001`。因为距离场不是严格 SDF，步长保守缩小。`color` 根据当前位置 y 与 `heightAtPos(pos)-.05` 的距离给白色，离波面越近越亮。

```glsl
for(int i=0; i<MAX_MARCHING_STEPS; i++){
    float hit = world(eye + marchingDirection * t);
    if(hit < .001) return t;
    t += hit * .25; // 非严格 SDF，用 1/4 步长换稳定
}
```

如果把 `.25` 改成 `1.0`，大步进会更快，但细切片容易被跨过去；如果把阈值调大，线更容易命中但厚度和闪烁也会增加。

### 教学拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：2D 形状函数、mask 与抗锯齿、SDF 基元、布尔组合与 Raymarching。难度 2，定位：教程样本。

学习说明：

一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。

学习要点：
- 这篇是数学函数可视化：把一个随 z/time 变化的正弦高度函数转成三维线框切片。
- 高度面本身是连续曲面，周期 z 条带把它切成一排可读的白线，适合教学展示。
- `world` 不是严格距离场，所以 march 步长要乘小于 1 的安全系数，避免穿过细线。
- 单色线框不需要复杂光照；像素离目标高度面的距离就足以决定亮度。
- Common 里的相机工具是附带价值，主要学习目标仍是高度函数、切片和保守 raymarch。

练习方向：
- 第一阶段在 2D 中研究函数本身。把 `heightAtPos(x,z)` 画成灰度高度图和等高线，逐项打开相位偏移、`cos`、`pow(abs(val),4)`、z 调制和 time 调制，记录峰谷变尖、频率变化和动画推进分别来自哪一项。
- 第二阶段把函数提升到 3D。先渲染完整连续高度面，用简单颜色显示高度和法线；再加入 z 方向周期薄切片，只保留贴近波面的白线。通过同一相机下的连续面/切片线框对照，理解线框可视化为什么更适合展示数学波形。
- 第三阶段专门调 raymarch 稳定性。调整切片间距、线宽、命中阈值、最大步数和 `hit*.25` 步长系数，观察细线漏检、闪烁、变粗和性能变化。重点写清 `world` 不是严格 SDF，所以保守步进是稳定性策略。
- 第四阶段替换高度函数。把正弦换成噪声高度、圆形波、多波源叠加、脉冲波或衰减涟漪，检查“高度函数 + 薄切片 + 保守 raymarch”的结构是否仍能复用。这个练习能把它从单个 sin demo 变成函数可视化模板。
- 第五阶段拆相机和场函数。把 `rayDirection`、`viewMatrix`、`calcLookAtMatrix`、`heightAtPos`、`world` 分成独立块，分别做最小示例和注释。学习时把相机工具作为通用基础，把高度场切片作为本例核心，不要混在一起理解。
- 第六阶段做教学展示版。提供四个调试模式：2D 高度图、连续 3D 曲面、切片线框、步进次数热力图；再加一个函数选择开关。最终成果应服务“数学函数如何变成空间图像”这条学习线，而不是追求复杂材质或光照。
- 增加高度函数分解面板。逐项显示相位偏移、`cos` 波形、`pow(abs(val),4)` 峰谷强化、z 调制和 time 调制，说明最终波面不是单一 `sin`。
- 做切片构造 stepper。连续高度面、z 周期条带、薄线相交、白色线框四步可开关，解释 `world` 如何把曲面切成深度方向线列。
- 建保守 raymarch 诊断。显示 hit 值、`hit*.25` 步长、最大步数、命中阈值、漏检区域和步数热力图，强调非严格 SDF 的稳定策略。
- 做函数替换实验板。正弦、圆形波、多波源、噪声高度、脉冲波共享相同切片/相机结构，训练“函数可视化模板”的迁移。
- 前端展示建议：提供 height-function graph、slice-wire stepper、raymarch heatmap、function presets、camera-block notes 和“数学可视化非材质场景”提示。

## 其他信息

### 可复用技巧

- 高度函数可以通过薄切片距离场转成 3D 线框，适合做教学和可视化。
- 非严格 SDF 的场景可以用小于 1 的步长系数保守 march。
- 单色线框不需要复杂光照，距离到目标曲面本身就能作为亮度。

### 局限

- 视觉表达很克制，几乎没有材质和阴影信息。
- `world` 不是精确距离场，步数和步长对稳定性比较敏感。

### 二次复查记录

这条应放进“函数可视化：高度场、薄切片和保守 raymarch”章节。它的核心不是材质或光照，而是把 `heightAtPos(p)` 定义的正弦高度函数变成可观察的三维线框。`p.x` 与随 z/time 变化的相位一起进入 cos，再通过 `pow(abs(val),4)` 强化峰谷。

`world(p)` 用 z 方向 `spacing=.2` 的周期条带切片高度面：`mod(mp.z, spacing)-spacing*.5` 得到当前条带偏移，两个 `opSubtraction` 把高度面和薄 z 线段相交，只留下贴近波面的白线。因为这个场不是严格 SDF，`march` 每步只走 `hit*.25`，用保守步长换稳定性。

教学上它适合做“如何把数学函数变成空间可视化”的简单案例。Common 中的 `rayDirection/viewMatrix/calcLookAtMatrix` 给出标准相机工具，Image pass 则几乎只保留高度函数、切片和亮度判断，方便学习者专注于场函数本身。

### 质量审计记录

审计结论：这是一个数学函数可视化教程型 shader，源码没有明确统一许可证。它的价值是把简单正弦高度函数转成三维线框切片，适合放在 heightfield/tracing 入门前置位置。

教学拆解应先单独绘制 `heightAtPos` 的连续曲面，再讲 `world` 如何用 z 方向周期薄条带与高度面相交，留下线框。`march` 使用 `hit*.25` 是因为该场不是严格 SDF，保守步进比速度更重要。

质量边界：几乎没有材质、阴影或场景叙事，重点是可视化方法。手册中应把 Common 的相机工具作为附带知识，不要让读者误以为它是复杂 raymarch 场景。
