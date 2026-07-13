# Endless living creature

```yaml
id: tljXWy
name: Endless living creature
author: leon
source_url: https://www.shadertoy.com/view/tljXWy
local_folder: assets/love-top-1000/000133-tljXWy-Endless_living_creature
thumbnail: assets/love-top-1000/000133-tljXWy-Endless_living_creature/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_repeated_smoothmin_organic_creature_deep
```

## 简介

一个极简有机体 raymarch shader。它在 x 方向重复空间，通过 abs folding、双平面旋转和逐层缩小的 smoothmin 球体融合，生成无限延展的软组织结构；raymarch 用少量步数和 dither 命中，直接用剩余步数与总距离着色，形成颗粒化的白灰生物表面。

在学习地图里，它是“smoothmin 如何制造活体感”的案例。重点不是完整生物解剖，而是理解重复、折叠、旋转、融合和时间缓动如何让简单球体变成有机形体。

## 视觉理解

画面像一条横向延展的奇异有机生命体：由很多半透明、柔软、球泡状结构平滑融合而成，中间有眼状空洞或口器，边缘带颗粒感，背景全黑。它不像传统角色，也不像明确的动物，而是“可无限延展的有机体/组织/生物表面”。

这个 shader 的亮点是代码很短，却把“无限、活体、柔软”三件事都做出来了。它只用球体 SDF、abs folding、坐标重复、旋转和 smoothmin，把一串缩小的球状结构不断折叠融合；raymarch 命中后没有复杂光照，而是用剩余步数和总距离直接生成发白的颗粒体积感。

它适合放在“有机形体与 smooth min 重复”章节。它是理解小型生物/黏液/珊瑚/组织状 SDF 的好样本。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

参数区定义了生物体的风格：

```glsl
const int count = 15;
const float balance = 1.5;
const float range = 1.4;
const float radius = .6;
const float blend = .3;
const float falloff = 1.2;
```

`count` 是折叠/球体层数，`range` 控制每次 abs fold 后的偏移，`radius` 是初始球半径，`blend` 是 smoothmin 融合宽度，`falloff` 控制后续球体逐层缩小。

`geometry(vec3 pos, float time)` 是核心。它先把时间和 x 坐标混合：

```glsl
float t = time * .5 + pos.x / 30.;
t = floor(t) + smoothstep(0.0, .9, pow(fract(t), 2.));
pos.x = repeat(pos.x + iTime, 5.);
```

`repeat` 让 x 方向无限重复，`pos.x+iTime` 让结构沿横向流动。`t` 被 `floor + smoothstep(fract)` 处理后，运动不是完全线性，而是有分段停顿/缓动，像活体收缩。

循环从大到小折叠坐标并融合球体：

```glsl
for (int i = count; i > 0; --i) {
    pos.x = abs(pos.x) - range * a;
    pos.xy *= rot(cos(t) * balance / a + a * 2.);
    pos.zy *= rot(sin(t) * balance / a + a * 2.);
    scene = smoothmin(scene, sdSphere(pos, radius * a), blend * a);
    a /= falloff;
}
```

`abs(pos.x)-range*a` 是一维镜像折叠，制造左右对称的连续器官节；xy 和 zy 两个平面旋转让球体链条扭曲成复杂有机轮廓；`smoothmin` 把每个球融合成软组织，而不是硬球串；`a` 逐层缩小，让结构从大块到细节自然递减。

`raymarch` 只有 20 步。它对每步距离加一点 dither：

```glsl
float dither = random(ray.xy + fract(time));
dist *= 0.9 + 0.1 * dither;
```

命中条件是 `dist < 0.001 * total`，随总距离放宽，适合这种远近尺度变化的形体。返回值不是材质光照，而是 `float(index)/float(count)`，也就是“还剩多少步命中”。越快命中越亮，边缘和复杂区域因为步数变化产生颗粒/层次。

