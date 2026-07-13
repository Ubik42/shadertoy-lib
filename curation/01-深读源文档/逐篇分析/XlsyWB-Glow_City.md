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
```

## 简介

一个基于 grid DDA 的程序城市夜景 shader。它让射线在 xy 街区网格中逐格前进，每个格子用 hash/noise 生成随机高度和多层盒体，命中后用世界坐标量化生成窗格；街道 glow、指数雾和随机楼顶 beacon 共同塑造出雾中发光城市的规模感。

在学习地图里，它是“大量建筑如何避免遍历”的案例。它的核心经验是：当场景天然落在规则网格上时，DDA traversal 比对所有建筑 raymarch 更直接、更可控。

## 视觉理解

画面是夜色或阴天中的大规模程序城市：相机在高处绕城市飞行，前景高楼是黑色剪影，窗口发出蓝紫光，街道底部有青色雾光，远处楼群被灰蓝色雾逐渐吞没，少量红色信标灯在楼顶闪烁。整体更强调城市规模、雾和发光层次，而不是单栋建筑细节。

这个 shader 的亮点是它不用 SDF 堆建筑，也不用三角模型，而是在 xy 平面上做 grid traversal。每个街区格子随机生成一栋或几栋 axis-aligned box，射线逐格穿过城市网格，测试当前格子里的建筑盒是否命中；如果没命中就前进到下一个格子。它的技术核心更接近 voxel/grid DDA + analytic box hit，而不是传统 sphere tracing。

它适合放在“大规模程序城市与网格 traversal”章节。和 `Morning city` 相比，它的建筑表面更简单，但城市尺度、雾、街道 glow 和 beacon 处理更突出。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

建议按七步读：

1. 先读 `castRay` 的 `block/dis/ris` 初始化，理解射线如何进入城市网格。
2. 再读楼高公式，理解 hash 和低频 noise 如何控制 skyline。
3. 再读 `j<3` 的盒体测试，理解一栋楼如何由多层 box 组成。
4. 再读 DDA 前进逻辑，理解没命中时如何跳到下一个街区。
5. 再读 window hash，理解窗户不需要贴图也能稳定分布。
6. 再读 `streetLevel`，理解地面 glow 如何支撑城市体量。
7. 最后读 fog 和 beacon，理解远景层次和红色焦点如何加入。

练习时可以把 `fogDensity` 设成 0，只看裸城市；再把 `streetDistance` 调大，观察街道 glow 如何从底部蔓延到楼面。也可以把 `j<3` 改成 `j<1`，比较单盒建筑和分层建筑的差异。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个基于 grid DDA 的程序城市夜景 shader。它让射线在 xy 街区网格中逐格前进，每个格子用 hash/noise 生成随机高度和多层盒体，命中后用世界坐标量化生成窗格；街道 glow、指数雾和随机楼顶 beacon 共同塑造出雾中发光城市的规模感。

在学习地图里，它是“大量建筑如何避免遍历”的案例。它的核心经验是：当场景天然落在规则网格上时，DDA traversal 比对所有建筑 raymarch 更直接、更可控。

学习要点：
- 这篇的核心是城市 grid DDA：射线只访问经过的 xy 街区，而不是遍历所有建筑或用普通 SDF 堆楼群。
- `block/dis/ri` 初始化决定当前街区和到下一条网格边界的距离，未命中时用 `step(dis.xy,dis.yx)` 跨入下一个街区。
- 每个 block 用 hash 加低频 noise 生成楼高，再用 3 层 axis-aligned box slab test 形成分层建筑。
- 窗户来自 `floor(p/windowSize)` 的世界坐标量化和 hash 开关，街道 glow 来自高度指数衰减。
- 雾和 beacon 是规模感层：解析指数雾吞没远景，随机楼顶红灯给重复楼群提供视觉锚点。

练习方向：
- 先实现 2D grid DDA，可视化射线访问的 block 序列、到下一条 x/y 网格边界的距离，以及每一步选择跨 x 还是跨 y。这个调试图是读懂城市规模遍历的入口。
- 在每个 block 内只放一个 axis-aligned box，再扩展为 3 层错位/缩放 box，比较单盒楼和分层楼的 skyline。练习时只保留灰色材质，先确认 slab 求交和最近命中选择。
- 输出楼高、block id、窗户 hash、侧面/顶面命中和法线方向五张调试图，确认程序城市数据在相机移动时稳定。窗户的世界坐标量化尤其要避免随屏幕漂移。
- 关闭 fog、street glow、beacon、窗口发光和后期，只看裸城市；再按窗口、街道 glow、远景雾、红色 beacon 的顺序逐层恢复夜景氛围。每层都截图，说明它们如何把简单盒子楼变成有尺度的城市。
- 与普通 repeated SDF 城市对照：同样视野下记录访问建筑数量、步数、远景密度和可控性。总结 grid traversal 在大规模规则街区中的优势，以及它对轴对齐街区和规则路网的依赖。
- 做移植安全检查：给 `1.0/ray` 接近 0 的分量加保护，测试水平、垂直和近乎平行街道的射线。这个练习能避免 DDA 移到其他 GLSL/WGSL 管线时出现 NaN 或无限步进。
- 做 DDA 步进日志视图：逐步列出当前 block、`dis.x/dis.y`、跨越方向、候选建筑命中距离和是否提前返回。城市 grid traversal 的学习必须能解释每一步访问了哪个街区。
- 建立 skyline 生成图：低频 noise、高度 hash、三层 box 高度、beacon 概率和最终楼顶轮廓分别显示。Glow City 的城市规模感来自楼高的区域相关性，不是纯随机楼。
- 将街道 glow、窗户、fog、beacon 分成四张贡献图，再做最终合成。它们都是简单近似，但职责不同：窗户给立面细节，street glow 给底部体积，fog 给远景尺度，beacon 给视觉锚点。
- 做相机高度和俯仰压力测试：低空街道、高空俯视、平视远景、近乎水平射线四种情况下检查 DDA 稳定性和雾公式。规则城市算法常在极端相机角度暴露数值问题。
- 前端学习页建议左侧显示主画面，右侧显示当前射线穿过的街区列表和命中盒体参数。这样能把“大城市不是遍历所有楼”讲成可操作知识。

## 其他信息

### 可复用技巧

- 程序城市适合用 grid DDA，只访问射线经过的街区。
- 楼高用低频 noise 调制 hash，能让 skyline 既随机又有区域趋势。
- 世界坐标直接量化成窗格，是无贴图建筑窗户的高效做法。
- 地面指数 glow 能快速增加城市夜景的纵深。
- 少量高亮 beacon 可以给大面积重复楼群提供视觉锚点。

### 局限

- 建筑都是 axis-aligned box，没有道路几何、屋顶设备或真实立面结构。
- 窗户是基于世界坐标 hash 的发光格，不考虑室内空间。
- 雾是解析指数近似，不是真正体积散射。
- `1.0/ray` 对接近 0 的射线分量需要移植时加保护。

### 二次复查记录

### 学习定位

这个 shader 应该放在“大规模程序城市与 grid DDA”这一类。它的价值不是单栋建筑细节，而是用很低的几何成本做出可延伸的夜间城市：射线只沿着经过的街区移动，每个街区即时生成建筑高度、体块、窗户、街道 glow 和 beacon。

### 源码确认

核心函数是 `castRay(eye, ray)`。它先用 `floor(eye.xy)` 得到当前城市 block，再用 `ri = 1.0 / ray` 和 `dis` 计算到下一个 x/y 网格边界的参数距离。循环中只检查当前 block 的建筑，没命中就用 `step(dis.xy, dis.yx)` 选择跨 x 还是跨 y。这是城市能够扩展到远景的关键。

每个 block 内部不是加载模型，而是用 hash 和低频 `noise1(0.1 * block)` 生成高度，再测试三层 axis-aligned box。命中后，窗户来自 `floor(p / windowSize)` 的世界坐标量化，亮灭和颜色由 hash 控制。`streetLevel = streetColor * exp(-p.z / streetDistance)` 给楼群底部加青色地面辉光，beacon 则在命中建筑前沿路累计，给远处楼顶提供红色闪点。

### 和相邻案例的区别

它和 `Morning city` 都利用城市网格，但侧重点不同。`Glow City` 的建筑形体更抽象，优势在指数雾、街道辉光、beacon 和大尺度夜景氛围；`Morning city` 的优势是解析墙面、屋顶、地面纹理更细。两者一起看，可以把“城市规模遍历”和“建筑表面细节”拆成两条学习线。

### 学习建议

读它时建议先把 fog、street glow、beacon 暂时当成后处理层，集中看 `castRay` 的 block 遍历和三层 box slab 求交。等“射线如何穿过城市网格”清楚后，再恢复窗户、地面辉光和 beacon，理解这些局部规则如何把简单盒子城市变成夜景城市。

### 质量审计记录

审计结论：这是大规模程序城市 grid DDA 的核心案例，应放在 composition.large-scene-organization / procedural city grid traversal 节点。它不用 SDF 遍历所有建筑，也不用 mesh 实例表，而是让射线沿 xy 街区格子逐格前进，每个格子即时生成建筑盒、窗户、街道 glow 和 beacon。

教学拆解应先聚焦 `castRay()`：`block=floor(eye.xy)` 得到当前街区，`dis` 和 `ri=1/ray` 计算到下一条网格边界的距离；每个 block 用 hash + 低频 noise 生成楼高，再测试三层 axis-aligned box slab；未命中则跨入下一个 x/y block。命中后，`floor(p/windowSize)` 量化世界坐标生成窗格，`streetColor*exp(-p.z/streetDistance)` 给底部青色雾光，指数雾和红色 beacon 提供远景层次。

质量边界：建筑都是轴对齐盒，窗户不对应真实室内，雾是解析近似。手册中应把它和 Morning city 对照：本条学城市规模遍历和夜景氛围，后者学建筑表面细节。
