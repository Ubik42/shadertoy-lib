# Raytraced Quartic Surface

```yaml
id: XsGyDh
name: Raytraced Quartic Surface
author: Shane
source_url: https://www.shadertoy.com/view/XsGyDh
local_folder: assets/love-top-1000/000120-XsGyDh-Raytraced_Quartic_Surface
thumbnail: assets/love-top-1000/000120-XsGyDh-Raytraced_Quartic_Surface/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_quartic_raytrace
```

## 简介

解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。

## 视觉理解

画面是室内 tiled floor / back wall 中的透明四次曲面物体，物体有折射、反射、橙红色光束和 radial blur 后处理。视觉上像一个玻璃质感的数学曲面摆在墙角，地面/墙面有纹理和阴影。

原始描述：A raytraced scene featuring a refracted quartic surface with hacky jittered shadows。原始标签包括：raytrace, surface, quartic, tile, refract, godray。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Image 的两 pass shader。重点是解析 ray tracing，不是 SDF raymarch。

关键路径：

- Buffer A 中 `solve_quadric()`、`solve_cubic()`、`solve_quartic()` 来自 Graphics Gems / NinjaKoala 修正思路，用于求一元二次、三次、四次方程实根。
- `quarticIntersect(ro, rd)` 先设置四次曲面系数。默认 `SHAPE == 0` 是 Goursat / tangle cube-like surface，然后把 ray 的 `ro + rd*t` 代入一般四次曲面方程，展开成 `C4*t^4 + C3*t^3 + C2*t^2 + C1*t + C0 = 0`，再用 `solve_quartic()` 求交点。
- `quarticNorm(p)` 对四次曲面方程做偏导，得到解析法线，并用 `transQuartic()` / `invTransQuartic()` 处理物体旋转。
- `intersect()` 同时测试 quartic、后墙平面和地面平面，返回距离、内外表面标记和 object ID。
- Buffer A 的 `mainImage()` 做最多 5 次 bounce。命中 quartic 时尝试 `refract()` 并翻转折射率，不能折射或命中墙面时改为反射；同时做 bump、纹理、Fresnel、jittered shadow 和上一帧 `iChannel1` 的轻微 temporal blur。
- Image pass 读取 Buffer A，围绕伪光源做 32 次 radial blur，叠加暗角并输出 `sqrt()` gamma，形成 godray / blinding light 感。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Buffer A | buffer | `buffer_a.glsl` | 0:texture `/media/a/95b900...jpg`<br>1:buffer self-feedback | 0:4dfGRr |
| Image | image | `image.glsl` | 0:buffer Buffer A | - |

### 教学拆解建议

- 把 `quarticIntersect()` 拆成“隐式曲面 ray 代入 -> 多项式求根”的数学图解。
- 做一个关闭 radial blur 的预览，便于检查主体四次曲面。
- 与基础 sphere/plane ray tracer 和 Cornell path tracer 条目形成 ray tracing 学习阶梯。
- 教学书中应明确“解析求根”和“SDF sphere tracing”的成本、稳定性和可编辑性差异。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。

学习要点：
- 高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。
- 复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。
- 折射物体需要内外表面标记；即使没有完整介质 stack，也要在每次折射后翻转折射率。
- 后处理 radial blur 可以在单独 Image pass 中读 Buffer A，避免污染主渲染逻辑。

