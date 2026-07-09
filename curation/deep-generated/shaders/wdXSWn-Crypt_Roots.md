# Crypt Roots

```yaml
id: wdXSWn
name: Crypt Roots
author: leon
source_url: https://www.shadertoy.com/view/wdXSWn
local_folder: assets/love-top-1000/000123-wdXSWn-Crypt_Roots
thumbnail: assets/love-top-1000/000123-wdXSWn-Crypt_Roots/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_noise_roots_tunnel_raymarch_deep
draft_source: curation/generated/shaders/wdXSWn-Crypt_Roots.md
```

## 视觉判断

画面像在地下墓穴或树根洞穴中向前看：大量粗细不一的根须、藤蔓和岩质肋骨交织成隧道，中心有深黑洞口，表面有灰蓝、暖铜色和粗糙颗粒。它不是抽象平面纹理，而是一个用 raymarch improvised geometry 做出的有机根系通道。

这个案例适合学习“噪声扰动 + 极坐标重复 + smooth min 融合”如何快速生成自然洞穴/根系结构。几何并不来自树的生长模拟，而是由多组管状 SDF 在不同坐标空间中混合。

原始标签包括：tunnel。

原始描述线索：Ray marching improvised geometry with curvy shapes and rock textures. Exploring level of details, materials and lights.

## 代码理解

这是 single image pass，无外部纹理。代码内置 3D value noise 和 4 层 fbm，用于扰动几何与表面颜色。

- GLSL 行数：131
- GLSL 字节数：4353
- 主要函数名：`fbm`, `getNormal`, `hash`, `look`, `mainImage`, `map`, `moda`, `noise`, `random`, `rot`, `smoothmin`
- 关键技术：raymarching、3D noise/fbm、polar repetition、smooth min root blending、dithered stepping、tetrahedral normal、multi-light procedural rock shading

### 噪声扰动

`map(pos)` 一开始就计算：

- `chilly = noise(pos * 2.)`
- `salty = fbm(pos * 20.)`

`salty` 先轻微推拉 z，再用 smoothstep 变成局部脊状扰动；`chilly` 则把 `pos.xy` 推偏。这样后面即使用规则重复生成根须，也会被噪声打散，避免太机械。

### 根须结构

第一组结构把 `p.xz` 按 cell 重复，并按 cell id 旋转，再对 `p.yz` 做 5 次角向重复：

- `moda(p.yz, 5.0)`
- `scene = length(p.yz)-.02`

这相当于生成围绕局部轴线的细管束。

第二组结构使用 `pp.xz *= rot(pp.y * 5.)`，让横截面随 y 扭转，再 `moda(pp.xz, 3.0)` 生成三向根系。第三组在全局中 `moda(p.xy, 8.0)`，并随 z 旋转，形成环绕洞口的更细结构。

三组结构通过 `smoothmin(..., .2)` 融合，得到树根互相粘连、肉质/岩质过渡的效果。

### raymarch 和 LOD

主循环 60 步，从 `eye = vec3(.1,.1,-iTime*.1-4.)` 向前飞行。命中阈值不是固定值：

- `dist < 0.001 + total * .003`

距离越远，阈值越宽，相当于简易 LOD。`dither = random(uv+fract(iTime))` 会影响初始 total 和步长，减少规则 banding。

### 法线和材质

`getNormal` 使用四面体采样，比六次轴向差分少两次 map 调用。颜色由多组高次方 dot light 组成：

- fbm(pos*100.) 做石质颗粒。
- 四个方向光给冷暖交替的根须高光。
- `dot(normal, -ray)` 控制背向视角的暗化。
- `shade` 根据 raymarch 剩余步数衰减，形成深处暗洞。

## 重写简介

Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 `moda` 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered stepping、随距离放宽的命中阈值、四面体法线和多方向冷暖光，形成粗糙地下通道。它的学习价值在于展示自然有机结构可以由几组坐标变换和管状距离场组织出来。

## 教学拆解

1. 先用噪声扰动位置，打破规则重复。
2. 用 `moda` 做角向重复，快速生成根须束。
3. 在不同局部坐标里写多组管状 SDF。
4. 用 smooth min 让根须互相融合。
5. raymarch 阈值随距离放宽，减少远处成本和闪烁。
6. 用 fbm 颗粒和多方向高光做岩质/根系表面。

## 可复用技巧

- 自然隧道不一定要真实生长模拟，坐标重复加噪声就能生成丰富根系。
- `moda` 很适合做放射根、花瓣、触手和洞穴肋骨。
- smooth min 半径越大，结构越像有机粘连；越小，越像硬管交叉。
- 距离相关命中阈值是低成本 LOD。
- 四面体 normal 适合 map 成本较高的有机场景。

## 局限

- 根系拓扑不可控，更多是视觉即兴结构，不适合精确关卡路径。
- 没有材质 ID，所有结构共享同一套着色。
- smooth min 过多会让局部形体变糊，需要靠纹理和光照补细节。
- 远处 LOD 阈值会牺牲几何精度，近距离复用需重新调参。

## 二次复查记录

### 学习定位

这个案例适合放在“有机隧道与根系结构”。它说明洞穴、根须和腐蚀肋骨这类自然空间，可以用噪声扰动、极向重复和 smoothmin 管状距离场组合出来，而不必先做真实植物生长模拟。

### 源码确认

源码用 `noise` / `fbm` 扰动空间，`moda` 在不同平面做角向重复，`smoothmin` 把多组细管和洞穴结构融在一起。`raymarch` 从 dithered 起点开始，命中阈值随 `total` 距离增大而放宽。`getNormal` 使用四面体采样，最终颜色加入高频 `fbm(pos*100.)` 颗粒和冷暖光。

### 和相邻案例的区别

和 Endless living creature 相比，它不是单体软组织，而是把观察者放进根系空间内部；和规则隧道类 shader 相比，它没有稳定截面和工程化路径，靠噪声和角向重复形成粗糙自然感。它更适合学习“可控程度较低但视觉丰富”的程序自然结构。

### 学习建议

建议先注释掉几组 `moda` 分支，只保留一组管状结构，观察角向重复如何形成根须；再恢复 smoothmin，比较融合半径对洞穴封闭感的影响。复用到可导航空间时要额外加入路径约束，否则根系拓扑会很难控制。

## 质量审计记录

审计结论：这是噪声扰动、角向重复和 smooth min 管状 SDF 生成有机根系隧道的案例，应放在 geometry.sdf-primitives-composition / organic root tunnel raymarch 节点。它不是真实植物生长模拟，而是用几组局部坐标下的管状结构制造可读的地下根须空间。

教学拆解应按“打散规则 -> 生成管束 -> 融合成洞穴”讲：`noise/fbm` 先扰动 `pos.xy/z`，破坏规则重复；多组 `moda()` 在不同平面做角向重复，配合局部旋转和 `length(...)-radius` 生成细管束；`smoothmin` 把多组根须粘连成岩质/肉质过渡；raymarch 使用 dithered 起点和距离相关命中阈值作为简易 LOD；四面体 normal、fbm 颗粒和多方向冷暖光补足材质。

质量边界：没有材质 ID，拓扑不可控，适合视觉即兴根系，不适合精确关卡。手册中应把它作为“自然结构由坐标重复近似生成”的样本。
