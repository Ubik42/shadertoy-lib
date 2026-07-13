# Server Room

```yaml
id: MdySzc
name: Server Room
author: zackpudil
source_url: https://www.shadertoy.com/view/MdySzc
local_folder: assets/love-top-1000/000125-MdySzc-Server_Room
thumbnail: assets/love-top-1000/000125-MdySzc-Server_Room/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_apollonian_voronoi_server_tunnel_deep
```

## 简介

一个无贴图的分形科幻通道 shader。它用 Apollonian 式空间折叠生成复杂薄片结构，用矩形 tunnel 保持室内通道轮廓，再用多层 Voronoi 材质生成蓝色蜂巢/线路光纹；raymarch 命中后只用简化双向光照、距离雾、曝光压缩和 gamma，就得到类似“服务器洞穴”的高科技空间。

在学习地图里，它是“分形结构如何服务场景语义”的案例。它说明分形不一定只是抽象图案，也可以被限制在 tunnel 中，成为建筑或科幻室内的表面语言。

## 视觉理解

标题叫 Server Room，但画面并不是现实机房里的机柜阵列，而是一个想象中的蓝黑色科幻通道。墙面像矿物、骨骼、线路板和服务器冷光混合在一起，左侧有 Voronoi/蜂巢状发光纹理，通道中心向黑暗深处延伸。它更像“分形服务器洞穴”或“数据中心被程序结构有机化”的视觉。

这个案例的独特性在于它把三种已有 shader 语言压缩在 170 行左右：Apollonian/fractal folding 负责复杂几何细节，rectangular tunnel 负责可读空间，Voronoi fractal material 负责发光线路质感。几何和材质都没有贴图，全靠 hash、Voronoi、折叠迭代和 raymarch。

它适合放在“分形形体作为建筑/室内材质”的章节。学习时要把标题和实现分开：它不是机房建模案例，而是“用分形表面和 Voronoi 材质暗示高科技空间”的案例。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

`map(vec3 p)` 同时做分形几何和通道边界。开头把点放入齐次坐标：

```glsl
vec4 q = vec4(p, 1.0);
q.x += 1.0;
```

然后做 6 次空间折叠和反演式缩放：

```glsl
q.xyz = -1.0 + 2.0 * fract(0.5 + 0.5 * q.xyz);
q = 1.2 * q / max(dot(q.xyz, q.xyz), 0.1);
```

`fract` 把空间周期折回单元，`-1..1` 重映射让它围绕原点重复，`q/dot(q,q)` 类似球面反演，会把空间压成 Apollonian 风格的细碎结构。`q.w` 累计缩放，最后 `0.25*abs(q.y)/q.w` 近似得到分形薄片距离。

通道本体是一个沿 z 方向弯曲的矩形 tunnel：

```glsl
vec2 tun = abs(p.xy - path(p.z)) * vec2(0.6, 0.5);
return min(0.25 * abs(q.y) / q.w, 1.0 - max(tun.x, tun.y));
```

`path(z)` 只在 x 方向摆动，制造通道横向弯曲。`1.0 - max(tun.x,tun.y)` 是方形通道边界，和分形薄片取 `min` 后，两者都可能被射线命中：通道给大结构，分形给墙面/内部细节。

`march` 是常规 sphere tracing 风格循环：

```glsl
for(int i = 0; i < 200; i++) {
    float d = map(ro + rd*t);
    if(d < 0.001 || t >= mx) break;
    t += d * 0.75;
}
```

步长乘 `0.75` 比标准 `t += d` 更保守，适合这种不严格 SDF 的折叠距离。

材质 `material(p)` 是另一个重点。它做 4 层频率递增的 3D Voronoi：

```glsl
float v1 = voronoi(p * f + 5.0);
...
v1 = 1.0 - smoothstep(0.0, 0.3, v1);
v2 = a * noise(v1 * 5.5 + 0.1);
v += v2;
f *= 3.0;
a *= 0.5;
```

从第二层开始还会采样一个随时间移动的低频 Voronoi `v2`，用 `pow(va*(0.5+vb),4.0)` 强化交界线，产生电路/蜂巢发光条纹。最终颜色是：

```glsl
return vec3(pow(v, 6.0), pow(v, 4.0), pow(v, 2.0)) * 2.0;
```

蓝通道指数最低，所以最容易亮；红通道指数最高，只在极亮处出现。这就是整体蓝色冷光的来源。

