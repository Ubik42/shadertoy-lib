# Subsurface lattice

```yaml
id: wljSz1
name: Subsurface lattice
author: noby
source_url: https://www.shadertoy.com/view/wljSz1
local_folder: assets/love-top-1000/000184-wljSz1-Subsurface_lattice
thumbnail: assets/love-top-1000/000184-wljSz1-Subsurface_lattice/thumbnail.jpg
render_sample: artifacts/render-samples/wljSz1-Subsurface_lattice.png
deep_status: reviewed_visual_and_code_subsurface_lattice_volume_runtime_issue
```

## 简介

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

## 视觉理解

源站缩略图是一个近距离穿行在有机网格内部的画面：蓝绿半透明节点和管状连接形成 lattice，远处逐渐变暗，表面有细密颗粒和柔和高光。本地 `render_sample` 仍是黑屏/loading，因此视觉判断以源站缩略图和源码为准。

源码目标是一个带伪有机材质的距离场 lattice：重复单元里有中心球和连接柱，通过半 Lambert、GGX 高光和 fake subsurface scattering 做半透明/次表面质感。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::距离场内部探针的厚度与透光近似
函数 f网格距离(世界点, 样本时间):
    [1] 扭转点 = f沿深度和时间旋转(世界点)
    体积扰动权重 = f纹理采样(通道2, 扭转点 * 0.1).b ^ 4
    扭转点 = f混合(扭转点, 扭转点 - f高频位移(扭转点) * 0.005, 体积扰动权重)
    单元点 = f周期折回(扭转点, 1)
    返回 f平滑并集(随机半径中心球, 三条摆动连接柱, 0.2)
函数 f内部短程追踪(起点, 视线方向):
    累计内步长 = 0; 内部点 = 起点
    最多循环 7 次:
        有符号距离 = f网格距离(内部点)
        累计内步长 += -有符号距离
        如果 有符号距离 > -0.001: 结束循环
        内部点 += (-有符号距离) * 视线方向
    返回 (内部点, 累计内步长)
函数 f主图像(像素坐标):
    累计颜色 = (0,0,0); 基准时间 = 2 * 时间
    [2] 对 子像素 属于 2乘2采样格:
        随机时间 = 基准时间 + f纹素读取(通道0, 子像素地址).r / 18
        相机射线, 灯位置 = f建立时间抖动相机与灯(子像素, 随机时间)
        [3] 表面点 = f半步长光线步进(相机射线, f网格距离, 100步, 阈值0.005, 距离12)
        灯向 = f单位化(灯位置 - 表面点)
        [4] 几何法线 = f四点前向差分法线(表面点 + 二维纹理位移, f网格距离)
        法线 = f混合(几何法线, f纹理采样(通道2, 表面点 * 2).xyz ^ 2, 0.08)
        基色 = f按体积纹理混合蓝绿颜色(通道2, 表面点)
        内向起点 = 表面点 + 0.02 * f单位化(f混合(-f表面法线(表面点), 视线方向, 0.5))
        [5] 出射点, 内步长 = f内部短程追踪(内向起点, 视线方向)
        [6] 经验透光 = f混合(f最大值(1 - 3 * 内步长, 0), f出口法线朝灯(出射点), 0.2)
        表面光.漫反射 = f半朗伯漫反射(法线, 灯向); 表面光.高光 = fGGX高光(法线, -视线方向, 灯向, 0.3, 0.7)
        累计颜色 += 基色 * f混合(表面光.漫反射, 经验透光, 0.5) + 0.025 * 表面光.高光
    输出颜色.rgb = f调色伽马(累计颜色 / 4)
