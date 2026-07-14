# Precalculated Voronoi Heightmap

```yaml
id: ldtGWj
name: Precalculated Voronoi Heightmap
author: Shane
source_url: https://www.shadertoy.com/view/ldtGWj
local_folder: assets/love-top-1000/000237-ldtGWj-Precalculated_Voronoi_Heightmap
render_sample: artifacts/render-samples/ldtGWj-Precalculated_Voronoi_Heightmap.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

## 视觉理解

截图是一整块高细节岩石/矿物表面：灰蓝石头带红色裂缝和黄绿高光，凹凸明显，像把程序化 heightmap 当成近距离石材来渲染。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::离散Voronoi邻域搜索
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
函数 f缓冲区A(像素坐标):
    归一化坐标 = 像素坐标 / 分辨率
    上一帧缓存 = f纹理采样(上一帧缓冲区A, 归一化坐标)
    [1] 需要重建 = 缓冲宽度 < 2 或 帧编号 = 0 或 上一帧缓存.a != 分辨率.y
    如果 需要重建:
        细节颜色 = f平滑阶梯(0, 0.5, f纹理采样(细节纹理, 归一化坐标).rgb ^ 2)
        扰动坐标 = 归一化坐标 + f周期坐标扰动(归一化坐标) * 0.01
        [2] 高度 = 0.6*f二阶胞元距离差(5*扰动坐标-0.35) + 0.3*f二阶胞元距离差(10*(扰动坐标.yx+0.5))
        高度 += 0.075*(1-f二阶胞元距离差(25*扰动坐标)) + 0.025*f二阶胞元距离差(60*扰动坐标)
        高度 += 0.1*f亮度(细节颜色)
        返回 (f最小值(高度/1.1, 1), 分辨率.y)
    返回 上一帧缓存
函数 f场景值(空间点):
    [3] 高度 = f纹理采样(当前帧缓冲区A, f小数部分(空间点.xy/2), 采样偏置=-100).r
    返回 1 - 空间点.z - 0.1*高度
函数 f追踪表面(射线起点, 射线方向):
    行进距离 = 0
    最多循环 32 次:
        场值 = f场景值(射线起点 + 行进距离*射线方向)
        [4] 如果 场值 < 0.001: 结束循环
        行进距离 += 0.7*场值
    返回 射线起点 + 行进距离*射线方向
函数 f图像输出(像素坐标):
    [5] 射线方向, 射线起点, 灯光位置 = f构造摆动相机与随行灯光(像素坐标, 时间)
    表面点 = f追踪表面(射线起点, 射线方向)
    [6] 几何法线 = f四面体差分法线(表面点, f场景值, 0.001)
    材质色 = f三向纹理投影(细节纹理, 表面点, 几何法线, 1)
    遮蔽 = f五点环境遮蔽(表面点, 几何法线) * f五点曲率暗化(表面点)
    [7] 颜色 = f合成漫反射镜面菲涅耳(材质色, 几何法线, 射线方向, 灯光位置) * 遮蔽
    输出颜色 = (f平方根(f限制(颜色, 0, 1)), 1)
```

### 逻辑梳理

1. Buffer A 的通道 0 读取上一帧自身，通道 1 读取外部细节纹理；首帧、缓存无效或分辨率高度变化时重建整张高度图，否则原样复制上一帧。
2. 重建时先对坐标做可重复的周期扰动，再叠加四层二阶 Voronoi 和一层纹理灰度。Buffer A 的 RGB 保存高度，A 保存 `iResolution.y` 生命周期标记。
3. Image 的通道 0 读取当前帧 Buffer A，通道 1 读取同一张外部纹理。`heightMap` 手动对 `p.xy/2` 取小数部分，让不具备环绕语义的缓存重复铺设。
4. `map` 把二维高度解释成沿 z 轴位移的平面残差；主射线最多推进 32 次，残差低于 `0.001` 时停止，步长只取残差的 70%。
5. 循环结束后无论真正命中还是耗尽预算，代码都在最终点重建法线、AO 和曲率，没有独立的未命中标记。
6. 外部纹理通过三向投影提供矿物底色；高度缓存同时参与几何、法线、AO 和曲率，因此裂缝位置在各层中保持一致。
7. 漫反射、16 次幂镜面、两种菲涅耳近似、距离衰减、AO 与曲率共同形成最终石材，并在输出前做平方根伽马近似。

