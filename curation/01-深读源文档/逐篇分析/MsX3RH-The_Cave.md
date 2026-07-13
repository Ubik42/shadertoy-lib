# The Cave

```yaml
id: MsX3RH
name: The Cave
author: BoyC
source_url: https://www.shadertoy.com/view/MsX3RH
local_folder: assets/love-top-1000/000140-MsX3RH-The_Cave
thumbnail: assets/love-top-1000/000140-MsX3RH-The_Cave/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_triplanar_cave_raymarch_texture_deep
```

## 简介

一个程序洞穴 raymarch 与三平面纹理材质结合的 shader。它用多条随 z 摆动的 2D tunnel field 叠加出洞穴网络，沿相机路径 raymarch 找到阈值边界，再用有限差分估计几何法线；表面材质通过三平面纹理和 normal map 混合获得粗糙岩壁细节，并用简单阴影和中心 wisp 增强穿行感。

在学习地图里，它是“如何让程序 raymarch 场景有真实材质”的案例。洞穴几何本身并不复杂，关键是纹理投影、normal map、三平面混合和阴影如何让抽象场变成岩石空间。

## 视觉理解

缩略图是第一人称视角穿行在岩洞里的画面。洞壁有粗糙岩石纹理、明显凹凸和强烈的方向性光照，中心远处有一个亮点，像灯光或洞口。画面不是光滑的数学隧道，而是带有真实岩壁材质的 cave fly-through。

这个 shader 的价值在于它把程序形体和纹理材质结合起来：洞穴主体由 raymarch 的体积/距离场定义，但表面细节主要来自三张外部纹理和 normal map 采样。它不是纯无贴图 SDF，也不是简单的贴图全屏扭曲，而是“程序洞穴骨架 + 三平面贴图 + 法线贴图光照”的混合案例。

它适合放在“raymarch 场景材质化”章节。很多初学者会先学到灰色 SDF 形体，但一旦要让场景像岩石、墙面、洞穴或金属，就需要学习如何把 procedural geometry 和 texture/material layer 结合。

## 代码理解与教学拆解

### 当前代码阅读

源码是单 Image pass，输入有三张纹理，分别用于不同投影方向的纹理和 normal map。核心不是传统 `map(p)` 返回 signed distance，而是 `Dist2D(pos)` 通过多个随 z 变化的 2D tunnel field 叠加出洞穴截面。

`Position(z,a,b,c,d)` 用 `sin(z*a)*b + cos(z*c)*d` 生成某条隧道中心线在某个 z 切片上的 xy 位置。`Position3D(time, ...)` 把它扩展为三维路径。相机和光源都沿类似的路径前进，因此画面像在弯曲洞穴中穿梭。

`Distance(p, ..., r)` 对单条 tunnel 做横截面贡献：

```glsl
float radius = max(5.0, r + sin(p.z*e.x)*e.y) / 10000.0;
return radius / dot(p.xy-pos, p.xy-pos);
```

它不是常见的“距离越近值越小”的 SDF，而是中心附近值更高、远离中心值更低的场。`Dist2D` 把十条不同参数的 tunnel 贡献加起来，形成复杂洞穴网络。raymarch 时通过 `Dist2D(Pos) < threshold` 判断进入目标壁面/边界区域，之后用 6 次二分回退提升命中精度。

法线通过三维有限差分估计：

```glsl
Dist2D(Pos + eps) - Dist2D(Pos - eps)
```

这给出的是洞穴大形的几何法线。随后代码计算 `tpn` 作为 triplanar blend vector：根据法线的 x/y/z 分量决定更多采样哪一个投影平面，减少普通 UV 展开在洞穴这种复杂表面上的拉伸问题。

`nmap(t, sampler2D tx, float str)` 从纹理亮度差估算法线。主函数分别对 `tuv.yz`、`tuv.xz`、`tuv.xy` 采样三组 normal map，并且用正负坐标双采样减少接缝：

```glsl
nmx = nmap(tuv.yz, iChannel0, nms) + nmap(-tuv.yz, iChannel0, nms);
nmy = nmap(tuv.xz, iChannel1, nms) + nmap(-tuv.xz, iChannel1, nms);
nmz = nmap(tuv.xy, iChannel2, nms) + nmap(-tuv.xy, iChannel2, nms);
```