练习方向：
- 第一阶段先选一个简单四次隐式曲面，例如 tangle cube、Goursat surface 或简化 quartic。把局部空间 ray `ro + rd*t` 代入方程，手动或用代数工具展开成 `C4..C0`，并把系数输出成调试色或日志，确认几何问题已经转成多项式求根问题。
- 第二阶段独立测试 `solve_quadric/cubic/quartic`。输入一组已知根的多项式，检查实根数量、排序、重复根、近零根和负根处理；再把求根接到 ray tracer 中，取最近正根作为命中点，并用根序号或 inside/outside 标记区分外表面和内表面。
- 第三阶段实现解析法线。对隐式方程求偏导得到局部空间 `quarticNorm()`，再通过物体变换的逆转置或近似逆变换带回世界空间。把解析法线与有限差分法线并排显示，观察高阶曲面上解析法线的稳定性。
- 第四阶段在 Buffer A 中做透明 bounce。命中四次曲面时根据当前在内侧还是外侧翻转法线与 IOR，尝试 `refract`；refract 失败或命中墙面时走 `reflect`。记录每次 bounce 的类型、折射率状态和贡献，明确这只是快速介质拼接，不是完整介质栈。
- 第五阶段先关闭 Image pass radial blur、godray 和 temporal blur，检查四次曲面本体、墙面纹理、阴影和透明路径是否成立；随后逐步打开 temporal blur、jittered shadow、radial blur 和 godray，区分数学曲面本身与镜头后期各自的视觉贡献。
- 最后与 SDF sphere tracing 做对照：解析求根适合可写成多项式的高阶曲面，法线稳定且命中精确，但可编辑性和组合性差；SDF 更容易拼场景和布尔组合，但高阶解析曲面不必强行 raymarch。

## 其他信息

### 可复用技巧

- 高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。
- 复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。
- 折射物体需要内外表面标记；即使没有完整介质 stack，也要在每次折射后翻转折射率。
- 后处理 radial blur 可以在单独 Image pass 中读 Buffer A，避免污染主渲染逻辑。

### 局限

- 四次系数展开非常长，适合作为参考，不适合手工频繁修改。
- 作者也在注释中说明折射/反射 loop 是快速拼接版本，没有严格介质栈。
- jittered shadows 和 temporal blur 是视觉 hack，单帧或不同帧率下可能有抖动。

### 二次复查记录

Raytraced Quartic Surface 是“解析隐式曲面 ray tracing”的关键案例，应和普通 SDF raymarch 分开讲。它的技术价值在于：当物体可以写成四次隐式方程时，射线相交不必步进，可以把 `ro + rd * t` 代入方程，得到关于 `t` 的四次多项式，再求实根。

`quarticIntersect` 的代码很长，但概念很清楚。先选择曲面系数，默认是 Goursat / tangle cube-like surface；再把 ray origin 和 direction 变换到物体局部空间；随后展开 `C4*t^4 + C3*t^3 + C2*t^2 + C1*t + C0 = 0`。`solve_quartic` 返回最多 4 个根，代码排序后取最近正根，并用根序号奇偶判断命中的是外表面还是内表面。这一点对折射非常重要。

法线同样不是差分，而是 `quarticNorm` 对隐式方程求偏导，再通过逆变换回世界空间。渲染循环在命中四次曲面时根据 outer/inner 翻转法线，尝试 `refract`，失败或命中墙面时改走反射，并在每次折射后反转折射率。作者自己也说明这不是完整介质栈，而是快速拼接的反射/折射 loop，但足以产生玻璃数学物体的视觉。

教学上，这条最适合作为“数学曲面和工程后期的组合”：Buffer A 负责解析相交、解析法线、透明 bounce、墙地贴图、jittered shadow 和轻微 temporal blur；Image pass 再以伪光源为中心做 radial blur/godray。学习者要注意，最终冲击力有一半来自后期，关闭 radial blur 才能真正观察四次曲面本体。

### 质量审计记录

- 分类确认：应归入解析几何/隐式曲面 ray tracing 章节。它不是 SDF marching，而是把四次隐式曲面代入射线后求根。
- 技术可信度：已有分析准确覆盖 quartic solver、Goursat/tangle cube 系数、解析法线、内外表面标记、折射率翻转、temporal blur 和 radial blur。需要强调后期对最终观感贡献很大。
- 学习价值：适合建立 ray tracing 学习阶梯：sphere/plane 之后进入高阶隐式曲面，再与 SDF sphere tracing 对比成本和稳定性。
- 对照关系：可与 B-spline 旋转曲面、A Lonely Diamond、Cornell path tracer 和基础 ray tracer 对照；本例负责一般四次曲面解析求交。