### 关键算法

**1. 缓存生命周期由自反馈像素携带。** Buffer A 每个像素先采一次 `iChannel0` 得到 `tx0`，再计算 `textureSize(iChannel0,0).x < 2 || iFrame == 0 || tx0.w != iResolution.y`。最后一项把分辨率高度当作缓存版本号；源码旁注把 W 说成“heightmap value”，但实际写入的是 `iResolution.y`。重建帧写新高度，其他帧直接返回 `tx0`，所以这是缓存复用而不是时间累积模拟。

**2. 四层二阶 Voronoi 只在缓存重建时支付。** `voronoi` 对当前二维格周围固定 `3×3` 九个候选计算平方距离，维护最近值 `F1=d.x` 与次近值 `F2=d.y`，输出 `F2-F1`。这里接入[离散 Voronoi 邻域搜索](../公共逻辑/离散Voronoi邻域搜索.md)，但本例只要平方距离的前两名，不保存获胜格。四个频率层分别是 `5、10、25、60`，权重为 `0.6、0.3、0.075、0.025`，其中 25 倍层被反相；每次重建每像素执行 4 次 Voronoi、36 次 `hash22`，另采通道 1 一次。`hash22` 内的 `mod(p,5)` 与整数频率共同保证周期衔接。

**3. 缓存样本被解释为 z 向高度，而非通用三维 SDF。** Image 中

```glsl
return texture(iChannel0, fract(p/2.), -100.).x;
return 1. - p.z - c*.1;
```

令表面满足 `z = 1 - 0.1h(x,y)`。`fract` 明确实现二维重复，`-100` 是极端负采样偏置，使采样趋向最细 mip。返回值是沿 z 轴的高度残差，不是到斜面的欧氏距离；这也是它与三角网格高度场遍历、通用 SDF 求交的边界。