最终 `nn = normalize(nmx*tpn.x+nmy*tpn.y+nmz*tpn.z)` 把三平面 normal 混成局部表面法线，用来计算漫反射。阴影则沿光方向采样 15 次，如果中途 `Dist2D` 再次进入阈值，就认为被遮挡。最后同样用三平面采样混合 diffuse texture，并乘以 diffuse + ambient。

画面中心的白色 wisp/highlight 来自 `pow(dot(normalize(Pos-oPos), normalize(lp-oPos)), 5000.0)`，它强调相机方向与光源方向几乎重合的细窄高光。

### 教学拆解

建议按六步读：

1. 先读 `Position`。它定义隧道中心线如何随 z 摆动。
2. 再读 `Dist2D`。十条 tunnel field 叠加后，洞穴截面才变复杂。
3. 再读 raymarch 主循环和二分回退。它不是标准 sphere tracing，而是固定步进后查阈值。
4. 再读有限差分法线。几何法线只负责大形，不负责岩石细节。
5. 再读 `tpn` 和三组纹理采样。这里是避免洞穴 UV 拉伸的核心。
6. 最后读 normal map、shadow 和 wisp。它们决定岩壁凹凸和空间光感。

练习时可以先把三平面 texture 关闭，只显示几何法线；再恢复 diffuse texture 但关闭 normal map；最后打开 normal map，对比岩壁真实感的提升。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。

学习说明：

一个程序洞穴 raymarch 与三平面纹理材质结合的 shader。它用多条随 z 摆动的 2D tunnel field 叠加出洞穴网络，沿相机路径 raymarch 找到阈值边界，再用有限差分估计几何法线；表面材质通过三平面纹理和 normal map 混合获得粗糙岩壁细节，并用简单阴影和中心 wisp 增强穿行感。

在学习地图里，它是“如何让程序 raymarch 场景有真实材质”的案例。洞穴几何本身并不复杂，关键是纹理投影、normal map、三平面混合和阴影如何让抽象场变成岩石空间。

学习要点：
- 洞穴/隧道可以按 z 切片定义 2D 中心线场，再沿 z 方向推进相机。
- 固定步进 + 二分回退适合非标准距离场，尤其当函数不是严格 SDF 时。
- Triplanar mapping 可以给无 UV 的 raymarch 表面贴上纹理。
- 正负坐标双采样能缓解某些重复纹理在投影边界的接缝。
- 几何法线和纹理 normal map 是两层信息：前者决定洞穴大形受光，后者负责岩壁细碎凹凸。
- 这个案例的真实感主要来自材质投影和 normal map，而不是洞穴场本身有多复杂。

练习方向：
- 第一阶段写洞穴骨架。先做一条随 z 摆动的中心线，再用多个 2D tunnel field 在不同 z 切片叠加出可穿行管道；只输出阈值命中区域、field 值和几何法线，确认洞穴骨架来自程序场而不是贴图。
- 第二阶段处理非严格距离场命中。用固定步进检测 `Dist2D` 是否进入阈值，再加 5-6 次二分回退，比较回退前后的边界抖动、漏命中、表面稳定性和步数。这里要明确它不是严格 SDF sphere tracing，而是非标准场的经验命中法。
- 第三阶段建立路径相机。只输出几何 normal 和简单漫反射，确认洞穴大形已经能读出空间；然后把相机和光源都绑定到类似路径上，观察飞行穿洞感如何由路径中心线驱动。
- 第四阶段加入 triplanar diffuse。先不加 normal map，只用 x/y/z 三个投影方向把岩石纹理投到无 UV 的 raymarch 表面上，同时调试 `tpn` 权重、投影切换区域和纹理尺度，检查法线变化处是否出现接缝。
- 第五阶段加入 normal map。用纹理差分或 normal texture 增强岩壁细节，对比几何法线、纹理法线、混合法线三版。学习者需要看到几何法线决定大形受光，normal map 决定岩壁粗糙。
- 第六阶段测试接缝修复。加入正负坐标双采样或等价处理，观察重复纹理在投影边界和负坐标区域的接缝是否减少。这个练习适合讲三平面投影的工程细节。
- 第七阶段补阴影和中心 wisp。逐层加入阴影、中心雾光/尘埃、远处衰减和轻微后期，对比无贴图、仅 diffuse、diffuse+normal、完整材质四种画面。真实感主要来自材质投影和法线贴图，不是洞穴场本身极复杂。
- 第八阶段写资源边界。纹理资源授权、分辨率、尺度和替换后的视觉变化必须单独检查；该案例适合学习 raymarched cave materialization，不适合作为纯程序无资源洞穴模板。

