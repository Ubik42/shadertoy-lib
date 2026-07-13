# Geometric Cellular Surfaces

```yaml
id: Wt33zH
name: Geometric Cellular Surfaces
author: Shane
source_url: https://www.shadertoy.com/view/Wt33zH
local_folder: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces
thumbnail: assets/love-top-1000/000124-Wt33zH-Geometric_Cellular_Surfaces/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_geometric_cellular_cubemap
```

## 简介

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

## 视觉理解

画面是一个由蜂窝/细胞状管线和金属突起组成的球形结构，背后也有同类 cellular 网格墙面。中心呈红铜和银灰金属质感，整体像预计算体数据驱动的复杂几何曲面。

原始标签包括：voronoi, volume, cubemap, cellular, pack。原始描述说明它先预计算 isosurface values，再把结果打包进 cubemap，用来实时生成原本开销很高的场景。

## 代码理解与教学拆解

### Pass 与数据流

这是 multi-pass shader，包含 Common、Cube A 和 Image。Common 定义 `cubemapRes = vec2(1024)`、`dimsVox = vec3(160)` 和一系列 2D/3D 坐标打包读取函数。核心思想是把 160x160x160 的体素场压进 cubemap 某个 face 的 RGBA 通道：x 维每 4 个体素对应一个 texel 的 4 个 channel。

`Voronoi(p, rd)` 在 Common 中实现 3D cellular field。它先找最近 cell point，再二次遍历邻居求到 cell border 的距离，并用 smooth minimum 得到圆滑边界。`texMapSmoothCh()` 从 cubemap 中按 8 个角采样并手动插值，解决体素场读取时的平滑问题。

Cube A pass 负责初始化 cubemap。`funcFace0(p)` 把 3D Voronoi isovalue 写入第一个 cube face 的四个通道；`funcFace1(uv)` 把一个 2D slice/邻域值写入第二个 face，用于背景墙面。`mainCubemap()` 通过 `CubeFaceCoords(rayDir)` 识别 face，首次运行时填充数据，并在第 5 face 的 `w` 通道记录分辨率作为初始化标记；后续帧直接回读已有 cubemap。

Image pass 用 `surfFunc3D()` 从 cubemap 读取 3D cellular surface，用 `surfFunc2D()` 读取 2D 面数据。`map(p)` 组合四类对象：球形银色网、红铜突起球、背后网格、背墙凸起，并把各对象距离保存到 `objID`。`trace()` 对这个 map 做 raymarch；命中后根据 `objID` 分材质，使用 triplanar rusty metal 纹理、AO、soft shadow、Schlick Fresnel、specular 和基于反射方向采样 `txFace0` 的假反射。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap `_media/media/previz/cubemap00.png`<br>1:texture `_media/media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap `_media/media/previz/cubemap00.png` | 0:4dX3Rr |

它是“packed volume cache”路线的锚点案例：Common 定义存储协议，Cube A 初始化体数据，Image 像读 3D texture 一样读回场值，再把场值组合成可 raymarch 的对象。和 `Desert Passage II` 相比，它的 3D 场是主体几何；和 `Asteroid Debris` 相比，它用 RGBA 打包 x 方向相邻体素，而不是 RGB 存多种场。

### 核心函数与带注释代码

Common 的存储设计直接解释了为什么 1024² 的一个 face 足够。`dimsVox=160^3`，四通道提供 `1024*1024*4` 个标量槽；`scale=vec3(4,1,1)` 表示 x 维每四个体素合并成一个 texel 的 RGBA。

```glsl
#define cubemapRes vec2(1024)

