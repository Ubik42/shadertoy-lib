# Desert Passage

```yaml
id: XtyGzc
name: Desert Passage
author: Shane
source_url: https://www.shadertoy.com/view/XtyGzc
local_folder: assets/love-top-1000/000178-XtyGzc-Desert_Passage
render_sample: artifacts/render-samples/XtyGzc-Desert_Passage.png
deep_status: reviewed_visual_and_code
```

## 简介

一个沿正弦路径前进的沙漠洞穴 raymarch 场景。它用 gyroid 生成洞体，用快速 cellular tile 破坏洞壁规则性，再通过路径同步相机、岩石纹理 bump、雾和暖色光照做出沙岩通道的深度感。

## 视觉理解

截图是一条暖色沙岩洞穴通道，镜头沿着弯曲峡谷/洞道向前，地面和墙面都有粉砂岩质感。远处高亮像洞口天光，近处有雾气和细碎 bump，让画面介于洞穴、沙漠峡谷和程序化岩壁之间。

## 代码理解与教学拆解

### Pass 与数据流

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: 岩石/砂岩纹理 | 最终沙漠洞穴通道画面 |

这是单 Image pass 的 path-synchronized cave。`path(z)` 是数据流中心：相机 `ro`、观察点 `lookAt` 和 `map()` 内部的局部坐标都使用同一条正弦路径，所以通道转弯时几何和镜头不会脱节。`map()` 先生成 gyroid-like 洞体基底，再把当前点拉回路径局部坐标，组合椭圆通道、地面、屋顶截断和 `surfFunc()` 岩壁扰动。

命中后，渲染层继续按“大形、函数细节、贴图细节、空气”分层：`trace()` 最多 128 步推进；`normal()` 做四面体法线；`softShadow()` 与 `calcAO()` 给洞壁接触阴影；`tex3D()` / bump 使用输入岩石纹理增加近景粗糙度；mist 和暖色天空负责远处深度。它继承了 `Dry Rocky Gorge` 的路径空间思想，但更偏封闭洞穴和岩壁细节，而不是开阔峡谷截面。

### 核心函数与带注释代码

`path(z)` 是这条 shader 的学习入口。它返回 z 截面上的通道中心偏移，x 方向大幅摆动，y 方向小幅起伏；如果只让相机走这条线，而 `map()` 不用它，画面会变成镜头穿过静态洞穴。

```glsl
vec2 path(in float z) {
  return vec2(
    20.0 * sin(z * 0.04),
    4.0 * cos(z * 0.09) + 3.0 * (sin(z * 0.025) - 1.0)
  );
}
```

`cellTile()` 是低成本 cellular 近似。它在一个 tile 中放四个固定对象，通过旋转和取最小距离制造蜂窝状岩壁；没有完整 Voronoi 的邻域搜索，也没有 hash 循环，因此重复性更强但成本低。

```glsl
float cellTile(vec3 p) {
  vec4 d;
  d.x = drawObject(p - vec3(0.81, 0.62, 0.53));
  p.xy = vec2(p.y - p.x, p.y + p.x) * 0.7071;
  d.y = drawObject(p - vec3(0.39, 0.20, 0.11));
  // 后续继续旋转/换对象，最后取最小值
  d.xy = min(d.xz, d.yw);
  return min(d.x, d.y) * 2.66;
}
```

`map()` 体现“洞体大形 + 路径局部坐标 + 表面扰动”。`cav` 是 gyroid-like 基底；`p.xy -= path(p.z)` 把世界坐标换到通道截面坐标；`tun` 是椭圆隧道，`gr` 是地面，`rf` 是屋顶截断，最后用 smooth min/max 做软组合。

```glsl
float map(vec3 p) {
  float sf = surfFunc(p);
  float cav = dot(cos(p * PI / 8.0), sin(p.yzx * PI / 8.0)) + 2.0;

  p.xy -= path(p.z);                // 世界点 -> 当前 z 的通道局部截面

  float tun = 1.5 - length(p.xy * vec2(1.0, 0.4));
  tun = smax(tun, 1.0 - cav, 2.0) + 0.75 + (0.5 - sf);

  float gr = p.y + 7.0 - cav * 0.5 + (0.5 - sf) * 0.5;
  float rf = p.y - 15.0;

  return smax(smin(tun, gr, 0.1), rf, 1.0);
}
```

`mainImage()` 中相机也使用同一条 `path()`。这一段是通道类场景最容易写错的地方：`ro.xy`、`lookAt.xy` 和 `map()` 的局部坐标必须同步，转弯才像沿洞道飞行。

```glsl
vec3 ro = vec3(0.0, 0.0, iTime * 4.0);
vec3 lookAt = ro + vec3(0.0, 0.0, 0.5);

ro.xy += path(ro.z);
lookAt.xy += path(lookAt.z);

// 根据前方路径横向偏移轻微滚转，让镜头贴合弯道方向
rd.xy = rot2(path(lookAt.z).x / 64.0) * rd.xy;
```

`trace()` 的终止条件随距离放宽，远处允许更粗的误差；后面的 mist 会遮住一部分 marching 误差，这也是自然场景里常见的性能取舍。

```glsl
for (int i = 0; i < 128; i++) {
  h = map(ro + rd * t);
  if (abs(h) < 0.002 * (t * 0.25 + 1.0) || t > FAR) break;
  t += h * 0.8;
}
```

### 教学拆解与改写

