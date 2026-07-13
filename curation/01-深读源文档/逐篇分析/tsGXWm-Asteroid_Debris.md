# Asteroid Debris

```yaml
id: tsGXWm
name: Asteroid Debris
author: Shane
source_url: https://www.shadertoy.com/view/tsGXWm
local_folder: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris
thumbnail: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

## 视觉理解

本地缩略图是蓝紫色空间隧道中的小行星碎石带：大量岩石沿镜头方向分布，近处岩石有坑洼表面和粉红/蓝色边缘光，远处以雾化方式汇聚到亮点。它应归入 asteroid field、space tunnel、cubemap-packed distance fields、raymarched debris，而不是生物或抽象图案。

原始标签包括：3d, volume, raymarch, cube, space, map, field, rock, asteroid。

原始描述线索明确说明：用一个 cubemap face 存几种 3D distance field，再实时读取并 raymarch 小行星场。这个数据打包技巧是本条的核心。

## 代码理解与教学拆解

### Pass 与数据流

代码结构为 cubemap + image，复杂度为 high。`Cube A` 预计算并打包三种 3D 等值场，`Image` 用平滑 3D 读取重建距离场并 raymarch。

主要技术归类应收敛为：cubemap data packing、3D distance field atlas、voxel field precomputation、asteroid field raymarching、Voronoi/gradient noise rocks、trilinear interpolation from cubemap face、triplanar rock texture、bump mapping、space fog/glow。

- GLSL 行数：1096
- GLSL 字节数：42100
- 主要函数名：`BlurTri`, `Voronoi`, `bumpSurf3D`, `calcAO`, `convertCoord`, `doBumpMap`, `fBm`, `fBm2`, `getView`, `gradN3D`, `hash33`, `hash33G`, `hash41`, `mainCubemap`, `mainImage`, `map`, `n3D`, `normal`, `path`, `rot2`, `smax`, `smaxExp`, `smin`, `sminExp`, `softShadow`, `tMap`, `tMapSm`, `tex3D`, `texMapSmooth`, `trace`, `tx`

- bufferReads: 0
- textureSamples: 0
- loops: 12
- noiseMentions: 42
- raymarchMentions: 2
- sdfMentions: 10
- lightingMentions: 26
- derivativeMentions: 19

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |
| Common | common | `common.glsl` | - | - |

核心链路：

- `common.glsl` 先解释 3D 坐标如何塞进 1024x1024 cubemap face：使用 100x100x100 voxel cube，Z 切片按 10x10 小方块铺在一张 face 上，RGB 三通道分别存三种等值场。
- `convertCoord` 把 cubemap face 的 2D uv 还原成 0..1 的 3D 坐标；`tMap`/`tMapSm`/`texMapSmooth` 把场景 3D 坐标映射回 cubemap face，并做 8 邻域三线性插值。
- `cubemap.glsl` 的 `mainCubemap` 初始化时计算三组昂贵场：梯度噪声基础场、Voronoi/gradient 混合中频场、另一组 Voronoi 结构场，并把结果写入 RGB；alpha 写分辨率作为初始化标记。
- `image.glsl` 的 `map` 读取低频和高频 packed fields，把小行星吸附到主密度结构上，再用 `smax` 从中间切出沿 `path(z)` 的飞行隧道。
- `trace` 对 `map` 做 raymarch，并在步进过程中用全局 `glow3` 累积蓝色发光感。
- 命中后用 `doBumpMap` 从 packed field 取坑洼 bump，`tex3D` 对岩石纹理做三平面映射，结合 AO、伪阴影、diffuse/specular/fresnel、fog 和 glow 输出空间碎石画面。

它继承了 `Geometric Cellular Surfaces` 的核心思路：先在 Cube A 生成昂贵 3D field，再在 Image pass 读回。但本例的差异很明确：体数据不是 160³ RGBA x-pack，而是 100³ 体素按 z 切片铺成 10x10 atlas，RGB 三个通道存三种不同场；最终 `map()` 把这些场吸附成小行星密度，并用 `path(z)` 切出可飞行隧道。

### 核心函数与带注释代码

Common 的 atlas 协议很适合先单独画图。`convertCoord()` 把 cubemap face 的 2D 像素还原为 100³ 体素坐标：每个 100x100 tile 是一个 z slice，10x10 tile 正好容纳 100 层 z。

```glsl
const vec3 size = vec3(100);
vec2 cubeMapRes = vec2(1024);

