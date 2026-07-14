# Portal 1

```yaml
id: tl3GW2
name: Portal 1
author: tmst
source_url: https://www.shadertoy.com/view/tl3GW2
local_folder: assets/love-top-1000/000182-tl3GW2-Portal_1
render_sample: artifacts/render-samples/tl3GW2-Portal_1.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

## 视觉理解

截图是红色荒漠地形中的递归门框：金属/紫色边框包围一块同场景画面，里面又有更小的门框，形成 Escher-Droste 式无限嵌套。远处有紫色天空和山脊，门框表面有高光和反射。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加（本例以连续线性插值替代加权求和）
引用 公共逻辑::SDF 光线步进与几何缓冲
函数 f缓冲区A(像素坐标):
    纹理坐标 = 像素坐标 / 分辨率
    [1] 地形高度 = f多频信号叠加(纹理坐标, 4层, 频率倍率=0.3, f层合成=f线性插值权重0.8)
    星点 = f阈值化噪声(纹理坐标 * 1024, 阈值=0.95)
    输出颜色 = (地形高度, 地形高度, 星点, 0)
函数 f折叠屏幕坐标(屏幕点, 子框尺度, 相位):
    扭曲点 = f复指数(f复数乘((1, f对数(子框尺度)/2π), f复对数(屏幕点)))
    [2] 折叠点 = f按共同整数尺度折回基本域(扭曲点 * 子框尺度^相位, 子框尺度)
    返回 折叠点
函数 f地形与天空(射线起点, 射线方向, 门框, POM步数):
    平面距离 = f射线平面求交(射线起点, 射线方向, 高度=-3)
    如果 平面距离 < 0: 返回 f天空着色(射线方向, 通道0)
    最大纹理偏移, 最大位置偏移 = f视差偏移范围(平面命中点, 射线方向, 深度=4.8)
    [3] 深度比例 = f视差首交叉(通道0.R, POM步数, 最大纹理偏移)
    位移点, 位移纹理坐标 = f应用视差偏移(深度比例)
    如果 f距离(射线起点, 位移点) >= 50: 返回 f天空着色(射线方向, 通道0)
    法线 = f四邻域高度法线(通道0.R, 位移纹理坐标)
    阴影 = f门框软阴影(位移点, 灯光方向, 最多10步)
    返回 f地形光照与雾(位移点, 法线, 阴影 * (1-深度比例))
函数 f场景(折叠点):
    相机射线, 门框四角, 灯光 = f构造运动相机与门框(折叠点)
    [4] 门框命中 = f光线步进命中(相机射线, f圆角四边边界距离, 30, 0.005, 50)
    如果 门框命中.有效:
        反射方向 = f反射(入射方向, f门框解析法线(门框命中点))
        反射景物 = f地形与天空(门框命中点, 反射方向, 门框, 40)
        返回 f门框高光(门框命中点) + 0.8 * 反射景物
    返回 f地形与天空(相机位置, 相机射线, 门框, 100)
函数 f主图像(像素坐标):
    屏幕点 = f等比归一化(像素坐标)
    折叠点 = f折叠屏幕坐标(屏幕点, f子框尺度(), f时间或鼠标相位())
    [5] 场景颜色 = f场景(折叠点)
    输出颜色 = f暗角(像素坐标) * 场景颜色
```

### 逻辑梳理

1. Buffer A 先生成一张当前帧程序纹理，R、G 都保存同一个多尺度高度值，B 保存稀疏星点；它没有输入，也没有读取上一帧。
2. Image 读取 Buffer A 作为 `iChannel0`，采样器为线性过滤、重复寻址和垂直翻转；R 同时驱动地形视差与颜色扰动，G/B 只进入云和星空。
3. 每个屏幕点先经过复对数/复指数扭曲，再按子框尺度折回一个基本域；缩放相差整数层级的点因此落到同一场景坐标。
4. 折叠后的坐标只构造一次相机射线。门框用圆角四边边界距离最多步进 30 次，决定当前像素走门框材质分支还是普通地形/天空分支。
5. 地形分支先求射线与平面的解析交点，再沿视线在 Buffer A 的 R 高度中找首个深度交叉，由交叉位置重建颜色和四邻域法线。
6. 近处地形再计算门框软阴影、Blinn-Phong 光照和距离雾；没有正向平面交点或位移点过远时改用 G/B 生成的云层与星空。
7. 门框命中时只对反射射线再调用一次地形/天空着色，最后叠加紫色边框高光和暗角；画中的嵌套门框来自坐标折叠，并非递归调用场景或读取先前画面。

### 关键算法

**1. Buffer A 的多尺度通道生产。** 复用[多频信号叠加](../公共逻辑/多频信号叠加.md)的多尺度骨架，但 `fbm` 从频率 256 开始，每层把坐标乘 `0.3`，并连续执行 `mix(旧值, 新噪声, 0.8)`，不是标准的升频加权和；四层最终权重约为 `0.008、0.032、0.16、0.8`，所以低频层主导山体。`fbmWithBorder` 会完整调用两次四层 `fbm`，星点再调用一次噪声；每个 Buffer A 像素共 9 次 `noise`、36 次哈希，输出 `R=G=heightTerrain`、`B=starIntensity`。这是无反馈的生产 Pass，Image 在同一帧读取其结果。

