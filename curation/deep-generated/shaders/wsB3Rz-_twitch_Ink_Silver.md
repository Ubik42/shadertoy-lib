# [twitch] Ink & Silver

```yaml
id: wsB3Rz
name: [twitch] Ink & Silver
author: yx
source_url: https://www.shadertoy.com/view/wsB3Rz
local_folder: assets/love-top-1000/000114-wsB3Rz-_twitch_Ink_Silver
thumbnail: assets/love-top-1000/000114-wsB3Rz-_twitch_Ink_Silver/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_reflective_ink_silver_cage_deep
draft_source: curation/generated/shaders/wsB3Rz-_twitch_Ink_Silver.md
```

## 视觉判断

画面是一个黑色墨滴/粒子堆积的球形容器，外面有银色线框笼和三角符号，背景灰白渐变。上半部像黑色液体泡泡或珠粒，外围的银色 cage 反复反射，形成冷金属与黑墨的对比。

这个案例适合学习“多材质 SDF + 多次反射”的 livecoding 结构。它没有外部环境贴图，银色与黑墨的观感主要来自材质切换、Fresnel 衰减和反射 ray 多次追踪。

原始标签包括：raymarcher, ink, twitch。

原始描述线索：I stream shader creation every Wednesday at 9pm UK time ... VOD for this shader ...

## 代码理解

这是 single image pass，无外部纹理。全局 `mat` 记录当前命中的材质：0 为 ink，1 为 silver cage。`trace` 会最多反射 5 次，每次 raymarch 到下一个表面，并把反射衰减累乘到 `accum`。

- GLSL 行数：179
- GLSL 字节数：3702
- 主要函数名：`cage`, `field`, `field2`, `outershape`, `scene`, `smin`, `tick`, `trace`
- 关键技术：SDF CSG、periodic sphere fields、spherical clipping、thin cage shell、material id via global state、iterative reflection、Fresnel attenuation、livecoding composition

### ink 体积外形

`field(p)` 和 `field2(p)` 都生成周期性球场：

- y 方向加入时间和 x/z 的 cos 扰动。
- 半径 `r` 随 `sin(y*.5)` 变化。
- p 被 `mod` 到小 cell 中。
- 返回 `length(p)-r`。

`field` 使用 0.4 cell 和较小半径，`field2` 使用 1.0 cell 和较大半径。两者用 `smin(field, field2, .1)` 平滑融合，再和 `outershape(p)=length(p)-3` 做 `max`，把墨滴限制在半径 3 的球体内部。

### silver cage

`cage(p)` 先根据 `tick(iTime*.25)` 和 `sign(p.y)` 旋转 p.zx，然后取 abs 并排序坐标，把空间折到对称区域。返回值是：

- 球壳约束：`length(p)-3.2` 与 `3.15-length(p)`。
- 条纹约束：`abs(mod(p.y+tick(...),1.)-.5)-.02`。

三者取 max，得到位于球壳上的细银色条带。缩略图里那些银色弧线和图形符号来自这个 cage 场。

### 材质选择

`scene(p)` 计算 ink 和 gold/silver 两个距离。如果 ink 更近，`mat=0`；否则 `mat=1`。这里没有返回 `vec2(distance, material)`，而是用全局变量存材质，这在 livecoding 中很短，但复用时要小心副作用。

### 多次反射

`trace(cam, dir)` 外层最多反射 5 次。每次内部最多 100 步 raymarch，后续 bounce 会把 `maxsteps` 减半。

命中 ink 时：

- 根据 `pow(1.-dot(-dir,n),5.)` 做 Fresnel 风格衰减。
- `accum *= f`
- ray 反射继续。

命中 cage 时：

- `accum *= vec3(.9,.5,.1).yyy`，实际是灰度银色衰减。
- ray 同样反射。

miss 时返回 `accum*1.1`，所以可见亮度来自多次反射后的剩余能量，而不是传统点光照。

## 重写简介

[twitch] Ink & Silver 是一个 livecoded 黑墨球体与银色 cage 的反射 raymarch。它用两个周期性 sphere field 平滑融合并裁进大球，生成黑色墨滴体；再用球壳与条纹约束生成银色笼架。渲染时通过材质 id 区分 ink 和 cage，最多追踪 5 次反射，用 Fresnel 式衰减和灰度金属衰减形成黑银对比。它的学习价值在于展示不依赖贴图和灯光，也能用多次反射组织出强烈材质风格。

## 教学拆解

1. 用 periodic SDF sphere field 生成墨滴颗粒。
2. 用 `smin` 把两种尺度的墨滴融合。
3. 用 `max(outershape, ink)` 把墨限制在大球内。
4. 用球壳 SDF 和条纹 SDF 组合 cage。
5. 用材质 id 分支决定 ink/cage 的反射衰减。
6. 用多次反射累计可见颜色，而不是单次直接光照。

## 可复用技巧

- 直播/即兴 shader 可用全局 mat 简化材质选择，但文档中要说明副作用。
- 周期性 sphere field 很适合墨滴、泡泡、珠粒堆积。
- `max(outershape, innerField)` 是把内容裁进容器的常见写法。
- 多次反射可以作为风格化材质主引擎，不必总是写完整 BRDF。
- 后续 bounce 减少 max steps 是控制反射成本的有效手段。

## 局限

- 没有真实环境光，miss 返回常量导致反射更像抽象材质。
- `mat` 全局状态依赖最后一次 `scene` 调用，复杂 normal/阴影扩展时容易踩坑。
- ink 不是流体模拟，只是周期性球场随时间变形。
- cage 几何来自坐标折叠和排序，形状可控性有限。