### 学习拆解与前端展示补充

- 推荐学习定位：这是“程序 raymarch 场景如何材质化”的核心样本，适合在基础 SDF/非严格场命中之后学习 triplanar diffuse 与 normal map。
- 前端分层建议：显示洞穴 field、固定步进命中、二分回退、几何法线、triplanar 权重、diffuse 贴图、normal map、阴影和中心 wisp。
- 关键对照：无纹理几何、只开 diffuse、diffuse+normal、完整阴影四种模式应并排，帮助用户看到真实感主要来自材质层。
- 资源边界：该案例高度依赖三张纹理，纹理尺度和授权都会影响可复用性；页面应标记为 texture-dependent。
- 前端展示建议：做成“无 UV 洞穴材质化页”，预览旁提供三平面投影权重热图、法线层开关和贴图资源说明。

## 其他信息

### 可复用技巧

- 洞穴/隧道可以按 z 切片定义 2D 中心线场，再沿 z 方向推进相机。
- 固定步进 + 二分回退适合非标准距离场，尤其当函数不是严格 SDF 时。
- Triplanar mapping 可以给无 UV 的 raymarch 表面贴上纹理。
- 正负坐标双采样能缓解某些重复纹理在投影边界的接缝。
- 几何法线和 normal map 法线分层处理，比只靠几何差分更容易表现岩壁细节。

### 局限

- 依赖三张外部纹理，本地数据库要把它归为 texture-dependent 案例。
- `Dist2D` 不是严格 SDF，所以 march 参数和 threshold 比较经验化。
- 纹理和 normal map 决定了大量视觉质量，替换素材会显著改变效果。
- 源码未看到明确许可声明，复用纹理和代码都需要单独审查。

### 二次复查记录

这条应放在“程序几何如何材质化”的核心章节。它的洞穴骨架不是标准 SDF，而是 `Dist2D` 把十条随 z 摆动的 tunnel field 相加，固定步进检测是否进入阈值，再用 6 次二分回退细化命中点。这个结构适合非严格距离场：不要求每一步都是安全步长，只要求能找到稳定边界。

真正让画面像岩洞的是材质层。几何法线由 `Dist2D` 有限差分得到，只负责大形；`tpn` 根据法线分量生成 triplanar 权重；`nmap` 从三张纹理亮度差估 normal map，并对正负坐标双采样来缓解投影接缝。最终 diffuse texture 和 normal map 都按三平面混合，岩壁细节大部分来自这里。

教学时可以和 `Another Cloudy Tunnel 2`、`Traced Minkowski Tube` 对照：一个是 texture-driven 硬洞壁，一个是体积云雾通道，一个是解析规则管道。它适合讲“无 UV raymarch 表面如何贴纹理和法线”，而不是讲严格 SDF 建模。复用时必须检查三张纹理授权与替换后的材质尺度。

### 质量审计记录

审计结论：这是非严格 tunnel field raymarch 与 triplanar diffuse/normal map 材质结合的洞穴案例，源码没有明确统一许可证且依赖三张外部纹理。它应放在 natural.terrain-landscape / raymarched cave materialization 节点，而不是纯 SDF 几何或全贴图后处理。

教学拆解应先分清几何和材质：`Position/Dist2D` 用多条随 z 摆动的 2D tunnel field 定义洞穴骨架，固定步进和二分回退寻找阈值边界；有限差分法线只描述大形；`tpn` 根据法线生成 triplanar 权重，`nmap` 从三张纹理亮度差估算 normal map，diffuse 与 normal 都按三平面混合，最后阴影和中心 wisp 强化穿行感。它很好说明真实感往往来自材质层，而不只是距离场本身。

质量边界：`Dist2D` 不是严格 SDF，march 参数经验化；纹理授权和替换后的尺度都要单独检查。手册中应做“关闭纹理/关闭 normal/完整材质”的对比，帮助学习者看懂材质层贡献。