主函数可做时间多采样 motion blur：

```glsl
const float motion_frames = 1.;
for (float index = motion_frames; index > 0.; --index) {
    float time = iTime * speed + (dither + index) / 10. / motion_frames;
    fragColor += vec4(raymarch(...)) / motion_frames;
}
```

当前默认 `motion_frames=1`，但结构已经预留。最后颜色按 raymarch 强度乘蓝灰，再根据 `total` 加暖色距离辉光：

```glsl
fragColor.rgb *= vec3(.7,.8,.9);
float d = smoothstep(7.,0.,total);
fragColor.rgb += vec3(0.8,.6,.5) * d;
```

### 教学拆解

建议按五步读：

1. 先读 `repeat(pos.x+iTime,5)`，理解无限横向延展。
2. 再读 `abs(pos.x)-range*a`，理解镜像折叠如何制造节状重复。
3. 再读两个 `rot`，观察时间如何扭动组织。
4. 再读 `smoothmin(scene, sdSphere(...), blend*a)`，理解软融合体积。
5. 最后读 `raymarch` 返回步数比例，理解它为什么不用传统 diffuse 也能成像。

练习时可以把 `count` 改成 3，只看大结构；再逐渐加到 15。也可以把 `blend` 改小，比较软组织和硬球串的差别。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头。难度 2，定位：案例样本。

学习说明：

一个极简有机体 raymarch shader。它在 x 方向重复空间，通过 abs folding、双平面旋转和逐层缩小的 smoothmin 球体融合，生成无限延展的软组织结构；raymarch 用少量步数和 dither 命中，直接用剩余步数与总距离着色，形成颗粒化的白灰生物表面。

在学习地图里，它是“smoothmin 如何制造活体感”的案例。重点不是完整生物解剖，而是理解重复、折叠、旋转、融合和时间缓动如何让简单球体变成有机形体。

学习要点：
- 有机体可以从重复球体和 smoothmin 开始，不必先设计完整骨架。
- abs folding 加尺度递减能快速生成节肢、触手、珊瑚、肉质褶皱。
- 时间先分段再 smoothstep，可以制造有生命感的缓动。
- 用 raymarch 步数直接着色适合抽象体积/颗粒有机效果。

练习方向：
- 第一阶段只用 `repeat(pos.x)`、`abs(pos.x)-range*a` 和 3 个球体做一段横向重复软体。输出重复 cell、折叠坐标和每个球的距离，确认节状结构如何从一维重复与镜像折叠产生。
- 第二阶段加入 xy/zy 两个平面的时间旋转。把旋转角、旋转后坐标和最终距离单独画成调试色，观察活体扭动来自采样空间变换，而不是后期贴图或顶点动画。
- 第三阶段逐步增加 `count`。从 3、8、15 层开始调 `falloff`、`blend`、`radius` 和 `range`，记录硬球串、软管、肉质团块、过度糊化四种形态的参数差异。
- 第四阶段替换 primitive。把 `sdSphere` 改成 capsule、torus、rounded box 或 ellipsoid，并保留同一套 folding/rotation/smoothmin 顺序，观察有机语义如何从球泡转向触手、骨节、环状组织或珊瑚结构。
- 第五阶段比较着色策略。保留原本“raymarch 剩余步数/总距离”颗粒着色，再加一版传统法线、AO 和简单光照，对比抽象体积感与真实表面感的差别。
- 最后写清定位：它是极简 smoothmin 有机形体，不是完整生物角色、没有器官结构、没有材质系统。可学的是重复、折叠、旋转、smoothmin 和采样着色如何制造活体感。
- 增加空间变换流水线视图。逐列显示原始坐标、repeat 后坐标、abs fold 后坐标、xy/zy 旋转后坐标和最终 SDF 距离，让学习者看到“生命感”来自采样空间被反复改写。
- 做 smoothmin 参数矩阵。横轴改 `blend`，纵轴改 `falloff` 或 `count`，把硬球串、软融合、糊成一团、漏采样颗粒四类结果标注出来，形成可复用的有机体调参表。
- 做时间缓动剖面。显示 `floor + smoothstep(pow(fract(t),2))` 的曲线，并对比线性时间、纯 sin 时间和分段缓动时间，说明这条 shader 的“活体收缩”不是简单匀速运动。
- 补 raymarch 步数/质量实验。分别用 10、20、40、80 步渲染，记录颗粒感、轮廓稳定性和性能变化，明确原作把少步数当成质感的一部分，而不只是精度不足。
- 前端学习页建议提供 `COUNT / BLEND / PRIMITIVE / SHADING` 四个控制组，并同步展示距离场切片、march 步数热图和最终图，适合教学“从球体到软组织”的全过程。