光照很简化。相机沿通道前进，key light 在相机前方，正反两个方向各打一层漫反射，再乘 `material(pos)`。最后 `mix(col, vec3(0), 1.0 - exp(-0.6*i))` 做距离黑雾，`1-exp(-0.5*col)` 做曝光压缩，gamma 校正输出。

### 教学拆解

建议按六步读：

1. 先读 `path(z)` 和 `tun`，确认大空间只是一个弯曲矩形通道。
2. 再读 `q.xyz = -1+2*fract(...)`，理解周期折叠如何复制空间。
3. 再读 `q = 1.2*q/dot(q,q)`，理解反演缩放如何产生 Apollonian 细节。
4. 再读 `min(fractal, tunnel)`，理解分形薄片和通道边界如何合成。
5. 再读 `material` 的 Voronoi 多层叠加，理解发光线路质感从哪里来。
6. 最后读曝光和 gamma，观察高亮蓝色如何被压成可看的冷光。

练习时可以把 `material(pos)` 临时改成 `vec3(1)`，只看几何；再把 `map` 里的分形项去掉，只看普通 tunnel。这样能清楚分辨“空间结构”和“材质复杂度”的贡献。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个无贴图的分形科幻通道 shader。它用 Apollonian 式空间折叠生成复杂薄片结构，用矩形 tunnel 保持室内通道轮廓，再用多层 Voronoi 材质生成蓝色蜂巢/线路光纹；raymarch 命中后只用简化双向光照、距离雾、曝光压缩和 gamma，就得到类似“服务器洞穴”的高科技空间。

在学习地图里，它是“分形结构如何服务场景语义”的案例。它说明分形不一定只是抽象图案，也可以被限制在 tunnel 中，成为建筑或科幻室内的表面语言。

学习要点：
- 标题是 Server Room，但实现不是机柜建模；大形由弯曲矩形 tunnel 保证，分形薄片和 Voronoi 冷光共同暗示数据中心/科幻服务器空间。
- `path(z)` 与 `1.0 - max(tun.x,tun.y)` 先建立可进入的走廊轮廓，避免抽象分形失去空间语义。
- `q.xyz=-1+2*fract(...)` 加 `q=1.2*q/dot(q,q)` 通过周期折叠和反演缩放生成 Apollonian 风格薄片。
- `min(fractal, tunnel)` 把高频分形放进建筑边界，说明分形可以作为场景材质/结构语言，而不只是独立抽象物。
- 多层 Voronoi 和 `pow(v,6/4/2)` 的 RGB 响应差把单一标量变成蓝色蜂巢/线路光纹。

练习方向：
- 先只渲染 `path(z)` 弯曲矩形 tunnel，用纯灰材质确认大空间可读；调试时输出通道横截面和相机路径，保证“可进入的走廊”先成立。
- 再只打开 Apollonian 折叠项，关闭 Voronoi 材质，看分形薄片本身如何附着到通道里；这一步用于区分建筑边界和分形细节。
- 把 `map` 里的分形项去掉，只保留 tunnel + Voronoi，比较几何复杂度和材质复杂度的贡献；Server Room 的语义一部分来自蓝色线路材质，不全是几何。
- 输出 Voronoi 标量 `v`，再分别显示 `pow(v,6)`、`pow(v,4)`、`pow(v,2)` 三个通道，观察单一标量如何被拉成蓝色蜂巢/线路光纹。
- 扫描雾、曝光和双向光照强度，记录暗通道、冷光和远处吞没如何共同制造科幻室内氛围。
- 设计一个真正机柜版变体：用 box、线缆、灯条替换分形薄片，对比真实建模和抽象暗示的差异；两者都能表达“服务器空间”，但技术组织不同。
- 标清标题语义来自材质语言和通道氛围，不是现实服务器机柜；`map` 非严格 SDF 时需要保守步长和容差，不能按精确 SDF 教程处理。
- 文档中把它归为“分形结构服务场景语义”的案例：抽象高频结构被限制在 tunnel 中，才从纯分形变成空间叙事。
- 增加语义消融。分别关闭 tunnel、关闭分形、关闭 Voronoi 蓝光、关闭雾，观察画面从服务器空间退化成纯分形、纯隧道或抽象图案。
- 做路径镜头测试。沿通道飞行、横向观察墙面、停在远处三种镜头比较空间读感，确保高频分形不会吞掉建筑方向。
- 做工程化替换计划。把 path tunnel、Apollonian surface、Voronoi light material、fog/exposure 分成四个模块，方便迁移时只保留抽象服务器语言。