```

### 逻辑梳理

1. 唯一的 Image Pass 读取三个当前资源：`iChannel0` 的二维随机纹理提供四个子样本的时间抖动，`iChannel1` 提供二维表面位移，`iChannel2` 的三维 volume 同时扰动距离、法线和基色；没有跨帧缓冲。
2. 世界点先随深度和样本时间旋转，再用 volume 权重施加很小的高频坐标扰动，最后折回 1 单位立方格，把随机中心球和三向连接柱平滑融合成无限 lattice。
3. 每个像素执行 2×2 四条相机射线；每条最多用 100 次半距离步长寻找表面，然后以二维纹理偏移采样点、以 volume 颜色轻微混合法线。
4. 半 Lambert 给出宽柔的正面光，GGX 只提供一层锐利表面高光，二者仍是对一个确定灯向的表面求值。
5. 透光路径从表面略向内偏移，沿相机射线进入物体最多走 7 次负距离步进；累计内步长越短，经验 `sss` 越强，并用近似出口法线朝灯程度补充背面可见性。
6. 表面漫反射与经验透光各占一半，再乘蓝绿 volume 基色并叠加 GGX，四个时间抖动子样本平均后调色、平滑映射和伽马输出。
7. 输出只写 `fragColor.rgb`，源码没有初始化 alpha；依赖 alpha 的宿主会读到未定义值，本地查看器若强制 alpha 为 1 才不会暴露这个问题。

### 关键算法

**1. Volume 扰动的周期球柱网格。** `map()` 的旋转矩阵 `R` 随 `p.z` 与全局样本时间 `T` 变化，随后 `iChannel2` 的蓝通道四次幂控制幅度仅 `0.005` 的坐标扰动。折回单元后，一个随机脉动球与 `xy/xz/yz` 三条柱通过 cubic smooth-min 连接。`BUMPY` 默认开启，因此每次场查询必做 1 次三维纹理读取；关闭它保留完整网格拓扑，只去掉颗粒起伏和部分运行依赖。`R` 还是全局副作用，主流程在 `march()` 后直接拿最后一次 `map()` 留下的矩阵旋转二维位移坐标，辅助场查询若提前插入会改变接线。

**2. 四子样本同时承担抗锯齿和时间抖动。** 两层 `samples=2` 循环固定生成 4 个子像素；屏幕 UV 经 `-1+2*uv` 中心化并按宽高比修正，每个子样本再从 `iChannel0` 用 `texelFetch` 读取一个随机数，把 `T` 推迟最多约 `2/36` 秒。它不是上一帧运动模糊，也没有历史重投影，只是在当前帧平均四个不同时间的独立着色结果。

**3. 半步长追踪没有命中状态。** `march()` 每轮取 `d=0.5*map(p)`，先把 `d` 加到累计距离 `e`，在 `d<0.005` 或 `e>12` 时停止，否则才更新 `p+=d*dir`，最多 100 轮。[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)要求区分命中、超距和预算耗尽，而本例三种情况都只返回一个位置并继续着色；尤其超距时返回的是加上最后一步之前的旧点。

**4. 两级法线把几何、二维位移和三维纹理叠在一起。** 第一级先用 `iChannel1` 把采样点沿 `z` 偏移，再以 `map(p+ex/ey/ez)-map(p)` 的四次场查询得到前向差分法线；第二级把该单位法线与 `pow(texture(iChannel2,pos*2).xyz,2)` 以 0.08 混合后再归一化。后者直接把 RGB 纹理值当方向，没有切线空间解码，所以能增加颗粒高光，却不具备标准法线贴图的方向语义。

**5. 七步内部出射只是视线厚度代理。** 本例把[距离场内部探针的厚度与透光近似](../公共逻辑/距离场内部探针的厚度与透光近似.md)改成短程视线 march。`subsurface()` 从 `pos+h*0.02` 开始，其中 `h` 位于反法线和相机入射方向之间；只要 `map(p)<=-0.001`，就按 `-d*dir` 沿视线向前走并累计 `-d`，到达近似出口或 7 步耗尽时结束。源码先执行 `e+=-d` 再判断是否出射，所以起点已经在外部时会把正距离变成负累计，使未上限钳制的 `sss=max(1-3e,0)` 大于 1；若 7 步耗尽仍在内部，`sv.xyz` 也不是真实出口。`ssha` 只是读取该终点法线朝灯余弦。这里不沿灯向积分、不使用 Beer 吸收、没有透明合成或折射，所以视觉仍是完全不透明表面上的经验透光。

**6. 表面 GGX 与经验透光并列而非统一 BSDF。** `ggx()` 计算 GGX 分布、Schlick Fresnel 和两项 Smith 风格可见性，固定 roughness 0.3、F0 0.7，但没有金属度、漫反射能量分权或光源可见性；局部变量 `vis` 被声明后从未读取。默认关闭的 `SPLOTCHES`、`LIGHT_SOURCE`、`HIGH_CONTRAST` 分支不计入运行路径。[实时微表面直接光的 D/F/V 分项与金属度分流](../公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)解释通用分项；本例只采用镜面部分，并把 half-Lambert 与 SSS 直接经验混合。每个子样本最坏为追踪 100、主法线 4、内向起点法线 4、内部追踪 7、出口法线 4，共 119 次 `map()`；四子样本共 476 次场查询。默认 `BUMPY` 下再加显式纹理后，最坏资源读取为 `iChannel2` 484 次、`iChannel0` 4 次、`iChannel1` 4 次，共 492 次。

### 难点效果怎样形成

有机感先由球柱 smooth-min 消除机械硬交线，再由随深度扭转和 volume 微位移破坏规则周期；二维位移与三维纹理法线制造细颗粒，蓝绿 volume 基色定义胶质内部颜色，half-Lambert 保留暗面的可读性，七步视线内部代理产生薄处亮、厚处暗的透光暗示，GGX 则只负责湿润亮点。它没有真正透明层、背景折射或 BSSRDF，画面中的“半透明”来自不透明表面颜色分配。

具体删层验证：把 `dif = mix(dif, mix(sss,ssha,0.2),0.5)` 替换为原始 `dif`，网格轮廓、volume 颗粒、蓝绿基色和 GGX 高光全部保留，但节点薄处与管壁背面的乳状亮度消失，材质会变成普通粗糙塑料；关闭 `BUMPY` 则透光仍在，同时可验证本地黑屏是否来自三维纹理采样链。

## 其他信息

### 可复用技巧

- 重复 lattice 可以先写成干净 SDF，再用 volume 纹理 做细微扰动。
- `smin` 适合把球与管线连接成有机结构，避免硬交线。
- Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。
- 多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

### 局限

- 本地样张仍是失败样本，需继续复核 volume 采样、mipmap、vflip 和 shader viewer 的 3D texture 路径。
- 次表面散射是经验项，不是物理可校准的 BSSRDF。
- 单 pass 同时做 raymarch、AA、motion blur 和材质，参数耦合较重。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。

学习说明：

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

学习要点：
- 重复 lattice 可以先写成干净 SDF，再用 volume texture 做细微扰动。
- smin 适合把球与管线连接成有机结构，避免硬交线。
- Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。
- 多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

练习方向：
- 第一阶段关闭 `BUMPY` 建干净 lattice。只用重复 cell、中心球和三组 cylinder 组合结构，用 `smin` 去掉硬交线，输出距离、材质 id、法线和步数。目标是先确认有机网格几何成立，不让 volume 资源问题干扰判断。
- 第二阶段单独验证 volume texture。显示 `texture(iChannel2, p*0.1)` 的灰度切片、三轴切片和沿射线采样曲线，确认 3D texture 路径、mipmap、坐标缩放和 vflip 都正确。只有资源采样稳定后，再把它接回表面扰动。
- 第三阶段加入 BUMPY 扰动。用 volume noise 微调表面距离，比较无扰动、弱扰动、强扰动三版 lattice 的轮廓、法线和命中稳定性。记录何时扰动会破坏薄管结构，导致 raymarch 漏命中或黑屏。
- 第四阶段实现 fake SSS。写短程 `subsurface()` 内部步进，用约 7 步估算背光穿透路径，并和普通 half-Lambert、GGX 高光、volume 颜色混合并排比较。重点说明它是经验次表面散射，不是可校准 BSSRDF。
- 第五阶段分析采样成本。把 samples 从 1、2 提到更多，记录抗锯齿、motion blur、材质噪声和帧耗时变化。这个单 pass 同时承担 raymarch、AA、motion blur 和材质，练习时要把成本写清楚。
- 第六阶段建立黑屏排查链路。如果本地仍异常，按“资源采样 -> 几何命中 -> 材质混合”的顺序输出 volume 灰度图、`map()` 命中距离、step count、法线和最终颜色。不要先调色彩参数，优先确认 3D texture 与距离场命中。
- 增加 lattice geometry layer peel。干净重复 cell、中心 sphere、三向 cylinder、`smin` 连接、BUMPY volume 扰动和最终命中距离逐层显示。
- 做 volume 资源诊断面板。显示 `iChannel2` 三轴切片、mipmap/坐标缩放、vflip 状态、沿 ray 采样曲线和本地黑屏排查结果。
- 建 fake SSS 路径查看器。表面点、反向内部 7 步、背光项、half-Lambert、GGX、volume 颜色和最终蓝绿胶质材质同屏比较。
- 做采样成本矩阵。samples、raymarch 步数、AA、motion blur、subsurface 步数、volume 采样数和画面稳定性并排记录。
- 前端展示建议：提供 clean-lattice/BUMPY toggle、volume-texture debugger、fake-SSS step viewer、sampling-cost matrix、runtime-blackscreen badge 和“经验次表面散射非物理 BSSRDF”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧 `reviewed_code_preview_limited` 状态、volume 输入和 volumetric/scattering 主题；静态能力为 `complete`，实际需要重渲染确认。
- Pass / 输入：单 Image pass；`iChannel0` 是随机/噪声 texture，`iChannel1` 是 2D texture 细节，`iChannel2` 是 volume 纹理。未发现 mesh/model 资源。
- 源码确认：`map()` 用重复 cell、中心 sphere、三组 cylinder 和 `smin` 生成 lattice；`BUMPY` 分支采样 volume 扰动表面；`march()` 最多 100 步；`subsurface()` 反向 7 步估算内部路径，配合 half-Lambert、GGX 和 volume 颜色形成伪 SSS。
- 教学补充：重渲染时优先检查 volume mipmap/三维采样坐标是否有效；若仍黑屏，导出 `texture(iChannel2, p*0.1)` 的灰度调试图，再排查 raymarch 命中。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为“有机 lattice + fake SSS + volume 噪声扰动”案例进入教学手册；当前本地 runtime 黑屏，前端应标记为渲染链路受限，并优先展示缩略图与源码分析。
- 技术定位：`map()` 先旋转局部坐标，再在重复 cell 内组合中心球和三组连接管，用 `smin` 去掉硬交线；`BUMPY` 采样 `iChannel2` volume noise 扰动表面，让规则网格变成有机组织。
- 材质定位：它不是金属 PBR 案例。GGX 只是高光项，主线是 half-Lambert、短程 `subsurface()` 内部步进、volume 颜色和蓝绿半透明调色共同塑造次表面质感。
- 运行依赖判断：依赖一个 volume 纹理 和两个 2D texture；若本地继续黑屏，优先显示 `texture(iChannel2, p*0.1)` 和 `map()` 的命中距离，而不是先调材质参数。
- 教学练习：关闭 `BUMPY` 观察干净 lattice；把 `samples` 从 2 降到 1 对比 AA/motion blur 成本；注释 `subsurface()` 混合项观察材质从胶质变成普通漫反射。
