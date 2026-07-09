# Just snow

```yaml
id: ldsGDn
name: Just snow
author: baldand
source_url: https://www.shadertoy.com/view/ldsGDn
local_folder: assets/love-top-1000/000114-ldsGDn-Just_snow
thumbnail: assets/love-top-1000/000114-ldsGDn-Just_snow/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_hash_parallax_snow_dof_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是黑底大量白色雪点，远处像星尘，近处有更大、更软的雪片。它没有地面、天空、月亮或场景物件，几乎只研究一件事：怎样在单个 fragment shader 里生成具有深度感、方向感和虚焦感的飘雪。

这个案例容易被误判成普通粒子噪声，但源码不是简单随机点。它用 50 层或 200 层屏幕空间 parallax layer，每层都有自己的缩放、偏移、随机雪片位置和风向。层数越靠后，坐标缩放越大，移动速度和大小也被重新调制；再通过 DoF 参数改变边缘宽度，让不同深度的雪片有清晰或模糊的差异。

它适合放在“2D 视差层与程序粒子”章节。与 `Snowy` 相比，`Snowy` 是完整雪景插画，这个 shader 更像专门拆出来的“多层降雪引擎”。

它没有外部媒体依赖。

## 代码理解

开头提供两套预设：

```glsl
#define LIGHT_SNOW

#ifdef LIGHT_SNOW
    #define LAYERS 50
    #define DEPTH .5
    #define WIDTH .3
    #define SPEED .6
#else
    #define LAYERS 200
    #define DEPTH .1
    #define WIDTH .8
    #define SPEED 1.5
#endif
```

`LIGHT_SNOW` 是默认轻雪模式，50 层已经足够密；关掉后是 200 层暴雪，成本明显提高。

屏幕坐标中直接加了鼠标位置，用于平移观察：

```glsl
vec2 uv = iMouse.xy / iResolution.xy
        + vec2(1., iResolution.y / iResolution.x) * fragCoord.xy / iResolution.xy;
