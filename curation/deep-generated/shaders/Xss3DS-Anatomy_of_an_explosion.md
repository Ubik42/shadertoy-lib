# Anatomy of an explosion

```yaml
id: Xss3DS
name: Anatomy of an explosion
author: huwb
source_url: https://www.shadertoy.com/view/Xss3DS
local_folder: assets/love-top-1000/000115-Xss3DS-Anatomy_of_an_explosion
thumbnail: assets/love-top-1000/000115-Xss3DS-Anatomy_of_an_explosion/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volume_explosion_bounding_sphere_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一团悬浮在黑色背景中的柔软爆炸云，中心偏橙红，外部发黄发白，边缘羽化成烟雾。它不像 `pyroclastic explosion` 那样有硬表面和黑灰块，而是更接近体积云：半透明密度在一个球形边界内累积，颜色随半径和密度变化。

这个 shader 的教学意味很强，名字也叫 Anatomy。它把体积爆炸拆成清晰部件：包围球求交、噪声密度函数、半径衰减、颜色函数、前向 alpha 合成、空处加大步长。它适合用来学体积渲染的入门结构。

它适合放在“体积爆炸基础：包围体与密度积分”章节。相比更炫的火焰 shader，它更容易读懂，尤其适合理解 raymarch 为什么先和包围球相交。

依赖输入：`iChannel0` 是噪声纹理，用于 3D LUT noise 和起始点 dithering。

## 代码理解

爆炸体被限制在一个包围球中：

```glsl
expRadius = 1.75;
expCenter = vec3(0., expRadius, 0.);
float boundingSphereInter = iSphere(cameraPos, rayDir, vec4(expCenter, expRadius));
```

只有射线命中包围球时才进入 `raymarch`。这很重要：体积渲染如果从相机一路采样，会浪费大量空空间；包围球让采样直接从爆炸前表面开始。

`noise(vec3 x)` 使用纹理 LUT 实现 3D noise。`densityFn` 是核心密度函数。它先根据半径和鼠标 y 构造一个径向 ramp：

```glsl
float den = -0.1 - 1.5*r*(4.*mouseY+.5);
```

半径越大，基础密度越低。然后叠加 5 层 noise：

```glsl
vec3 q = p - dir*t; f  = 0.50000*noise(q);
q = q*2.02 - dir*t; f += 0.25000*noise(q);
...
rawDens = den + 4.0*f;
```

`rawDens` 是未截断密度，既用于判断哪里是空处，也用于最终 clamp。`den=clamp(rawDens,0,1)` 后，再乘一个边界羽化：

```glsl
den *= 1. - smoothstep(0.8, 1., r/expRadius);
```

这避免体积在包围球边界处被硬切掉。

颜色在 `computeColour(density,radius)` 中计算。先根据 density 在亮白烟和暗红烟之间混合，再根据 radius 在火焰底色和烟灰顶色之间混合：

```glsl
vec3 result = mix(1.1*vec3(1.0,0.9,0.8), vec3(0.4,0.15,0.1), density);
vec3 colBottom = 3.1*vec3(1.0,0.5,0.05);
vec3 colTop = 2.*vec3(0.48,0.53,0.5);
result *= mix(colBottom, colTop, min((radius+.5)/1.7, 1.0));
```

因此中心/低半径区域更像热爆炸，外部更像烟雾。

`raymarch` 固定基础步长 `0.075`，但起点加了噪声抖动：

```glsl
pos = rayo + rayd * (expInter + step*texture(iChannel0, fragCoord.xy/iChannelResolution[0].x).x);
```

这能打散采样层状条纹。每步计算密度、颜色和 alpha，然后前向合成：

```glsl
col.a *= 0.6;
col.rgb *= col.a;
sum = sum + col*(1.0 - sum.a);
```

如果当前位置是负密度/空处，步长会变大：

```glsl
float stepMult = 1. + 2.5*(1.-clamp(rawDens+1.,0.,1.));
pos += rayd * step * stepMult;
```

这相当于用密度函数做粗略距离场，在空处快速穿过，在有烟火的地方正常采样。最后输出前做 smoothstep 曲线，增加对比。

## 重写简介

一个体积爆炸入门 shader。它先用包围球裁剪射线，只在爆炸体内部采样；密度函数由径向衰减加多层 3D 噪声组成，并在球边界羽化；颜色根据密度和半径在白热、橙红和灰烟之间变化；raymarch 使用噪声起点抖动、前向 alpha 合成，并在负密度空处加大步长。结果是一团柔软的半透明爆炸云。

在学习地图里，它是理解体积爆炸结构的基础案例。它的写法比高复杂度火焰更直白，适合作为体积章节的第一批阅读材料。

## 教学拆解

建议按六步读：

1. 先读 `iSphere`。包围球决定哪些像素需要体积采样。
2. 再读 `densityFn` 的径向 ramp。爆炸体先由半径控制大形。
3. 再读多层 noise。噪声让球体变成云状密度。
4. 再读边界羽化。避免包围球把体积硬切开。
5. 再读 `computeColour`。密度和半径共同控制火焰/烟雾颜色。
6. 最后读 `raymarch`。抖动、alpha 合成和空处大步长是体积渲染工程点。

练习时可以开启 `CROSS_SECTION` 看内部密度；把 step 从 0.075 改小，比较质量和性能；也可以把 `stepMult` 固定为 1，观察空处加速对画面的影响。

## 可复用技巧

- 体积效果应先用包围体限制采样范围。
- 密度函数可以由“径向 ramp + fbm”构成。
- 体积边界要羽化，避免包围体轮廓露馅。
- 起点 dithering 能减少固定步长造成的层状条纹。
- 空处加大步长是体积 raymarch 的实用优化。

## 局限

- 没有真实光照散射、自阴影或多重散射。
- 密度动画主要通过噪声 seed/鼠标控制，不是物理爆炸发展。
- 固定 25 步体积采样较粗，近看可能偏糊。
- 包围体是球，无法直接处理非球形复杂爆炸边界。

## 二次复查记录

### 学习定位

这个 shader 应该放在“体积爆炸基础 / 包围体裁剪与密度积分”这一类。它的画面不靠复杂火焰细节取胜，而是把体积爆炸最基本的工程结构写得很清楚：先用包围球找到需要采样的像素和入口点，再在球内积分密度与颜色。

### 源码确认

`iSphere(cameraPos, rayDir, vec4(expCenter, expRadius))` 是入口。只有返回正值时才调用 `raymarch`，采样起点是包围球前表面而不是相机位置。`densityFn` 先用半径生成负向 ramp，再叠加 5 层纹理 LUT noise，得到 `rawDens` 和 clamp 后的 `den`。靠近包围球外缘时，`smoothstep(0.8, 1., r/expRadius)` 会把密度羽化掉，避免球边界硬切。

`raymarch` 固定最多 25 步，但起点使用噪声纹理 dither，能打散层状采样痕迹。每步用 `computeColour(dens, radiusFromExpCenter)` 把密度和半径映射到白热、橙红和灰烟之间，再用 front-to-back alpha 合成。`stepMult` 根据 `rawDens` 在空处放大步长，这是把密度函数当作粗略空域提示的实用优化。

### 和相邻案例的区别

它和 `Sky001` 都是体积 raymarch，但这个案例的包围体是球，密度形态是爆炸烟火；`Sky001` 的包围体是水平云层 slab，密度形态是天空云。它也不同于 SDF 爆炸表面 shader：这里没有硬表面法线，视觉主要来自半透明密度层的累计。

### 学习建议

读这个案例时按“包围球 -> 密度函数 -> 颜色函数 -> alpha 合成 -> 空处加速”的顺序走。它尤其适合作为体积章节的第一套爆炸模板，因为每个模块都能单独替换：包围球可以换成 box，密度可以换成不同 fbm，颜色函数可以改成火焰或烟尘，step 策略也可以继续优化。

## 质量审计记录

- 分类确认：应放在自然火焰/体积爆炸基础教程章节。它不是硬表面爆炸，也不是复杂物理燃烧，而是包围球内的密度积分模板。
- 技术可信度：已有分析准确覆盖包围球入口、噪声 LUT 密度、径向 ramp、边界羽化、颜色函数、起点 dithering、front-to-back 合成和空处加速。需强调没有真实散射和自阴影。
- 学习价值：适合作为体积渲染入门中爆炸分支的基准条目。读者能把每个模块替换并形成自己的体积效果。
- 对照关系：可与 Sky001、Volumetric cloud、Re-entry、Promethean 和 pyroclastic explosion 对照；本例代表最清晰的体积爆炸骨架。
