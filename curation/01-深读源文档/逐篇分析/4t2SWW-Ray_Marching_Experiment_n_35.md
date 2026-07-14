# Ray Marching Experiment n°35

```yaml
id: 4t2SWW
name: Ray Marching Experiment n°35
author: aiekick
source_url: https://www.shadertoy.com/view/4t2SWW
local_folder: assets/love-top-1000/000225-4t2SWW-Ray_Marching_Experiment_n_35
render_sample: artifacts/render-samples/4t2SWW-Ray_Marching_Experiment_n_35.png
deep_status: reviewed_visual_and_code
```

## 简介

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

## 视觉理解

截图是一个光滑反射/折射的球状物体，表面被环形凸起和块状位移切成类似糖果或虫壳的层次。背景为灰紫色 cubemap/环境反射，主体有红褐、橙和黄色透明感。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f位移球场(世界点):
    图案坐标 = 世界点.xz / 200
    图案坐标.x -= 时间 * 1.5 * 0.015
    图案坐标.y += f正弦(图案坐标.x * 46.5 + 时间 * 1.5) * 0.12
    纹理层级 = 4 * (f正弦(时间 * 1.5) * 0.5 + 0.5)
    [1] 图案颜色 = f反向平滑阈值(f按层级采样(iChannel1, 图案坐标, 纹理层级))
    位移标量 = f点积(图案颜色, (0.3, 0.3, 0.3))
    球半径 = 5 - (1 - f平滑阶跃(0, 1, 位移标量))
    返回 (f长度(世界点) - 球半径, 图案颜色)
函数 f主图像(像素坐标):
    屏幕坐标 = f宽高比校正(像素坐标 / 分辨率 * 2 - 1)
    射线起点, 射线方向 = f建立世界空间相机(屏幕坐标, 鼠标)
    行进距离 = 0; 步长 = 0.00001; 主查询数 = 0
    最多循环 250 次:
        如果 步长 < 0.00001 或 步长 > 50: 结束循环
        [2] 步长 = f位移球场(射线起点 + 射线方向 * 行进距离).距离 * 0.5
        行进距离 += 步长; 主查询数 += 1
    如果 f源码判定(行进距离 < 50):
        命中点 = 射线起点 + 射线方向 * 行进距离
        [3] 法线 = f六点中心差分(命中点, 0.1, f位移球场)
        环境遮蔽 = f五点法线外采样(命中点, 法线, f位移球场)
        反射方向 = f反射(射线方向, 法线)
        [4] 折射方向 = f折射(反射方向, 法线, 1.2)
        环境颜色 = 0.6 * f立方体贴图采样(iChannel0, 反射方向) + 0.8 * f立方体贴图采样(iChannel0, 折射方向)
        光照权重 = f经验漫反射镜面边缘光(法线, 射线方向, 环境颜色, 环境遮蔽)
        材质颜色 = f距离雾混合((环境颜色 + f幂(0.6, 15)) * 光照权重, 行进距离)
        表面图案 = f位移球场(命中点).颜色
        输出颜色.rgb = f线性插值(材质颜色, 表面图案, 0.5)
    否则: 输出颜色.rgb = f立方体贴图采样(iChannel0, 射线方向)