**4. 32 步循环是缩步残差追踪。** 本例沿射线更新 `t <- t + 0.7d`，当 `d<0.001` 停止；公共的命中/推进关系见[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。由于 `d` 不是严格距离，0.7 用来降低越过表面的风险。源码没有最大距离判断，也没有在 32 步耗尽时返回失败；因此预算耗尽仍会把最后位置当表面着色，这是明确的数值边界。

**5. 相机运动保持高度图坐标连续。** 射线由 `normalize(vec3(fragCoord-resolution/2, focal))` 生成，焦距取 `min(0.75*height,600)`；随后只旋转 `rd.xy`。射线起点为 `(time/2, cos(time/8), 0)`，灯光位于相机后侧附近。时间主要让采样位置沿 x 移动，高度缓存本身在初始化后静止。

**6. 一次着色会多次重读同一张高度缓存。** 主追踪最多 32 次 `map`；四面体法线 4 次、AO 5 次、曲率 5 次，共最多 46 次 `map`，再加表面材质处一次独立 `heightMap`，即最多 47 次 Buffer A 纹理读取。三向底色另对通道 1 采 3 次。三向投影原理见[无 UV 表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)；本例只用它取颜色，几何法线仍来自高度场四面体差分。

**7. 石材亮度不是单一法线光照。** `oC` 先按高度 `c` 和法线分量作偏色，再叠加四次幂漫反射、16 次幂镜面、Schlick 镜面抑制和红蓝菲涅耳边光，最后乘距离衰减、AO 与曲率。曲率用四个偏移 `map` 与中心值的离散差暗化沟槽；AO 沿法线采 5 个距离，权重每次减半。它们都读取同一高度缓存，所以暗槽、高光和真实起伏不会彼此漂移。

### 难点效果怎样形成

最难的是把“缓存工作流”与“石材外观”同时维持一致。四层 Voronoi 决定大块、破碎边界和细颗粒；0.1 的几何振幅把它变成真实轮廓；重复采样得到的法线、AO、曲率负责让沟槽可见；三向纹理、镜面和菲涅耳再补充矿物色与边缘亮度。任何一层单独看都不像最终石材。

如果删除 Buffer A 的三层高频 Voronoi，只保留 5 倍主层，平面的真实起伏、法线、AO 与光照仍然工作，但小裂纹和颗粒会消失，表面退化为尺寸均一的大石块。如果进一步把 `map` 中的 `c*.1` 改成 0，三向纹理颜色仍在，真实轮廓、由几何产生的法线变化和沟槽遮蔽会一起消失，只剩贴在平面上的材质图案。

本例是“预计算二维高度图 + z 向残差追踪”的近景材质案例，不是大地形，也不是前两篇那种逐三角精确遍历。它依赖固定周期缓存和高频锐采样；扩大到远景时会暴露重复、缺少 LOD 与掠射角不稳定问题。

## 其他信息

### 可复用技巧

- 重的程序纹理可先放进 buffer 预计算，再作为 heightmap 重复采样。
- 多尺度 Voronoi 很适合生成石块、裂缝和矿物颗粒。
- 对高度平面 raymarch 只需要少量步数，因为几何结构很直接。
- 曲率和 AO 可让没有真实阴影的近景表面也有深沟暗部。

### 局限

- 注释引用了 tri-planar/GPU Gems 和 IQ Voronoi 思路，复用时要保留来源。
- 这是局部材质表面，不是完整地形系统。
- Heightmap buffer 不 wrap，需要手动 `fract` 处理重复。

### 教学拆解建议

- 教学书中和 Texture Better Filtering、terrain heightfield、Voronoi pattern 交叉引用。
- 可补“Buffer A 预计算 heightmap -> Image pass heightfield raymarch”的数据流图。
- 前端标签建议补 precalculated-heightmap、tileable-voronoi、triplanar-material。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。

学习要点：
- 这条是“重程序纹理预计算 -> heightfield raymarch -> 近景材质着色”的工作流样本。
- Buffer A 用 tileable 二阶 Voronoi、多尺度混合和分辨率标记生成可重复 heightmap。
- Image pass 手动 `fract` 采样 heightmap，并把 XY 平面沿 z 方向抬起成可追踪高度场。
- 四面体法线、AO、Nimitz curvature 和 tri-planar 纹理共同把高度图变成有深沟和矿物边缘的表面。
- 它是局部近景材质表面，不是大地形系统；扩展时还需要 LOD、mipmap 和跨 tile 连续性。

练习方向：
- 写一个 Buffer A 预计算 heightmap，先只输出 tileable Voronoi 二阶距离差，并用 `fract/mod` 验证边界可重复。这个阶段只看高度，不加入材质和 raymarch。
- 叠加大尺度石块、中尺度破碎、小尺度颗粒三层高度，并输出每一层贡献和最终混合结果。练习中标清每层控制的是主块面、裂缝还是矿物颗粒。
- 在 Image pass 把 heightmap 作为 z 向位移平面 raymarch，比较“每次实时计算 Voronoi”和“采预计算 buffer”的采样成本。这个对照能说明为什么重程序纹理适合先烘到 buffer。
- 加入四面体法线、AO 和 curvature 暗化，观察裂缝暗部如何增强。先输出 normal/AO/curvature 三张调试图，再做最终矿物材质。
- 用 tri-planar 纹理或程序色带替换纯色材质，整理 heightmap 与表面着色的分工：heightmap 负责凹凸结构，材质层负责色相、边缘高光和表面颗粒。
- 做初始化和 resize 测试。改变分辨率或清空 Buffer A，检查 heightmap 是否重新预计算、是否出现旧帧残留。预计算 buffer 的工程风险在状态生命周期，而不只是公式。
- 做材质 close-up 与远景对照。同一 heightmap 在近景矿物表面和远景地形下分别渲染，观察缺少 LOD/mipmap 时的闪烁、重复和尺度问题。
- 做一个扩展边界清单：局部材质表面可以这样处理；如果要扩成大地形，需要 LOD、mipmap、tile 连续性和真实高度单位。避免把近景材质样本误用成地形系统。

### 学习拆解与前端展示补充

- 学习入口应是“预计算程序纹理到可渲染 heightfield”。这篇的价值不只是 Voronoi 石头纹理，而是展示一个完整工作流：Buffer A 先烘复杂高度，Image pass 再把它当高度场追踪、求法线、算 AO、做材质。
- 前端应把数据流拆成三段：`Buffer A heightmap`、`Image heightfield raymarch`、`material shading`。第一段看多尺度 Voronoi 如何形成裂缝和颗粒，第二段看高度如何变成 z 向表面，第三段看 normal/AO/curvature/tri-planar 如何把高度变成矿物质感。
- 调试图建议包括大尺度 Voronoi、中尺度破碎、小尺度颗粒、最终 height、raymarch step count、normal、AO、curvature、tri-planar blend weight。这样用户能区分“结构来自高度图”和“质感来自着色层”。
- 可交互参数建议包括 tile 周期、各层 Voronoi 权重、高度幅度、raymarch 步数、AO 半径、curvature 强度、Fresnel/specular 强度和纹理缩放。还应提供“实时计算 Voronoi vs 采预计算 buffer”的性能对照。
- 前端展示建议：把它做成“预计算高度场工作流”案例，顶部显示 Buffer A 缩略图和初始化/resize 标记，主视图显示最终材质，侧栏展示 height/normal/AO/curvature 分层；特别标注它是近景材质表面，不是大地形系统。

### 二次复查记录

Precalculated Voronoi Heightmap 是“把昂贵程序纹理移到 buffer，再作为 heightfield 渲染”的非常实用样本。它不是完整地形，也不是普通材质贴图展示；核心价值在于把多层 Voronoi 先烘到 Buffer A，每帧主 pass 只做一次 height lookup，从而让复杂高度纹理可以参与 raymarch、法线、AO 和曲率计算。

Buffer A 的 `hash22` 先 `mod(p,5.0)`，这是 tileable Voronoi 的关键；`voronoi` 返回二阶距离差 `d.y-d.x`，适合产生石块边界和裂纹。初始化逻辑用 `iFrame==0`、buffer 尺寸和 alpha 中存的 `iResolution.y` 判断是否重算，重算时把 UV 轻微周期扰动，再混合 `voronoi(p*5-.35)`、`voronoi((p.yx+.5)*10)`、`1-voronoi(p*25)`、`voronoi(p*60)` 和输入纹理灰度细节。`fragColor.w` 存分辨率标记，不是高度。

Image pass 的 `heightMap(p)` 只采 `texture(iChannel0, fract(p/2.), -100.).x`，说明 buffer 不自动 wrap，需要手动 `fract`。`map` 则是一个 z 向平面高度场：`1.0 - p.z - c*.1`。因为几何只是近景 height plane，32 步 raymarch 足够。命中后用 IQ 四面体法线、5 次 AO、Nimitz curvature 暗化沟槽，再用 GPU Gems 风格的 `tex3D` 做 tri-planar 纹理混合。

教学时要强调它是“工作流样本”：预计算、可重复纹理、heightfield raymarch、曲率/AO、三平面贴图共同构成了近景石材表面。复用时可以替换 Voronoi 为其他重纹理，例如地形、裂纹、侵蚀或模拟缓存；如果要大地形，需要 LOD、mipmap、跨 tile 连续性和更明确的高度单位。

### 质量审计记录

审计结论：这篇应归入 multipass preprocessing / tileable Voronoi heightfield / material close-up。它不是大地形系统，而是把昂贵程序高度纹理先烘进 Buffer A，再在 Image pass 中当近景 height plane raymarch 和着色。

教学手册中建议按工作流讲：Buffer A 的 `hash22` 用 `mod(p,5.)` 保证 Voronoi 可重复，初始化时混合多尺度二阶 Voronoi 与输入纹理灰度生成 heightmap，并用 `fragColor.w=iResolution.y` 做 resize/初始化标记；Image 的 `heightMap` 手动 `fract(p/2.)` 采 buffer，`map` 把 XY 平面沿 z 方向抬起；命中后用四面体法线、5 次 AO、Nimitz curvature、GPU Gems 风格 tri-planar `tex3D` 和 Fresnel/specular 做出矿物质感。

质量边界：源码注释引用 IQ Voronoi、GPU Gems tri-planar、Nimitz curvature 等来源，复用时要保留来源链。它适合作为“重程序纹理如何变成可渲染 heightfield”的工作流样本；若扩展到大地形，需要 LOD、mipmap、tile 连续性和物理高度单位。
