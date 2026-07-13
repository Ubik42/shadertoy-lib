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
```

## 简介

[twitch] Ink & Silver 是一个 livecoded 黑墨球体与银色 cage 的反射 raymarch。它用两个周期性 sphere field 平滑融合并裁进大球，生成黑色墨滴体；再用球壳与条纹约束生成银色笼架。渲染时通过材质 id 区分 ink 和 cage，最多追踪 5 次反射，用 Fresnel 式衰减和灰度金属衰减形成黑银对比。它的学习价值在于展示不依赖贴图和灯光，也能用多次反射组织出强烈材质风格。

## 视觉理解

画面是一个黑色墨滴/粒子堆积的球形容器，外面有银色线框笼和三角符号，背景灰白渐变。上半部像黑色液体泡泡或珠粒，外围的银色 cage 反复反射，形成冷金属与黑墨的对比。

这个案例适合学习“多材质 SDF + 多次反射”的 livecoding 结构。它没有外部环境贴图，银色与黑墨的观感主要来自材质切换、Fresnel 衰减和反射 ray 多次追踪。

原始标签包括：raymarcher, ink, twitch。

原始描述线索：I stream shader creation every Wednesday at 9pm UK time ... VOD for this shader ...

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

1. 用 periodic SDF sphere field 生成墨滴颗粒。
2. 用 `smin` 把两种尺度的墨滴融合。
3. 用 `max(outershape, ink)` 把墨限制在大球内。
4. 用球壳 SDF 和条纹 SDF 组合 cage。
5. 用材质 id 分支决定 ink/cage 的反射衰减。
6. 用多次反射累计可见颜色，而不是单次直接光照。

### 教学拆解建议

- 教学书中可作为 livecoding SDF 小品样本，放在严谨 path tracing 章节之外。
- 可补“假流体距离场 vs 真流体模拟”的说明，避免分类误导。
- 前端源码入口应跳到 `scene` 和 `trace`，这两个函数足以解释大部分效果。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 2，定位：案例样本。

学习说明：

[twitch] Ink & Silver 是一个 livecoded 黑墨球体与银色 cage 的反射 raymarch。它用两个周期性 sphere field 平滑融合并裁进大球，生成黑色墨滴体；再用球壳与条纹约束生成银色笼架。渲染时通过材质 id 区分 ink 和 cage，最多追踪 5 次反射，用 Fresnel 式衰减和灰度金属衰减形成黑银对比。它的学习价值在于展示不依赖贴图和灯光，也能用多次反射组织出强烈材质风格。

学习要点：
- 直播/即兴 shader 可用全局 mat 简化材质选择，但文档中要说明副作用。
- 周期性 sphere field 很适合墨滴、泡泡、珠粒堆积。
- max(outershape, innerField) 是把内容裁进容器的常见写法。
- 多次反射可以作为风格化材质主引擎，不必总是写完整 BRDF。

练习方向：
- 第一阶段实现两套周期性 sphere field。`field()` 负责细密珠粒，`field2()` 负责大泡状团块，用 `smin` 融合后再用 `outershape` 裁进大球；分别输出小场、大场、融合场和裁切结果，确认“墨滴体”其实是变形距离场，不是流体模拟。
- 第二阶段单独实现 `cage()`。把球壳厚度、y 方向条纹、坐标折叠/排序、上下半球符号和 `tick` 时间旋转分开做调试开关，观察银色笼架如何由约束相交产生，而不是手工建模。
- 第三阶段重构材质返回。把 `scene()` 的全局 `mat` 副作用写法改成教学用 `vec2(distance, materialId)` 或 hit record，对比 livecoding 简写与可维护写法在法线、阴影、多次调用时的差别。
- 第四阶段在 `trace()` 中测试反射次数。分别运行 1、3、5 次 bounce，并让后续 bounce 降低 max steps，观察黑墨和银色笼架如何互相映照，理解多次反射在这个案例中就是主要构图工具。
- 第五阶段调风格化材质。分别改变 Fresnel 衰减、银色灰度衰减、miss 常量背景、反射衰减和最大步数，记录黑银对比如何变化。这里不要用 PBR 标准评价，而要看反射循环是否支撑风格。
- 最后写清定位：它是 livecoded SDF 材质组合与多 bounce 风格化反射，不是真实流体、严谨金属 BRDF 或路径追踪。可迁移的是 sphere field、球壳 cage、材质 ID 重构和反射循环设计。

## 其他信息

### 可复用技巧

- 直播/即兴 shader 可用全局 mat 简化材质选择，但文档中要说明副作用。
- 周期性 sphere field 很适合墨滴、泡泡、珠粒堆积。
- `max(outershape, innerField)` 是把内容裁进容器的常见写法。
- 多次反射可以作为风格化材质主引擎，不必总是写完整 BRDF。
- 后续 bounce 减少 max steps 是控制反射成本的有效手段。

### 局限

- 没有真实环境光，miss 返回常量导致反射更像抽象材质。
- `mat` 全局状态依赖最后一次 `scene` 调用，复杂 normal/阴影扩展时容易踩坑。
- ink 不是流体模拟，只是周期性球场随时间变形。
- cage 几何来自坐标折叠和排序，形状可控性有限。

### 二次复查记录

[twitch] Ink & Silver 应放在“livecoded SDF 材质组合 -> 多次反射风格化”的分支。它没有多 pass、没有纹理、没有传统光源，却通过黑墨场、银色球壳 cage 和最多 5 次反射制造出很强的材质对比。对学习者来说，它是理解“少量 SDF 操作如何组成完整风格”的好例子。

墨水部分由两套周期性 sphere field 构成：小 cell 产生细密珠粒，大 cell 产生大泡状团块，二者 `smin` 后再被 `outershape` 裁进半径 3 的球体。它像液体，但不是流体模拟；所有流动感都来自 y 方向时间偏移和 x/z 的 cos 扰动。这个区别在教学上必须说清楚，避免把形变距离场误解为流体。

银色 cage 的做法也很 livecoding：先用 `tick` 让 z/x 随时间和上下半球符号旋转，再 `abs` 与坐标排序折到对称区域，最后用球壳厚度和 y 方向条纹的 `max` 得到薄金属线。它不是建模出来的笼子，而是由球壳约束、条纹约束和坐标折叠共同产生。

渲染没有 BRDF，只做反射衰减。命中 ink 时用 Fresnel 式 `pow(1 - dot(-dir,n), 5)` 控制能量，命中 cage 时乘灰色金属衰减，miss 时返回常量背景。最多 5 次反射后，黑墨和银线会互相映照。它的独特点是把“反射次数”当成主要构图工具，而不是只在一次命中上算 diffuse/specular。

### 质量审计记录

- 分类确认：当前 `composition.style-illustration` 合理，教学书里应标为“livecoded SDF 材质组合 / 多次反射风格化”。它不是流体模拟，也不是严谨金属 BRDF 案例。
- 技术可信度：现有分析准确说明周期 sphere field、smin、球壳 cage、全局 `mat` 和最多 5 次反射。需要继续提示全局材质状态和 miss 常量背景是 livecoding 取舍，扩展时要重构。
- 学习价值：适合作为短代码风格化反射案例。它能让读者看到不依赖贴图、传统灯光或复杂模型，也可以用 SDF 组合和多 bounce 反射建立强材质对比。
- 对照关系：可和 PBR/BRDF、path tracing、真实流体、普通 SDF 静物对照。它的位置是“艺术化反射循环与材质衰减”，不是物理真实性。