vec3 convertCoord(vec2 p) {
  p *= cubeMapRes;
  float z = floor(p.x / 100.0) + floor(p.y / 100.0) * 10.0;
  return vec3(mod(floor(p.xy), 100.0), z) / 100.0;
}
```

`tMap()` / `tMapSm()` 是从 3D 坐标读回 atlas 的反向映射。`p.z` 决定当前 100x100 tile 的列和行，`p.xy` 是 tile 内坐标；最后把 UV 映射到 cubemap 的一个 face 上读取。

```glsl
vec4 tMapSm(samplerCube iCh, vec3 p) {
  vec2 offset = mod(floor(vec2(p.z, p.z / 10.0)), vec2(10, 10));
  vec2 uv = (mod(p.xy, 100.0) + offset * 100.0 + 0.5) / cubeMapRes;
  return texture(iCh, vec3(fract(uv) - 0.5, 0.5));
}
```

`texMapSmooth()` 对 8 个角做三线性插值。它比 nearest 采样贵，但能让 100³ 低分辨率体场在 raymarch 里不出现明显台阶；这也是 Image pass 可以把它当“伪 3D texture”使用的原因。

```glsl
vec4 texMapSmooth(samplerCube tx, vec3 p) {
  vec2 e = vec2(0, 1);
  p *= 100.0;

  vec3 ip = floor(p);
  p -= ip;

  return mix(mix(mix(tMapSm(tx, ip + e.xxx), tMapSm(tx, ip + e.yxx), p.x),
                 mix(tMapSm(tx, ip + e.xyx), tMapSm(tx, ip + e.yyx), p.x), p.y),
             mix(mix(tMapSm(tx, ip + e.xxy), tMapSm(tx, ip + e.yxy), p.x),
                 mix(tMapSm(tx, ip + e.xyy), tMapSm(tx, ip + e.yyy), p.x), p.y), p.z);
}
```

Cube A 初始化时写的不是颜色，而是三个 isovalue。R 通道是低频 gradient noise 骨架，G 通道是 Voronoi 与高频噪声混合的坑洼层，B 通道是另一组 Voronoi 结构 mask；`alpha` 存分辨率标记，避免后续帧重复生成。

```glsl
if (abs(tx(iChannel0, uv).w - iResolution.y) > 0.001) {
  vec3 p = convertCoord(uv);

  gSc = 12.0;
  float c = gradN3D(p * gSc);
  gSc = 24.0;
  c = c * 0.66 + gradN3D(p * gSc) * 0.34;

  gSc = 10.0;
  vec3 v2 = Voronoi(p * gSc, vec3(0));
  gSc = 40.0;
  float c2 = gradN3D(p * gSc);
  c2 = mix(1.0 - smoothstep(0.0, 0.35, v2.x - 0.01), c2, 0.5);

  gSc = 6.0;
  vec3 v3 = Voronoi(p * gSc, vec3(0));
  float c3 = smoothstep(0.0, 0.525, v3.x);

  fragColor = vec4(c, c2, c3, iResolution.y);
}
```

Image pass 的 `map()` 先读低频场形成主密度，再用高频场吸附小行星，最后用 `smax(main, -tun, .25)` 从密集体场中挖出沿 `path(z)` 的通道。这里的隧道不是另一个几何物体，而是从 asteroid field 里切出来的安全飞行空间。

```glsl
vec2 pth = path(p.z);
vec2 dp = (path(p.z + 0.1) - pth) / 0.1;
vec2 a = cos(atan(dp));
float tun = length((p.xy - pth) * a);

vec3 tx3D = texMapSmooth(iChannel0, p / 3.0).xyz;
float main = (tx3D.x - 0.55) / 2.0;

tx3D = texMapSmooth(iChannel0, p * 2.0).xyz;
glow3 = tx3D;