**2. 一次求值的 Droste 坐标折叠。** `twist` 计算复幂 `exp(r·log(p))`，其中 `r=(1, log(a)/(2π))`、`a` 默认是 `0.25`；`droste` 再令 `u=log(|p|)/log(a)`，从两个分量同时减去 `min(floor(u.x), floor(u.y))`。因此 `droste(a·p)=droste(p)`，不同整数缩放层被折回同一基本域。这里没有分形轨道、orbit trap、逃逸或收敛循环，`twist` 与 `droste` 各只调用一次；中心 `p=0` 仍是复对数奇点。嵌套感来自坐标重复，不是 framebuffer 反馈或多相机递归。

**3. 平面上的视差首交叉，而非分形距离估计。** `getParallaxDepthFactor` 在 `t=0..1` 上最多检查 `steps+1` 个深度样本，寻找首个 `tCur > 1-height(uv(tCur))`，随后在前后两点间线性插值；普通射线用 100 步，门框反射用 40 步。`bumpTex` 每次做两次通道 R 查询，交叉后颜色再调用一次、四邻域法线再调用四次，所以近地形最多为 212/92 次 `textureLod`；若位移点超过 50 后又退回天空，还会增加 2 次 G/B 查询，最坏为 214/94 次。它是在平面上求高度层交叉，不是可供 sphere tracing 的 SDF，也不传播导数。

**4. 门框距离步进与两种终止。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。`sdQuadBoundary` 先求点到四条有限边的最近点，再减半径 `0.2`，形成圆截面的细框；`hitObject` 最多查询 30 次，距离低于 `0.005` 命中，累计行程超过 50 或耗尽预算则未命中。地形照明中的 `hitShadow` 另用填满四边形的 `sdQuad` 最多查询 10 次，并以 `|d|/(0.02·travel)` 累积软阴影。主步进每像素调用一次，阴影步进只在近地形分支调用；门框法线则由最近边点解析得到，无额外差分查询。

**5. 单次场景着色的分支成本。** `scene` 每像素恰好调用一次：先执行门框步进，再二选一调用 `terrainAndSky`，门框像素使用反射起点和 40 级 POM，其他像素使用相机起点和 100 级 POM。Image 只有 `iChannel0=Buffer A`，没有历史帧、orbit trap 或隐藏的第二次场景合成。最终暗角只乘颜色，不参与几何；鼠标只改变 `a` 和折叠相位，因而改变递归框大小与层级位置而不增加调用次数。

### 难点效果怎样形成

- 递归门框由“整数尺度坐标折叠 + 运动相机/门框几何 + 单次场景着色”共同形成。只看截图容易误以为画面递归采样，实际上每个像素最终只查询一个折叠坐标；这也解释了内层框能重复构图，却不能产生真实跨空间遮挡。
- 红色峡谷由平面交点、Buffer A 低频高度、POM 首交叉、四邻域法线、门框阴影和雾叠加而成。它保留的是位移表面的明暗与遮挡错觉，不会像真实几何那样正确改变所有掠射轮廓。
- 金属框由圆角边界 SDF 决定轮廓，解析最近点法线决定高光，再用一条反射射线查询同一套地形/天空；这里的反射是一次环境查询，不会继续穿过下一层 portal。
- 可验证删层：把 `droste(twist(p))` 替换为原始 `p` 后，地形、天空、门框 SDF、反射和光照全部保留，但画面只剩一层普通门框，样张中的逐级缩小嵌套完全消失。若只删除 Buffer A 的 B 通道，地形和云仍在，天空中的稀疏星点消失。

## 其他信息

### 可复用技巧

- Droste 效果核心是对屏幕坐标做 `log -> fract scale -> exp`，与场景渲染可分离。
- 门框这种薄边界物体适合用 quad boundary distance，而不是完整盒体。
- Buffer A 生成的噪声纹理可同时服务 terrain bump、cloud 和 stars。
- 递归画面不一定要真正递归渲染，可以靠坐标域重复制造视觉递归。

### 局限

- POM 和门框 SDF 都在 Image pass 内完成，代码耦合较强。
- 门内内容是坐标变换后的同一帧，不是多层真实场景递归。
- 鼠标会改变子矩形尺寸和 Droste 参数，静态截图只记录默认状态。

### 当前代码阅读

两 pass。Buffer A 生成程序纹理：R 通道供 terrain bump/height，G/B 通道供 sky cloud/star。Image pass 负责所有几何、地形和 Droste 映射。

Image 中 `hitObject` 对门框边界四边形做 SDF sphere tracing，`sdQuadBoundary` 和 closest-point 系列函数描述圆角门框。`terrainAndSky` 先与地面平面相交，再通过 parallax occlusion mapping 采样 Buffer A 的高度纹理，计算 bump normal、灯光、阴影、雾和 skybox。门框命中时用反射方向再次调用 `terrainAndSky` 得到门内图像。最后 `twist` 和 `droste` 对屏幕坐标做复数 log/exp 变换，实现递归画面。