- 标签建议：路径隧道、gyroid 洞穴、cellular 岩壁、tri-planar bump、粉尘雾、暖色峡谷。
- 手册中应拆成 `shared path`、`cave SDF`、`surface detail`、`mist/light` 四层讲。
- 可与无限重复 tunnel 区分：本条更强调自然洞穴的局部路径和材质层。

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个沿正弦路径前进的沙漠洞穴 raymarch 场景。它用 gyroid 生成洞体，用快速 cellular tile 破坏洞壁规则性，再通过路径同步相机、岩石纹理 bump、雾和暖色光照做出沙岩通道的深度感。

学习要点：
- 通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。
- 直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 cellular 岩壁。
- 地形/洞穴适合把 SDF 大形、函数 bump、纹理 bump 分成三层处理。
- 雾和天光反射能掩盖远处 marching 误差，并增强尺度感。
- `path(z)` 同时绑定 camera、lookAt 和 `map` 局部坐标，是通道场景成立的结构核心。
- gyroid 主洞体、cellular tile、三向贴图和粉尘雾是层层廉价近似，不是物理峡谷模拟。

练习方向：
- 第一阶段先实现共享 `path(z)`。让相机 origin、lookAt 和 `map` 中的局部坐标都使用同一条正弦路径，在 debug 视图中画出路径偏移；确认转弯时镜头和洞体同向运动。
- 第二阶段构造通道大形。用 gyroid-like 函数做天然洞体，再叠加椭圆通道、地面、屋顶截断和局部宽窄变化；分别输出主洞体、截断项和最终距离。
- 第三阶段加入低成本 cellular 细节。实现无 hash 的固定四对象 `cellTile`，用它破坏洞壁规则性；和完整 Voronoi 做概念成本对比，观察重复 tile 在远近视角下何时变得可见。
- 第四阶段分层处理表面细节。先只看 SDF 大形，再加入函数 bump，最后加入三平面岩石贴图 bump；比较三层分别影响 silhouette、近景粗糙度和材质微细节。
- 第五阶段加入光照和雾。实现 soft shadow、AO、暖色天光、远处粉尘 mist 和洞口亮度，沿 ray 累积低成本雾；记录雾如何增强深度并遮住远处 marching 误差。
- 第六阶段测试路径依赖。把相机改成自由视角或偏离 path，检查穿模、构图崩坏和洞体转弯失配；这一步能说明 path 本身就是场景设计的一部分。
- 第七阶段做主题变体。保留 path-synchronized 通道结构，把材质从沙岩改成冰洞、矿洞、外星生物腔体或金属通风道，观察 gyroid/cell/bump 三层如何迁移。
- 最后把它归为 path-synchronized procedural cave：共享路径、大形 gyroid、低成本 cellular、分层 bump、粉尘雾是核心，不是物理峡谷模拟。

## 其他信息

### 可复用技巧

- 通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。
- 直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 cellular 岩壁。
- 地形/洞穴适合把 SDF 大形、函数 bump、纹理 bump 分成三层处理。
- 雾和天光反射能掩盖远处 marching 误差，并增强尺度感。

### 局限

- 场景强依赖固定 forward camera，换视角后构图不一定成立。
- cellular tile 是视觉近似，不是真实 Voronoi，局部重复可能可见。
- 单 pass 中包含 SDF、纹理、bump、雾和光照，调参耦合较重。

### 二次复查记录

这条应放进“路径驱动的洞穴/峡谷 raymarch 场景”章节。核心结构很清楚：`path(z)` 同时用于 SDF 造型和相机运动，`ro.xy += path(ro.z)`、`lookAt.xy += path(lookAt.z)` 让镜头顺着洞道中心前进，而 `map` 中的 `p.xy -= path(p.z)` 把空间坐标拉回通道局部坐标。这样转弯不是后期相机动画，而是几何和镜头共用同一条中轴线。

洞体大形不是单纯圆柱隧道。`map` 先用 `dot(cos(p), sin(p.yzx))` 一类 gyroid-like 函数制造天然洞壁，再叠加椭圆通道、地面/屋顶限制和 `surfFunc` 的岩石扰动。`cellTile` 很适合作为教学点：它用固定四个移动球状距离场模拟 cellular 岩面，不跑完整 3D Voronoi，也不做 hash neighbor 搜索，因此成本低但足够制造砂岩蜂窝感。

材质层次值得拆开讲。第一层是 SDF 大形，第二层是 `cellTile` 和 trigonometric noise 的函数 bump，第三层是 `tex3D` 三向纹理与贴图 bump。最后的 mist 不是全局雾常数，而是沿 ray 采几层便宜三角噪声，让远处洞道更像有粉尘。它是一条很好的“场景 shader 如何把大形、表面、空气、相机绑在一起”的案例。

### 质量审计记录

审计结论：这篇应归入 procedural canyon cave / path-synchronized raymarch scene。它的主题不是单纯地形，也不是普通无限隧道，而是“相机路径和 SDF 通道共用同一个 `path(z)`”的自然洞穴场景。

教学手册中建议用四层讲法：第一层是 `path(z)` 同步 camera、lookAt 和 `map` 的局部坐标；第二层是 gyroid-like 主洞体与椭圆通道、地面、屋顶截断；第三层是 `cellTile`、函数 bump 和 tri-planar 岩石贴图的表面分层；第四层是 soft shadow、AO、粉尘 mist 和暖色天光。作者注释也明确强调“大形 raymarch、细节 bump map”的层级取舍，这对学习场景 shader 很有价值。

质量边界：依赖一张砂岩/噪声纹理；源码未见明确许可证。`cellTile` 是低成本 cellular 近似，不是真正完整 3D Voronoi；雾和阴影也有明显视觉近似。它适合教学如何把多种廉价近似组合成可信自然空间，而不是作为物理准确峡谷渲染参考。