main = smax(main, -(tx3D.z + 0.05) / 6.0, 0.17);
main += (abs(tx3D.x - 0.5) * 2.0 - 0.15) * 0.04;

return smax(main, -tun, 0.25);
```

`trace()` 是常规距离推进，但每步都会触发 packed field lookup；`glow3` 在 `map()` 中更新，trace 中按距离累计 glow，形成蓝紫色空间雾。命中后 `bumpSurf3D()` 再以更高频率读取 G 通道，给岩石表面加坑洼 bump。

```glsl
for (int i = min(iFrame, 0); i < 128; i++) {
  d = map(ro + rd * t);
  if (abs(d) < 0.001 * (t * 0.1 + 1.0) || t > FAR) break;

  glow += 0.04 / (0.0001 + l) * glow3.x;
  t += d * 0.7;             // 场不严格 Lipschitz，步长主动缩短
}

float bumpSurf3D(vec3 p) {
  vec3 tx3D = texMapSmooth(iChannel0, p * 6.0).xyz;
  return tx3D.y;            // G 通道作为坑洼 bump 来源
}
```

### 教学拆解与改写

- 本地渲染时单独检查 Cube A 初始化后的 cubemap face 是否写入稳定。
- 画一张 `3D coord -> 100³ atlas -> cubemap face uv -> texMapSmooth` 的示意图，方便人类学习。
- 如果后续扩展为通用 volume cache，评估 3D texture/texture array 替代 cubemap face 的工程实现。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、星空、星云、行星与宇宙尺度、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

学习要点：
- 核心是 GPU 数据布局：Cube A 把 100^3 体数据按 Z 切片铺进 1024^2 cubemap face，Image pass 像读 3D texture 一样查询它。
- RGB 三通道分别保存不同距离/密度场，一次 texel read 可取回低频密度、中频 Voronoi 坑洼和结构 mask 等信息。
- `convertCoord` 和 `texMapSmooth` 负责 3D 坐标到 atlas UV 的映射与 8 邻域三线性插值，是学习价值最高的代码路径。
- `map` 组合 packed fields 后，再用 `smax` 沿 `path(z)` 切出飞行隧道，既保留碎石密度又避免相机直接撞进岩石。
- 视觉层的 bump、tri-planar 岩石纹理、AO、fog 和 glow 都建立在体数据读取稳定的前提上。

练习方向：
- 先画 `3D voxel -> Z slice atlas -> cubemap face -> texMapSmooth` 数据流图，并标明 100^3 体素、10x10 切片铺排、RGB 三通道和 1024^2 face 的对应关系。
- 只写入/读取一个通道的球形密度场，输出 Z slice、atlas UV、还原后的 3D 坐标和三线性插值误差，确认 cubemap 初始化、分辨率标记和坐标映射都稳定。
- 扩展到 RGB 三个 packed field，分别预览低频密度、中频 Voronoi 坑洼和结构 mask；在 `map` 里逐个打开通道，观察它们如何组合出小行星主体、孔洞和表面破碎。
- 关闭 bump、tri-planar 岩石纹理、fog 和 glow，只看体场 raymarch 的基础碎石分布；再逐层加入 `smax` 路径切隧道、AO/soft shadow 和全局 glow，区分数据层与着色层。
- 将 cubemap atlas 方案改写为真实 3D texture/texture array 伪代码，比较 Shadertoy workaround、引擎实现、采样次数、缓存局部性和可扩展分辨率。
- 教学手册中把它作为“GPU 体数据打包与预计算”案例，而不是普通小行星材质案例；重点讲数据布局、预计算 pass、插值读取和飞行隧道切削。
- 增加 cubemap 初始化审计页。显示 alpha 分辨率标记、当前 frame 是否完成初始化、Cube A 三通道缩略图和 Image pass 读取状态，帮助排查本地渲染器读空数据的问题。
- 做 atlas 坐标反查工具。输入一个 3D 坐标时显示对应 Z slice、tile 行列、cubemap face UV、8 邻域 texel 坐标和三线性权重，把 `convertCoord/texMapSmooth` 变成可验证流程。
- 做通道组合矩阵。分别启用 R/G/B、RG、RB、GB、RGB 七种组合，观察低频骨架、坑洼细节、结构 mask 和最终碎石密度的贡献。
- 做路径切削可视化。显示原始体场、小行星场、`path(z)` 中心线、被 `smax` 切出的飞行隧道和相机安全距离，说明隧道是从体场中切出来的可飞空间。
- 前端学习页建议把它放在 GPU 数据布局章节，优先展示数据流、cubemap face、通道预览和体场读取；最终小行星画面只是这个机制的应用结果。

## 其他信息

### 可复用技巧

- 用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。
- RGB 三通道可一次 texel read 取回多个场：低频密度、坑洼/中频 Voronoi、结构 mask 等。
- 昂贵 Voronoi/gradient noise 可在 Cube pass 初始化时预计算，Image pass 只做插值读取和组合。
- 用路径函数切出飞行隧道，既保证相机不撞岩石，又保留周围密集碎石。
- 体数据读取出来后仍可叠加三平面纹理和函数 bump，让低分辨率 voxel field 看起来更细。

### 局限

- 当前只使用一个 cubemap face 的一部分容量，作者也提到还有更高效的 packing 空间。
- `texMapSmooth` 每次 8 次 texel read，距离函数里重复调用会有成本；扩大体分辨率或增加场数量需要重新权衡。
- cubemap 预计算依赖初始化标记和上一帧内容，本地渲染器需要确认 cubemap feedback 行为与 Shadertoy 一致。
- 物理和光照是视觉近似，真正值得复用的是数据打包和预计算机制。

### 二次复查记录

### 学习定位

这是 1000 个样本里很重要的“GPU 数据布局”案例。它的学习重点不是小行星长得多像，而是如何把昂贵的 3D 噪声/距离信息预计算到 cubemap face，再让 Image pass 像读体纹理一样快速查询。

### 源码确认

`common.glsl` 明确用 `size=vec3(100)` 和 `cubeMapRes=vec2(1024)` 把 100^3 体素铺到一个 2D face 上，`convertCoord` 完成 3D 坐标到 atlas uv 的映射。`cubemap.glsl` 负责初始化/写入体场，RGB 三通道分别保存三套距离或密度信息。Image pass 的 `texMapSmooth` 做 8 邻域插值，`map` 再组合这些场，并叠加路径、bump、glow 和飞行空间。

### 和相邻案例的区别

和常规 raymarch 场景相比，它把距离函数的一部分从实时公式迁移成 texture lookup；和普通 buffer feedback 相比，它不是历史模拟，而是把 cubemap 当只读体数据缓存。它也不同于真正 3D texture 工程实现，因为 Shadertoy 环境下用 cubemap face 规避了资源类型限制。

### 学习建议

建议先画出 `3D voxel -> 2D atlas -> cubemap face -> texMapSmooth` 的数据流，再读视觉渲染。复现时先只读一个通道、关闭 bump 和 glow，确认体数据坐标稳定；本地渲染器要重点检查 cubemap 初始化和 feedback 行为，否则 Image pass 会读到空数据或上一帧残留。

### 质量审计记录

审计结论：这是 cubemap face 预计算 3D distance/volume field 的重要工程案例，应放在 geometry.voxel-grid / packed 3d field atlas 节点。它的核心不是小行星题材，而是在 Shadertoy 缺少 3D texture 的限制下，用 cubemap face 当 2D atlas 存储 100^3 体数据。

教学拆解应先讲数据布局：`common.glsl` 用 Z 切片把 3D voxel cube 铺到 1024x1024 face，RGB 三通道保存不同场；`convertCoord` 和 `texMapSmooth` 在 Image pass 中把 3D 坐标映回 atlas，并做 8 邻域三线性插值。Cube A 负责预计算昂贵的 gradient/Voronoi 场，Image pass 再组合这些场、切出沿 `path(z)` 的飞行隧道，并叠加 bump、tri-planar 岩石纹理、AO、雾和 glow。

质量边界：cubemap 初始化和 feedback 行为对本地渲染器要求较高，读到空数据时视觉会整体失效；`texMapSmooth` 的多次采样也有成本。手册中应优先画数据流图，把它作为 GPU 数据缓存/体纹理替代方案讲。
