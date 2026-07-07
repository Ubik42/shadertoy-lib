# Glow City

```yaml
id: XlsyWB
name: Glow City
author: mhnewman
source_url: https://www.shadertoy.com/view/XlsyWB
local_folder: assets/love-top-1000/000126-XlsyWB-Glow_City
thumbnail: assets/love-top-1000/000126-XlsyWB-Glow_City/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_grid_dda_glow_city_fog_windows_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是夜色或阴天中的大规模程序城市：相机在高处绕城市飞行，前景高楼是黑色剪影，窗口发出蓝紫光，街道底部有青色雾光，远处楼群被灰蓝色雾逐渐吞没，少量红色信标灯在楼顶闪烁。整体更强调城市规模、雾和发光层次，而不是单栋建筑细节。

这个 shader 的亮点是它不用 SDF 堆建筑，也不用三角模型，而是在 xy 平面上做 grid traversal。每个街区格子随机生成一栋或几栋 axis-aligned box，射线逐格穿过城市网格，测试当前格子里的建筑盒是否命中；如果没命中就前进到下一个格子。它的技术核心更接近 voxel/grid DDA + analytic box hit，而不是传统 sphere tracing。

它适合放在“大规模程序城市与网格 traversal”章节。和 `Morning city` 相比，它的建筑表面更简单，但城市尺度、雾、街道 glow 和 beacon 处理更突出。

它没有外部媒体依赖。

## 代码理解

`castRay(vec3 eye, vec3 ray)` 是主渲染器。它先确定相机所在 grid cell：

```glsl
vec2 block = floor(eye.xy);
vec3 ri = 1.0 / ray;
vec3 rs = sign(ray);
vec2 dis = (block - eye.xy + 0.5 + rs.xy * 0.5) * ri.xy;
```

`dis` 是射线到下一个 x/y 网格边界的参数距离。循环最多 200 次，每次只处理当前 `block`。

每个 block 的建筑高度来自 hash 与低频 noise：

```glsl
float height = (0.5 + hash1(block)) *
               (2.0 + 4.0 * pow(noise1(0.1 * block), 2.5));
```

低频噪声让一片区域的楼高相关，避免每栋楼完全独立随机。之后每个 block 内测试 3 个嵌套或错位 box：

```glsl
for (int j = 0; j < 3; ++j) {
    float top = height * (1.0 - 0.1 * float(j));
    vec3 lo = vec3(lo0 + loX * hash2(block, float(j)), 0.0);
    vec3 hi = vec3(hi0 + hiX * hash2(block, float(j) + 0.5), top);
    ...
}
```

`lo/hi` 是建筑盒在当前格子内的最小/最大角，`j` 让同一栋楼有多层体块。射线与盒子的交点用 slab 思路直接算：

```glsl
vec3 wall = mix(hi, lo, side);
vec3 t = (wall - eye) * ri;
vec3 dim = step(t.zxy, t) * step(t.yzx, t);
float maxT = dot(dim, t);
```

`dim` 选出最先碰到的那个面，随后检查交点 `p` 是否在 `lo/hi` 范围内。如果命中，返回最近距离、信标累积、是否是侧面等信息。

如果当前格子没有命中建筑，就沿最近的 x/y 网格边界前进：

```glsl
vec2 dim = step(dis.xy, dis.yx);
dis += dim * ris;
block += dim * rs.xy;
```

这就是城市规模得以扩展的关键：每条射线只访问沿途格子，而不是遍历所有建筑。

楼顶 beacon 在命中建筑之前被估算。若某个 block 的 hash 小于 `beaconProb * height^3`，就在楼顶放一个红灯；如果红灯在当前建筑命中点之前，就按与灯心距离、相位闪烁和雾透过率累积：

```glsl
beacon += fog * pow(clamp(1.0 - 2.0 * t, 0.0, 1.0), 4.0);
```

主函数命中后根据交点生成窗户。`window = floor(p/windowSize)` 把世界位置量化成窗格，`hash1(block, window.x/y/z)` 控制开关和变化。窗口色是蓝紫色基调加 block 随机偏差。

街道 glow 用高度指数衰减：

```glsl
vec3 streetLevel = streetColor * exp(-p.z / streetDistance);
```

越靠近地面越亮，给楼群底部一层青色雾光。全局雾不是体积积分，而是沿 ray z 方向的解析指数：

```glsl
float fog = (exp(-p.z / fogDistance) - exp(-eye.z / fogDistance)) / ray.z;
fog = exp(fogDensity * fog);
color = mix(fogColor, color, fog);
```

最后加上红色 beacon 和 beacon 的白色平方亮度，形成远处楼顶闪光。

## 重写简介

一个基于 grid DDA 的程序城市夜景 shader。它让射线在 xy 街区网格中逐格前进，每个格子用 hash/noise 生成随机高度和多层盒体，命中后用世界坐标量化生成窗格；街道 glow、指数雾和随机楼顶 beacon 共同塑造出雾中发光城市的规模感。

在学习地图里，它是“大量建筑如何避免遍历”的案例。它的核心经验是：当场景天然落在规则网格上时，DDA traversal 比对所有建筑 raymarch 更直接、更可控。

## 教学拆解

建议按七步读：

1. 先读 `castRay` 的 `block/dis/ris` 初始化，理解射线如何进入城市网格。
2. 再读楼高公式，理解 hash 和低频 noise 如何控制 skyline。
3. 再读 `j<3` 的盒体测试，理解一栋楼如何由多层 box 组成。
4. 再读 DDA 前进逻辑，理解没命中时如何跳到下一个街区。
5. 再读 window hash，理解窗户不需要贴图也能稳定分布。
6. 再读 `streetLevel`，理解地面 glow 如何支撑城市体量。
7. 最后读 fog 和 beacon，理解远景层次和红色焦点如何加入。

练习时可以把 `fogDensity` 设成 0，只看裸城市；再把 `streetDistance` 调大，观察街道 glow 如何从底部蔓延到楼面。也可以把 `j<3` 改成 `j<1`，比较单盒建筑和分层建筑的差异。

## 可复用技巧

- 程序城市适合用 grid DDA，只访问射线经过的街区。
- 楼高用低频 noise 调制 hash，能让 skyline 既随机又有区域趋势。
- 世界坐标直接量化成窗格，是无贴图建筑窗户的高效做法。
- 地面指数 glow 能快速增加城市夜景的纵深。
- 少量高亮 beacon 可以给大面积重复楼群提供视觉锚点。

## 局限

- 建筑都是 axis-aligned box，没有道路几何、屋顶设备或真实立面结构。
- 窗户是基于世界坐标 hash 的发光格，不考虑室内空间。
- 雾是解析指数近似，不是真正体积散射。
- `1.0/ray` 对接近 0 的射线分量需要移植时加保护。