const vec3 dimsVox = vec3(160, 160, 160);
const vec3 scale = vec3(4, 1, 1);
const vec3 dims = dimsVox / scale; // 实际 texel 网格：x 维除以 4
```

`texMapCh()` 是 nearest 版本的读法：把 3D 坐标放大到 `dims`，用一维 offset 映射到 2D face，再按 `p.x` 的低两位选择 RGBA 通道。这个函数说明“体素坐标 -> 一维 index -> 2D uv -> channel”的完整数据路径。

```glsl
vec4 texMapCh(samplerCube tx, vec3 p) {
  p *= dims;
  int ch = (int(p.x * 4.0) & 3);
  p = mod(floor(p), dims);

  float offset = dot(p, vec3(1, dims.x, dims.x * dims.y));
  vec2 uv = mod(floor(offset / vec2(1, cubemapRes.x)), cubemapRes);
  uv = fract((uv + 0.5) / cubemapRes) - 0.5;

  return vec4(1) * texture(tx, vec3(-0.5, uv.yx))[ch];
}
```

`texMapSmoothCh()` 做手写三线性插值。因为 x 方向被打包进 RGBA，插值时既要查当前通道，也要查下一个通道；这比普通 3D texture 更繁琐，但能在 Shadertoy 的 cubemap face 中模拟体数据。

```glsl
vec4 texMapSmoothCh(samplerCube tx, vec3 p) {
  const vec3 e = vec3(0, 1, 1.0 / 4.0);

  p *= dimsVox;
  vec3 ip = floor(p);
  p -= ip;

  int ch = (int(ip.x) & 3);
  int chNxt = ((ch + 1) & 3);
  ip.x /= 4.0;

  return mix(mix(mix(txChSm(tx, ip + e.xxx, ch), txChSm(tx, ip + e.zxx, chNxt), p.x),
                 mix(txChSm(tx, ip + e.xyx, ch), txChSm(tx, ip + e.zyx, chNxt), p.x), p.y),
             mix(mix(txChSm(tx, ip + e.xxy, ch), txChSm(tx, ip + e.zxy, chNxt), p.x),
                 mix(txChSm(tx, ip + e.xyy, ch), txChSm(tx, ip + e.zyy, chNxt), p.x), p.y), p.z);
}
```

Cube A 的 face 0 负责生成 3D cellular isovalue。`funcFace0()` 每个 texel 写四个连续 x 方向采样值；循环内部运行昂贵的 `Voronoi()`，结果被旋转进 `col.xyzw`，最后作为 RGBA 存储。

```glsl
vec4 funcFace0(vec3 p) {
  vec3 pix = vec3(1.0 / 4.0 / dims.x, 0, 0);
  vec4 col = vec4(0);

  for (int i = 0; i < 4; i++) {
    gSc = 5.0;
    vec3 v = Voronoi(p * gSc, vec3(0));
    col.x = v.x;
    col.xyzw = col.yzwx;  // 避免动态 col[i]，让四个采样进入 RGBA
    p += pix;
  }

  return col;
}
```

Cube A 的初始化逻辑决定 face 的语义：face 0 是 3D field，face 1 是 2D slice/背景面，face 5 的 `w` 写入分辨率作为初始化标记。后续帧直接回读已有 cubemap，避免每帧重算 Voronoi。

```glsl
if (abs(tx(iChannel0, uv, 5).w - iResolution.y) > 0.001) {
  if (faceID == 0) {
    vec3 p = convert2DTo3D(uv);
    col = funcFace0(p);
  }

  if (faceID == 1) {
    col = funcFace1(uv);
  }

  if (faceID == 5) {
    col.w = iResolution.y; // 初始化完成/分辨率标记
  }
} else {
  col = tx(iChannel0, uv, faceID);
}
```

Image pass 的 `map()` 把读回的 3D/2D 场变成四个对象距离。`surfFunc3D()` 控制球形 cellular 网和红铜突起，`surfFunc2D()` 控制背景网格和墙面；`objID=d` 缓存每个对象距离，命中后材质分支不用重新拆场。

```glsl
float sf2D = surfFunc2D(q);
d.z = smax(abs(-q.z + 6.0 - 0.5) - 0.05, (sf2D / 2.0 - 0.025), 0.02);
d.w = smin(-q.z + 6.0,
           smax(abs(-q.z + 6.0) - 0.75, -(sf2D / 2.0 - 0.025 - 0.04), 0.02), 0.02);

q = rotObj(p);
float sf3D = surfFunc3D(q);
d.x = length(q) - 1.0;
d.y = smin(d.x + 0.1, smax(d.x - 0.2, -(sf3D / 2.0 - 0.025 - 0.06), 0.02), 0.1);
d.x = smax(abs(d.x) - 0.025, sf3D / 2.0 - 0.025, 0.01);