### 教学拆解建议

- 标签建议：multi-pass、Droste、portal、POM terrain、procedural buffer、quad boundary SDF、screen-space recursion。
- 手册中应画 pass 和坐标流：Buffer A 纹理 -> terrain/sky -> portal reflection -> twist/droste。
- 可与真正 render-to-texture portal 对比，说明本条是视觉递归，不是物理相机递归。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：大型场景组织、材质 ID、模块化与镜头、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：进阶样本。

学习说明：

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

学习要点：
- 这篇是 multi-pass procedural portal illusion：程序地形、门框 SDF、反射和屏幕空间 Droste 递归组合。
- Buffer A 生成多用途程序纹理：R 通道做 terrain height/bump，G 做 sky cloud，B 做 stars。
- `terrainAndSky` 与地面平面相交后做 POM 高度采样，计算 bump normal、阴影、雾和天空。
- 门框由 `sdQuadBoundary` 和 closest-point 函数描述薄边界，比完整盒体更适合圆角 portal 框。
- 门框命中后用反射方向再次调用 `terrainAndSky`，得到金属/紫色边框的同场景反射。
- `twist/droste` 在屏幕坐标上做 `log/fract/exp` 变换，把同一帧映射成递归子画面。
- 它不是真正多相机 portal，不处理多层遮挡和真实 portal 后方空间。

练习方向：
- 第一阶段画 pass 流程。把 Buffer A 程序纹理、terrain/sky、portal frame、reflection、twist/Droste 的数据来源和顺序画清楚。
- 第二阶段拆 Buffer A 通道。分别显示 R terrain height/bump、G cloud、B stars，确认多用途程序纹理绑定正确。
- 第三阶段写 `terrainAndSky` 基线。先做地面平面相交，再逐层加入 POM 高度采样、bump normal、雾、天空和阴影。
- 第四阶段实现 portal frame。写 `sdQuadBoundary` 门框，并比较薄边界距离、完整 box 门框和圆角边界的造型差异。
- 第五阶段加入边框反射。门框命中后用反射方向再次调用 `terrainAndSky`，对比无反射、弱反射、强金属反射三种版本。
- 第六阶段接入 Droste 坐标。调试 `log -> fract scale -> exp` 每一步屏幕坐标，显示子画面区域、递归层级和鼠标参数影响。
- 第七阶段做真实 portal 对照。画一张对比表：screen-space recursion、render-to-texture portal、多相机 portal 分别能处理什么遮挡和相机空间。
- 第八阶段写边界说明。它是屏幕空间视觉递归，不是真正 portal 后方空间；没有多层遮挡、真实相机递归或跨空间物理。

### 二次复查记录

这条应归入“程序场景 + 屏幕空间 Droste 递归”章节。Buffer A 先生成一张多用途程序纹理：R 通道作为 terrain height/bump，G 通道作为 sky cloud intensity，B 通道作为 stars。Image pass 中 `bumpTex`、`skyTex`、`bumpTexNormal` 都围绕这张 buffer 工作，因此 terrain、sky 和 stars 并不是外部资源。

场景渲染分成两条路径。`terrainAndSky` 与地面平面相交后，用 POM 步进采样 Buffer A 的高度，得到 bump 后的位置、法线、阴影、雾和 sky；`hitObject` 则对由四个角点定义的 portal 边界做 SDF marching，`sdQuadBoundary` 和 closest-point 函数描述圆角门框。门框命中后用反射方向再次调用 `terrainAndSky`，让金属边框带同场景反射。

真正的递归感来自最后的 `twist` 与 `droste`。它们在屏幕坐标上做扭曲、log/scale/fract/exp 式变换，把同一 scene 映射成不断缩小的子画面，而不是实际递归渲染多个 portal。教学中应明确这是坐标域重复制造的 Droste 视觉，适合做无限嵌套错觉，但不等价于多层场景渲染。

### 质量审计记录

审计结论：这篇应归入 multi-pass procedural portal illusion / POM terrain and sky buffer / screen-space Droste recursion。它是坐标域递归错觉，不是真正多相机 render-to-texture portal。

教学手册中建议先画资源流：Buffer A 生成 R/G/B 三通道程序纹理，R 做 terrain height/bump，G 做 cloud intensity，B 做 stars；Image 中 `terrainAndSky` 与地面平面相交后用 POM 采样高度，算 bump normal、阴影、雾和 sky。Portal 边框由 `sdQuadBoundary` 与 closest-point 函数描述，`hitObject` 做 SDF marching；命中边框后用反射方向再次调用 `terrainAndSky` 得到金属/紫色门框反射。

质量边界：源码未见明确许可证。递归嵌套主要来自 `twist/droste` 对屏幕坐标做复数 `log/fract/exp` 变换，把同一帧映射成越来越小的子画面；这不会产生真实 portal 后方空间，也不会正确处理多层遮挡和相机递归。它适合讲 Droste 视觉与 POM 场景组合。