```

主循环每次代表一个深度层：

```glsl
for (int i = 0; i < LAYERS; i++) {
    float fi = float(i);
    vec2 q = uv * (1. + fi * DEPTH);
```

`1. + fi*DEPTH` 是视差核心。深度层越大，同一屏幕范围内会重复更多格子，看起来雪片更小更远。随后它给每层加入风向和下落：

```glsl
q += vec2(q.y * (WIDTH * mod(fi * 7.238917, 1.) - WIDTH * .5),
          SPEED * iTime / (1. + fi * DEPTH * .03));
```

x 方向偏移依赖 `q.y` 和层编号随机数，形成斜风；y 方向随时间移动，并被深度衰减。这样不同层不会完全同速下落。

随机数不是调用噪声函数，而是用矩阵和 `fract` 从格子坐标构造：

```glsl
vec3 n = vec3(floor(q), 31.189 + fi);
vec3 m = floor(n) * .00001 + fract(n);
vec3 mp = (31415.9 + m) / fract(p * m);
vec3 r = fract(mp);
```

`floor(q)` 表示当前格子，`fi` 表示层。`r.xy` 决定雪片在格子里的随机位置，`r.x` 也参与亮度。

雪片形状来自局部坐标 `s` 和距离表达式：

```glsl
vec2 s = abs(mod(q, 1.) - .5 + .9 * r.xy - .45);
s += .01 * abs(2. * fract(10. * q.yx) - 1.);
float d = .6 * max(s.x - s.y, s.x + s.y) + max(s.x, s.y) - .01;
```

这不是圆形 SDF，而是偏菱形/星点的距离近似，再叠加一点细碎扰动，避免每片雪都是完美圆点。

DoF 控制在 `edge`：

```glsl
float dof = 5. * sin(iTime * .1);
float edge = .005 + .05 * min(.5 * abs(fi - 5. - dof), 1.);
acc += vec3(smoothstep(edge, -edge, d) * (r.x / (1. + .02 * fi * DEPTH)));
```

当某层接近焦平面 `fi ~= 5+dof`，`edge` 更小，边缘更锐；离焦层 `edge` 更大，smoothstep 过渡更宽，看起来更软更模糊。`1/(1+.02*fi*DEPTH)` 让远层亮度衰减。

## 重写简介

一个纯程序多层视差降雪 shader。它把屏幕切成许多随深度缩放的格子层，每层用 hash 在格子内放置随机雪片，再用层编号控制风向、下落速度、大小、亮度和虚焦程度。视觉上看似简单白点，技术上是一个完整的 2D parallax particle field。

在学习地图里，它是“无 buffer 粒子场”的重要案例。它说明片元 shader 可以不存粒子状态，而是通过时间、格子 id 和层编号即时重建每个雪片。

## 教学拆解

建议按六步读：

1. 先比较 `LIGHT_SNOW` 和 `BLIZZARD` 参数，理解层数、深度、风宽和速度的作用。
2. 再看 `q = uv*(1+fi*DEPTH)`，这是空间深度感的核心。
3. 再看 `q += ...` 的风向和下落，理解不同层如何错速运动。
4. 再看基于 `floor(q)` 和 `fi` 的 hash，理解雪片为什么固定在格子里而不是每帧跳动。
5. 再看 `d` 的形状表达式，理解雪片不是贴图，而是局部距离函数。
6. 最后看 `edge`，理解 DoF 不是后处理，而是直接改变每层雪片边缘。

练习时可以把 `LAYERS` 改成 1，只看一层格子雪片；再逐步增加到 10、50。也可以把 `edge` 固定成 `.005`，观察失去景深后画面如何变得扁平。

## 可复用技巧

- 用深度层循环即时生成粒子，可以避免 buffer 和状态管理。
- `uv*(1+depth)` 是非常直接的 2D 视差层写法。
- hash 输入应包含格子 id 和层 id，才能让不同层的粒子稳定且互不重复。
- DoF 可以通过改变 SDF 边缘宽度实现，不一定需要屏幕后处理。
- 同一框架可改成雨、灰尘、火星、星空、飞絮等屏幕空间粒子。

## 局限

- 50 层到 200 层循环对低端设备并不便宜，尤其在高分辨率下。
- 粒子没有碰撞、遮挡或真实透视，只是屏幕空间视差。
- 雪片亮度直接加成，密度高时容易爆白。
- 鼠标只是平移采样空间，不是真正相机绕场景运动。

## 二次复查记录

### 学习定位

这个 shader 应该放在“屏幕空间视差粒子 / 程序降雪层”这一类。它不是普通噪声白点，而是用 50 层或 200 层 parallax layer 即时重建雪片位置、运动、风向和景深，不需要 buffer 存粒子状态。

### 源码确认

默认 `LIGHT_SNOW` 下 `LAYERS=50`、`DEPTH=.5`、`WIDTH=.3`、`SPEED=.6`；关闭后是 200 层暴雪。每层循环里 `q = uv*(1.+fi*DEPTH)` 是深度缩放核心，层越远格子越密。随后 `q += vec2(q.y*(WIDTH*mod(fi*7.238917,1.)-WIDTH*.5), SPEED*iTime/(1.+fi*DEPTH*.03))` 加入斜风和下落速度。

随机雪片由 `floor(q)` 和层号 `fi` 经矩阵 hash 得到，`r.xy` 决定格内位置。形状不是圆，而是 `d = .6*max(s.x-s.y,s.x+s.y)+max(s.x,s.y)-.01` 的菱形/雪点距离。`edge = .005 + .05*min(.5*abs(fi-5.-dof),1.)` 根据焦平面改变 smoothstep 宽度，直接在粒子层实现 DoF。

### 和相邻案例的区别

它和完整雪景 shader 的区别是完全专注粒子场；和真实 GPU 粒子系统不同，它没有状态更新，只靠时间和 hash 重建。它适合学习“无状态粒子”的 shader 写法。

### 学习建议

读它时先把 `LAYERS` 设成 1，看单层格子粒子；再恢复 50 层。复用到雨、飞尘、火星时，保留层循环和 hash 结构，替换形状距离、风向和颜色衰减即可。

## 质量审计记录

- 分类确认：当前在 `composition.style-illustration` 下可用，但教学书里应更精确归到“屏幕空间视差粒子 / 无状态降雪”。它不是完整雪景插画。
- 技术可信度：现有分析准确说明了 50/200 层预设、层深度缩放、hash 稳定粒子、斜风、雪片距离函数和层内 DoF。需要强调这是屏幕空间视差，不包含真实遮挡、碰撞或透视粒子系统。
- 学习价值：适合作为无 buffer 粒子场代表案例。读者可以学习如何用层编号、格子 id 和时间即时重建粒子，而不维护任何粒子状态。
- 对照关系：可和完整雪景、星空、雨线、GPU buffer 粒子对照。它的独特点是用纯片元循环制造深度、风向和虚焦，而不是靠场景几何。