```

### 逻辑梳理

1. Image Pass 当前帧读取 `iChannel1` 的 repeat+mipmap 二维纹理和 `iChannel0` 的 clamp+linear cubemap；没有 Buffer，也不读取上一帧。
2. 像素先变为宽高比校正的屏幕坐标，再建立看向世界原点的射线；鼠标按下时只改变相机高度和到轴线的距离。
3. 每次 `map` 都把世界点的 `xz` 除以 200，做时间平移和正弦扭曲，再按 0 到 4 的动态 LOD 采样 `iChannel1`；图案同时决定球半径和命中后的表面颜色。
4. 主射线最多查询位移球场 250 次，使用场值一半推进；步长小于 `1e-5` 或单次步长大于 50 时在下一轮顶部停止，循环后仅以累计距离是否小于 50 决定着色分支。
5. 命中分支用 6 次场查询求世界空间法线、5 次查询求 AO，再补 1 次查询取表面图案，因此主循环执行 `N` 次时完整调用链共有 `N+12` 次场/`iChannel1` 采样。
6. 法线驱动一次 cubemap 反射方向；源码随后对这个反射方向再调用 `refract(...,1.2)`，两条方向各采一次 cubemap，并由经验 BRDF、AO 和边缘光调制。
7. 最终颜色与同一位移图案的 RGB 各混合一半；未命中像素只按视线采一次 cubemap，所以背景、反射壳层和图案色共同构成分层凝胶外观。

### 关键算法

**1. 一次外部纹理采样同时承载几何与材质。** `effect(p.xz)` 将世界空间 `xz` 平面投影到纹理坐标，`textureLod(iChannel1,g,lod)` 的 LOD 随时间在 0 到 4 之间变化。颜色点积得到位移标量，`map` 再把球半径约束到约 4 到 5；同一 RGB 最后又与着色结果混合，因此凸起和色带天然同步。`smoothstep(c+.5,c,.71)` 的两条边顺序反转，GLSL 规范对 `edge0>=edge1` 的结果不作保证，当前反阈值外观依赖具体驱动实现。

**2. 位移距离场以半步长追踪。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的基本循环，但世界 `xz` 纹理位移没有导数界，`map` 不是保守 SDF，所以源码用 `s=map(p).x*0.5` 降低跨面风险。停止测试位于查询之前：上一轮 `s<1e-5` 或 `s>50` 才退出；累计 `d` 没有在循环内比较，耗尽 250 步后也没有收敛标记，最终 `d<50` 仍会进入命中分支。主循环最多调用 `map` 250 次，每次沿 `map→displacement→effect→textureLod(iChannel1)` 恰好采样一次图案纹理。

**3. 命中后的固定成本是 12 次额外场查询。** `calcNormal(p,0.1)` 对 `p±x/y/z` 做 6 次中心差分；`calcAO` 沿法线在 0.01 到 0.13 的 5 个位置各查一次；最后 `map(p).yzw` 再查一次图案颜色。于是命中像素总场查询为 `N+6+5+1=N+12`，理论上限 262，且每次场查询都带一次 `iChannel1` LOD 采样。局部变量 `e=0.005` 没有传给法线函数，实际法线间距是 0.1。

**4. 两次 cubemap 采样制造的是单表面折反射幻觉。** 命中时先采 `texture(iChannel0,reflect(rd,n))`，再执行 `refract(ray,n,1.2)`；这里的 `ray` 已是反射方向，并非原始入射方向。代码没有 Fresnel 能量分配、介质内外状态、背面出口、厚度或 Beer 吸收，`fre=pow(clamp(1+dot(n,rd),0,1),2)` 只是边缘增亮项。命中固定采 2 次 cubemap，未命中采 1 次；若 `refract` 返回零向量，源码也没有全反射分支。

### 难点效果怎样形成

球状轮廓来自半径 4 到 5 的低频基体，虫壳式分层来自世界 `xz` 图案对半径的推拉；中心差分把这些位移重新变成法线，AO 压暗相邻层缝。cubemap 的长条灯面再沿反射和伪折射方向拉出高亮，最后回混图案原色，才形成既像实体浮雕又像半透明糖果的观感。它不是复杂建模，也不是有厚度的玻璃。

实现边界还包括多处死代码：`uvMap`、`obox`、`dstef`、`map` 内的 `x/z`、命中分支的 `e` 都未被使用；`bii` 在命中后被 `li` 覆盖，`fragColor.a` 也没有显式写入。经验 BRDF 的 `spe` 甚至把 cubemap RGB 当作方向与光向量点积，这些都应按作者实验性风格理解。

可验证删层是把 `displacement` 固定为零色并让 `map` 返回固定半径球：cubemap 背景、反射高光、AO 框架和球体轮廓仍保留，但所有环状凸起、虫壳分层以及与凸起同步的红橙图案都会消失。若只删除第二次 `texture(iChannel0,refract(...))`，几何、位移法线和镜面反射仍在，半透明层叠感会减弱，但不会暴露真实内部结构，因为源码从未追踪出口。

## 其他信息

### 可复用技巧

- 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。
- 球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。
- 同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。
- `map` 返回距离和颜色信息，后续材质能与几何位移保持一致。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 位移基于 `p.xz`，不是严格无缝球面 UV，特定角度可能有拉伸。
- 分类时应标为 displaced SDF sphere / reflective refractive material。

### 教学拆解建议

- 教学书中与 IcePrimitives 对照：一个是位移球的表面折射，一个是透明 SDF 内部出口追踪。
- 可补“平面投影位移 vs 球面 UV 位移”的局限示意。
- 前端标签建议补 displaced-sdf-sphere、cubemap-refraction、texture-driven-geometry、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个贴图位移球体 raymarch 实验。它把二维噪声/图案转成球面半径位移，用差分法线、AO、cubemap 反射和折射渲染出 glossy 半透明的分层球状物。

学习要点：
- 先用 2D shader 生成位移图，再把它反馈到 3D SDF，是快速升级旧效果的方法。
- 球体半径位移比完整复杂建模更简单，但仍能得到强烈体积感。
- 同时采样 reflection 和 refraction cubemap 可以模拟玻璃/凝胶材质。
- map 返回距离和颜色信息，后续材质能与几何位移保持一致。

练习方向：
- 先把 `effect(vec2)` 当作 2D 图案单独显示，确认时间漂移、纹理采样和 `smoothstep` 如何形成位移 mask。这个案例的 3D 形态来自一个已有 2D 动态图案，先看平面效果能帮助理解后续半径位移为什么会出现分层纹理。
- 在 `displacement(p)` 中只采 `p.xz` 平面，调试位移强度和颜色如何同时传给 `map()`。位移强度影响球体半径，颜色信息影响材质混合；几何和材质来自同一个图案源，因此表面起伏和颜色变化能保持一定一致性。
- 用 `osphere(p, 5.-y)` 做半径位移球，比较 noise=0 的光滑球与加入图案后的分层虫壳/凝胶表面。基础几何仍是球，复杂感来自半径被图案推拉；这个思路比完整建模简单，但很适合做虫壳、凝胶、晶体或异形球体。
- 命中后分别打开差分法线、AO、cubemap reflection、cubemap refraction 和 displacement color，记录每层对半透明质感的贡献。差分法线让位移参与光照，AO 增加凹陷层次，reflection/refraction 提供玻璃或凝胶感，位移颜色则让图案不只影响形状。
- 最后尝试球面 UV 位移替代 `p.xz` 投影，观察接缝、拉伸和材质一致性的改善或代价。世界空间 `xz` 投影实现简单，但在球体侧面和背面可能拉伸或接缝；球面 UV 更贴合表面，但需要处理极点和纹理连续性。
- 增加材质贡献剥离图。按 base sphere、displacement normal、AO、reflection cubemap、refraction cubemap、displacement color、Fresnel/BRDF 七层输出，说明“半透明凝胶感”不是单一折射项。
- 做位移投影诊断。把 `p.xz` 投影坐标、采样到的 2D 图案、映射后的半径变化和球面上的拉伸区域同屏显示，帮助学习世界空间投影的优缺点。
- 建 raymarch 性能视图。输出步数、命中距离、法线差分采样次数和 AO 采样次数，比较光滑球与位移球的成本差异。
- 做资源 fallback。cubemap 缺失时用 procedural environment，纹理缺失时用 hash/noise 图案，让前端能区分“材质退化”与“shader 逻辑错误”。
- 前端展示建议：提供 material layer toggles、projection compare、cubemap/refraction A/B、step heatmap、license badge 和“平面投影非球面 UV”提示。

### 二次复查记录

Ray Marching Experiment n°35 是“2D 程序图案驱动 3D SDF 位移材质”的案例。它的基础几何非常简单，几乎就是一个被半径扰动的球，但通过 cubemap 反射、折射和位移颜色混合，做出了半透明凝胶/玻璃虫壳的质感。教学时应放在 displaced SDF sphere / refractive material，而不是复杂物体建模。

`effect(vec2 g)` 来自作者旧的 2D shader 思路：把坐标缩小、随时间横向漂移、加入正弦扭曲，再从 `iChannel1` 纹理采样并经过 `smoothstep` 得到高对比图案。`displacement(vec3 p)` 直接取 `effect(p.xz)`，用颜色点积得到 `dist`，并把颜色一起返回给 `map`。因此几何位移和最终表面颜色来自同一份 2D 图案，视觉上会保持一致。

`map` 仍是球体 SDF：`dist = osphere(p, 5.-y)`，其中 `y=1.-smoothstep(...disp.x)`。这意味着纹理高低不是在真实球面 UV 上采样，而是在世界空间 `xz` 平面投影到球体上，优点是简单，缺点是某些角度会有拉伸/接缝感。raymarch 命中后 `calcNormal(p,0.1)` 用差分包含位移后的法线，`calcAO` 用 5 次外推采样增强凹凸层次。

材质层同时使用 `iChannel0` cubemap：先 `reflect(rd,n)` 得到环境反射，再用 `refract(ray,n,refr_a)` 加一层折射采样，随后乘上 BRDF 近似项，最后和 `map(p).yzw` 的位移颜色混合。这个 shader 的独特亮点是把“图案位移、环境反射、折射、AO、Fresnel”压在一个小型实验里。源码为 CC BY-NC-SA 3.0，复用需要遵守非商业和相同方式共享。

### 质量审计记录

审计结论：这篇应归入 texture-driven displaced SDF sphere / cubemap refraction material。它的几何是简单球体半径位移，质感由二维图案、差分法线、AO、cubemap 反射与折射共同塑造。

教学手册中建议讲“2D 图案升级 3D 材质”的路径：`effect` 从纹理和时间扭曲生成动态图案；`displacement(p)` 直接采样 `p.xz` 并把颜色和强度返回；`map` 用 `osphere(p,5.-y)` 把强度变成球半径位移；命中后 `calcNormal` 包含位移法线，`reflect(rd,n)` 与 `refract(ray,n,refr_a)` 同时采 cubemap，再混入 displacement color。这个案例适合与 IcePrimitives 对照：一个是表面位移折射球，一个是透明几何内部处理。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。位移基于世界空间 `xz` 投影，不是严格球面 UV，复用时要注意拉伸/接缝。