### 学习拆解与前端展示补充

- 这篇应作为“分形结构服务场景语义”的案例。前端要明确它不是现实机柜建模，而是 tunnel 大形、Apollonian 薄片和 Voronoi 冷光共同暗示 Server Room。
- 语义消融要成为核心视图：关闭 tunnel、关闭分形、关闭 Voronoi 蓝光、关闭雾/曝光，观察画面如何退化成纯分形、纯隧道或抽象图案。
- 几何层要拆：`path(z)`、矩形 tunnel 截面、周期折叠、反演缩放、`min(fractal,tunnel)` 合成和保守步长系数。
- 材质层要拆：多层 Voronoi 标量、`pow(v,6/4/2)` RGB 响应、蓝色蜂巢/线路光纹、距离黑雾和曝光压缩。
- 前端展示建议：做成“Server Room 分形建筑语义页”，包含 tunnel/fractal/material/fog 四模块开关、Voronoi RGB 指数分解、路径镜头测试、真实机柜版改写计划和非严格 SDF 提示。

## 其他信息

### 可复用技巧

- 分形折叠可以被放进建筑通道里，用来制造高密度科幻细节。
- 不严格 SDF 的 fractal distance 适合用小于 1 的步长系数保守前进。
- 多层 Voronoi 差值 `F2-F1` 很适合做蜂巢、裂纹、线路和能量脉络。
- 用不同指数映射 RGB，可以让同一标量材质自然偏向蓝光或红光。
- 标题语义不一定来自真实模型，材质语言也可以暗示“服务器/数据/电路”。

### 局限

- 几何不是现实服务器机柜，若要做真实机房还需要模块化 box/线缆/灯条结构。
- `map` 不是严格 SDF，局部薄片可能需要更小步长才能稳定。
- 材质和几何都由同一位置驱动，缺少明确的物体分区和材质 ID。
- 没有真实光源体积、反射或阴影，深度主要靠黑雾和亮纹对比。

### 二次复查记录

这个条目适合放在“分形作为场景材质/建筑语言”的章节，而不是普通室内建模章节。它的标题是 Server Room，但真正的实现是：矩形隧道保证空间可读性，Apollonian 式折叠提供有机高频几何，多层 Voronoi 材质负责蓝色线路感。教学时要抓住“语义来自组合暗示”这一点。

它和纯分形飞行 shader 的差别在于有明确的 tunnel 框架。`1.0 - max(tun.x, tun.y)` 让观众始终读到走廊轮廓，分形薄片只是附着在这个空间语言里。这个做法对学习者很重要：抽象分形如果没有大形约束，很容易只剩花纹；把分形放进建筑边界，才会像一个可进入的场景。

材质部分应和 Voronoi 章节互相引用。这里的 Voronoi 不再是主视觉对象，而是作为发光线路/蜂巢纹理嵌入分形表面。`pow(v, 6/4/2)` 的 RGB 指数差异也值得写进手册：同一个标量强度可以通过不同通道响应曲线变成冷蓝高光，而不是简单乘一个蓝色。

### 质量审计记录

审计结论：这是分形几何被约束进建筑通道语义的案例，应放在 geometry.space-repetition-folding / fractal architectural tunnel 节点。标题是 Server Room，但实现不是机柜建模，而是用矩形 tunnel、Apollonian 折叠薄片和 Voronoi 发光材质暗示数据中心/科幻服务器空间。

教学拆解应先分大形与细节：`path(z)` 和 `1.0-max(tun.x,tun.y)` 先保证弯曲矩形通道可读；`q.xyz=-1+2*fract(...)` 与 `q=1.2*q/dot(q,q)` 通过周期折叠和反演缩放生成 Apollonian 细碎结构；`min(fractal,tunnel)` 把分形薄片放进走廊边界。材质层用多层 Voronoi 和 `pow(v,6/4/2)` 的 RGB 响应差制造蓝色线路/蜂巢冷光。

质量边界：不是现实服务器房，`map` 也不是严格 SDF，光照靠简化双向漫反射、黑雾和曝光。手册中应把它作为“抽象技术语言如何暗示场景语义”的案例。