## 其他信息

### 可复用技巧

- 有机体可以从重复球体和 smoothmin 开始，不必先设计完整骨架。
- `abs` folding 加尺度递减能快速生成节肢、触手、珊瑚、肉质褶皱。
- 时间先分段再 smoothstep，可以制造有生命感的缓动。
- 用 raymarch 步数直接着色适合抽象体积/颗粒有机效果。
- 少量 dither 能打破光滑表面，让有机体更像颗粒组织。

### 局限

- 没有真实法线、光照、阴影或材质，形体读数主要靠步数亮度。
- 生物语义是抽象的，不能直接当成具体角色模型。
- 默认 motion blur 只有 1 帧，动态拖影需要提高 `motion_frames` 并承担性能成本。
- 只有 20 步 raymarch，复杂区域可能有颗粒和漏采样。

### 二次复查记录

### 学习定位

这个案例适合放在“smoothmin 有机形体入门”。它证明一个有生命感的体块不一定需要骨骼、骨架曲线或复杂噪声，只要重复、折叠、旋转和软融合的顺序安排得当，就能从一组球体获得连续软组织感。

### 源码确认

源码参数很集中：`count=15`、`range=1.4`、`radius=.6`、`blend=.3`、`falloff=1.2`。`repeat` 负责横向循环，`abs` folding 把空间压成镜像节段，`rot` 加时间旋转，`smoothmin` 把逐层缩小的 `sdSphere` 融合成整体。`raymarch` 只走 20 步，并用步数/距离直接参与着色，没有传统法线光照。

### 和相邻案例的区别

和 Crypt Roots 的有机隧道相比，它的结构更少、更抽象，重点是单个生物体的软融合，而不是多组根须和洞穴空间。和完整角色 shader 相比，它没有明确器官、骨骼或材质分层，视觉成立主要依靠形体节奏和灰白颗粒质感。

### 学习建议

学习时把 `count` 降到 3，逐层观察每个球如何被 folding 和 smoothmin 影响；再把 `blend` 从很小调到较大，比较硬球串、软管和肉质团块的变化。复用时可以保留这套空间变换顺序，把球替换成 capsule 或 torus，观察有机语义如何变化。

### 质量审计记录

审计结论：这是极简 smoothmin 有机形体和横向重复折叠案例，源码没有明确统一许可证。它应放在 geometry.sdf-primitives-composition / organic smooth-min forms 节点，而不是具体角色或生物解剖。

教学拆解应按空间变换顺序讲：`repeat(pos.x+iTime,5)` 形成无限横向延展，`abs(pos.x)-range*a` 产生镜像节段，两个平面旋转让组织扭动，逐层缩小的 `sdSphere` 通过 `smoothmin` 融合成软体。`raymarch` 只有 20 步，并用剩余步数/距离直接着色，所以颗粒感和体积感来自采样方式，而不是传统光照。

质量边界：没有法线、阴影、材质或明确器官结构，语义是抽象活体。手册中应把它作为“从球体到软组织”的练习，先调 `count` 和 `blend` 再尝试换 primitive。