objID = d;
return min(min(d.x, d.y), min(d.z, d.w));
```

`trace()` 仍是常规 sphere tracing，但它的 `map()` 已经把昂贵 cellular 计算换成了 cubemap lookup。学习时要把成本分成“Cube A 初始化成本”和“Image pass 采样成本”，不要把它误读成单 pass 现场 Voronoi。

```glsl
for (int i = min(0, iFrame); i < 80; i++) {
  d = map(ro + rd * t);
  if (abs(d) < 0.001 * (1.0 + t * 0.05) || t > FAR) break;
  t += d * 0.75;
}
```

### 教学拆解与改写

- 前端主题补充 `multi-pass-cubemap`, `packed-volume`, `voronoi-cellular`, `precomputed-isosurface`。
- 对本地 cubemap pass 初始化做样本抽检，确认 Cube A 输出被 Image 正确读取。
- 与 volume atlas、feedback buffer 和 packed texture 技术建立交叉引用。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。

学习要点：
- 这篇是 cubemap 预计算 3D cellular isosurface 的工程案例，重点是把纹理当小型体数据数据库。
- `dimsVox=160^3`，3D 体素坐标和 2D texel 坐标都先转一维 index，简化 pack/unpack。
- RGBA 四通道打包 x 方向相邻体素，使 1024x1024 单 face 能承载 160^3 级别数据。
- Cube A 初始化把 3D Voronoi/cellular field 写入 face0，把 2D slice/背景面数据写入 face1，并写标记避免每帧重算。
- `texMapSmoothCh()` 手动采样 8 个角并插值，把离散体素场平滑读回。
- Image pass 的 `surfFunc3D/2D` 读取预计算场，再由 `map()` 组合银色网、红铜突起和背景墙。
- `objID` 缓存各对象距离，命中后快速分材质；但完整效果依赖 cubemap pass 初始化顺序和 face 映射一致。

练习方向：
- 第一阶段从小尺寸 field 开始。把 16^3 或 32^3 的 3D scalar field 打包到 2D texture，练习 3D 坐标、一维 index、2D texel 坐标之间的往返映射；先输出坐标色和误差图，确认 pack/unpack 不是黑盒。
- 第二阶段加入 RGBA 四通道打包。让 x 方向相邻 4 个体素共用一个 texel 的 RGBA，写对应读取函数，并输出 unpack 后的绝对误差、边界错位和 channel 选择；这是理解 160^3 数据如何塞进 1024^2 face 的关键。
- 第三阶段写初始化 pass 标记。第一次运行时生成 cellular/Voronoi scalar field，后续帧检测标记避免重复计算；同时测试分辨率变化、reset、纹理未初始化时能否重新生成，避免前端展示时出现“偶然跑起来”的脆弱状态。
- 第四阶段实现手写 trilinear。对 8 个角采样并插值，和 nearest 采样、硬阈值采样并排比较；观察表面台阶、法线稳定性和读纹理成本，理解为什么离散体数据需要平滑读回。
- 第五阶段先做最小 isosurface raymarch。读回一个球形或简单噪声 field，找到 iso threshold 表面并估算法线；确认体数据读取正确后，再替换成 cellular/Voronoi 场。
- 第六阶段加入多材质 `objID`。让 `map()` 同时组合银色网、红铜突起和背景墙，并缓存各对象距离；命中后根据 `objID` 快速分材质，学习“预计算场”和“最终材质逻辑”如何分层。
- 第七阶段检查 cubemap face 协议。明确 face0 存 3D field，face1 存 2D slice/背景数据，Image pass 如何读取；把 face 映射、通道绑定和初始化顺序写成表格，因为这类 shader 的 bug 往往不是数学错，而是数据约定错。
- 最后把它归纳为 packed volume cache 专题案例：昂贵场预计算、通道打包、平滑采样、实时 raymarch 四段各自独立，可与体素锥追踪、asteroid debris、volume bunny 放在一起学习。

## 其他信息

### 可复用技巧

- 3D 体素坐标和 2D texel 坐标都先转成一维 index，能简化 pack/unpack 逻辑。
- RGBA 四通道打包 x 方向相邻体素，可把 1024x1024 单 face 提升到 160^3 级别。
- 初始化 pass 写入分辨率标记，可避免每帧重新计算体数据。
- `objID` 在 `map()` 中缓存各对象距离，命中后可快速分材质。
- 预计算场不仅能用于表面距离，也能用于假反射、墙面纹理和颜色遮罩。

### 局限

- Pass 结构复杂，依赖 cubemap 输出和回读；本地预览若 cubemap 初始化或 face 映射不一致，结果可能偏差。
- Metadata 中存在 cubemap 侧面历史 404 记录，当前本地只确认基础 cubemap seed 文件存在。
- 体素分辨率和手动插值决定细节上限，仍无法完全等同实时高精度 Voronoi 计算。

### 二次复查记录

这个条目应放在“预计算体数据与多 pass 打包”章节。它的视觉是 cellular metal surface，但真正值得学的是工程策略：把昂贵的 3D Voronoi/isovalue 预先写进 cubemap，再在 Image pass 中平滑采样，用有限的实时成本渲染复杂表面。

Common 里的 packed volume 坐标转换必须拆开讲。`dimsVox=160^3`、`cubemapRes=1024`、RGBA 四通道打包 x 方向相邻体素，这些设计说明 shader 并不只是“画几何”，也可以把纹理当作小型数据库。`texMapSmoothCh()` 手动做 8 角插值，则解决了离散体素读取的平滑问题。

教学手册里应把它和 feedback buffer、heightmap buffer、volume atlas 放在一起。它代表“先计算场，再渲染场”的路线；和普通 raymarch 每步实时算 Voronoi 相比，本例把成本转移到初始化 pass，换来更复杂的可采样场。前端查看器若要完整支持它，cubemap pass 初始化顺序就是关键。

### 质量审计记录

审计结论：这是 cubemap 预计算 3D cellular isosurface 的工程案例，应放在 geometry.voxel-grid / packed cellular volume cache 节点。它的重点不是蜂窝金属外观，而是把昂贵 3D Voronoi/isovalue 场预先打包进 cubemap，然后在 Image pass 中平滑读取。

教学拆解应先讲存储：`dimsVox=160^3`，RGBA 四通道打包 x 方向相邻体素，3D 坐标和 2D texel 都转一维 index 处理；Cube A 初始化时把 3D cellular field 写入 face0，把 2D slice/背景面数据写入 face1，并用标记避免每帧重算。Image pass 的 `texMapSmoothCh()` 手动取 8 角插值，`surfFunc3D/2D` 读回场数据，再由 `map()` 组合银色网、红铜突起、背景墙和材质 id。

质量边界：依赖 cubemap 输出/回读和 face 映射一致，体素分辨率决定细节上限。手册中应和 Asteroid Debris、Voxel Cone Tracing 一起组成 packed volume/cubemap 数据库专题。
