# Pseudo Realtime Path Tracing

```yaml
id: ssycDR
name: Pseudo Realtime Path Tracing
author: Shane
source_url: https://www.shadertoy.com/view/ssycDR
local_folder: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing
thumbnail: assets/love-top-1000/000143-ssycDR-Pseudo_Realtime_Path_Tracing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

## 视觉理解

Pseudo Realtime Path Tracing 是一个彩色发光瓷砖房间里的伪实时路径追踪场景：中央黑色反射球、墙面/地面方块网格、随机发光色块和柔和多次反弹共同形成 demo scene 风格的全局照明。

原始标签包括：global, illumination, tracing, realtime, path, quad, faux, emissive。

原始描述线索：Using a pseudo path tracing technique to produce a simple realtime scene lit up with multiple emitters.

它应归类为 realtime path tracing / emissive tiled room，而不是未归类效果。外部纹理用于给发光格子取色和 bloom jitter，但几何主要由程序化球体、盒体相交和格子距离场生成。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标):
    [1] 渲染高度 = f最小(屏幕高度, 540); 当前颜色 = (0,0,0,1)
    如果 f位于低分辨率窗口外(像素坐标, 渲染高度): 返回 当前颜色
    中心坐标 = (像素坐标 - 0.5 * 屏幕尺寸) / 渲染高度
    相机基 = f构造并旋转相机基(时间); 样本和 = (0,0,0)
    [2] 循环 样本编号 = 0 .. 15:
        射线 = f生成抖动相机射线(中心坐标, 样本编号); 通量 = (1,1,1); 路径辐射 = 0
        [3] 循环 反弹编号 = 0 .. 3:
            命中 = f合并球体与房间盒最近命中(射线)
            射线.起点 += 命中.距离 * 射线.方向
            如果 命中.距离 < 1e8:
                [4] 底色, 发光, 粗糙度 = f生成球面或墙面发光格(命中, 通道1颜色纹理)
                路径辐射 += 发光 * 通量; 通量 *= 底色
                随机半球方向 = f余弦半球方向(命中.法线)
                [5] 射线.方向 = f归一化(f反射(射线.方向, 命中.法线) + 粗糙度 * 随机半球方向)
                如果 f点积(射线.方向, 命中.法线) < 0: 射线.方向 = -射线.方向
                射线.起点 += 1e-5 * 命中.法线
        路径辐射 *= 1 / (1 + 0.02 * 首次命中距离^2); 样本和 += 路径辐射
    当前均值 = f钳制(样本和 / 16, 0, 1)
    上一帧均值 = f读取上一帧缓冲区A(通道0, 像素坐标)
    [6] 当前权重 = 1 当 帧号 < 2 否则 1/4; 写出 f混合(上一帧均值, 当前均值, 当前权重)
函数 f图像输出(像素坐标):
    显示坐标 = f换算到540高缓冲区(像素坐标); 基础色 = f采样当前帧缓冲区A(通道0, 显示坐标)
    [7] 泛光 = f用通道1噪声抖动并对缓冲区A做8次不同层级采样(显示坐标)
    合成色 = 基础色 + 2 * f平滑阈值(泛光)
    输出颜色 = f幂(f双曲正切(合成色), 1 / 2.2)
```

### 逻辑梳理

1. Buffer A 先把有效渲染区域限制为最高 540 像素；区域外直接写黑。屏幕坐标在这个低分辨率窗口中归一化，再经旋转相机基变成世界空间射线。
2. 每个有效像素生成 16 条抖动射线。每条射线最多走 4 段，每段都解析测试中央球和房间盒，并保留距离更近者；这里没有 SDF raymarch。
3. 命中球时把世界点换成球面经纬格，命中房间时按法线选取墙面平面坐标。两路都生成错行或细分方格，再从 Buffer A 的 `iChannel1` 颜色纹理取样，决定底色、随机发光和粗糙度。
4. 每次命中先把 `发光 * 通量` 加入当前路径，再把底色乘进通量。下一方向由理想反射和余弦半球随机方向相加得到，因此彩色发光格可以经多次反弹染到其他表面。
5. 16 条路径平均后，Buffer A 从 `iChannel0` 读取同像素上一帧结果：前两帧完全采用新值，之后固定用 1/4 新值做指数平均。它保存的是历史均值，不是样本和或样本数。
6. Image 在当前帧读取 Buffer A；分辨率超过 540 时先把屏幕坐标压回有效窗口。随后用自身 `iChannel1` 噪声纹理产生 8 次抖动，并从 Buffer A 的 8 个 Mip 层取泛光。
7. 最后把泛光加回基础色，用 `tanh` 压缩高亮，再做 `1/2.2` 幂变换，形成低噪声、强彩色溢光的伪实时 GI 画面。

### 关键算法

**1. 540 像素裁剪改变的是实际计算域。** `iRes=min(iResolution.y,540)` 后，Buffer A 只在居中的等比例窗口内追踪，窗口外提前返回黑色；Image 再把全屏 UV 映射回该窗口。这不是动态分辨率采样器，而是明确少算像素再放大，性能换来边缘变软。

**2. 每帧 16 条独立路径。** 外层 `sampNum=16`，每条路径用全局 `seed` 的哈希序列产生亚像素抖动。固定平均除以 16；源码两个 `>1e5` 提前退出条件在正常的 `[0,1]` 累积下基本不可达，若异常触发仍除以 16，会把未完成样本当作零贡献。

**3. 解析几何与完整预算。** 本例接入[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)，每条路径最多 4 次 `intersect`，每次固定比较 1 个球和 1 个房间盒；每像素每帧上界是 64 次场景求交、128 个对象候选。盒只启用顶/底与前/后面，左右墙代码被注释。未命中以距离 `1e8` 表示，但循环不会 `break`，而是把起点推进 `1e8` 后继续剩余反弹；`retVal`、`cam`、`col`、外层 `emissive` 和注释掉的 `hash23` 均不参与结果。

**4. 发光格同时承担材质和灯光。** 球面路径把世界点转成经纬角并随机细分，房间路径按法线把世界点投到 `xy/xz` 平面；两者每次有效命中各采样 Buffer A 的 `iChannel1` 一次，所以最多 64 次颜色纹理采样。纹理值平方后同时参与亮度筛选和发光色，格边 SDF 只画材质图案，不参与几何求交。

**5. 这是偏置窄锥反射，不是微表面 BSDF。** 本例沿用[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)的“辐射与通量分离”骨架，但源码只做 `through *= oCol`，方向则是 `normalize(reflect(rd,n)+rough*cosDir(n))`。`rough` 只是 `[0,0.5)` 的方向扰动幅度；没有 NDF、几何遮蔽项、Fresnel、metallic、BRDF/PDF 比值、分支概率补偿、MIS 或俄罗斯轮盘赌。固定 4 段耗尽时保留此前命中的发光贡献，因此它是视觉导向的模糊多反弹，而非无偏 PBR 路径积分。

**6. 无重投影的短记忆 EMA。** 本例是[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的固定权重分支：帧号至少为 2 后执行 `mix(previous,current,1/4)`，等效记忆约 4 帧。通道 0 是上一帧 Buffer A，不携带深度、法线或样本数；相机滚转和发光纹理都随时间变化，却没有重投影或几何验证，因此平滑与拖影同时出现。

**7. 后期采样与显示边界。** Image 先采样一次当前帧 Buffer A，8 轮中每轮再采一次噪声纹理和一次 Buffer A 指定 LOD，总计 9 次缓冲采样与 8 次噪声采样。Mip 扩散和 `smoothstep` 是经验泛光，`tanh` 是经验高亮压缩；历史缓冲已在 `[0,1]` 被钳制，且输入纹理声明为非 sRGB，源码没有严格线性 HDR、预过滤 IBL 或 BRDF LUT 管线。

### 难点效果怎样形成

彩色 GI 的主体来自“程序格子发光 + 底色通量连乘 + 4 段窄锥反射”。格子纹理提供空间变化的发光色；通量让先前表面的颜色影响后续发光；反射附近的小范围随机方向在只取 16 样本时仍保留可辨认的反射结构。低分辨率、四帧 EMA 和 Mip 泛光再把剩余噪声与像素边缘藏起来，所以画面的“实时干净”有很大一部分是采样偏置与后期共同形成的。

把 `rd = normalize(ref + rrd*rough)` 替换为纯 `rd=ref`，解析房间、格子底色和发光仍存在，但粗糙高光、柔软色彩扩散和模糊反射会退化成锐利镜面路径；关闭 Image 的 `HARDWARE_BLOOM` 后，多次反弹颜色仍在，灯格周围的大范围光晕消失，能直接区分 GI 贡献与后处理泛光。

## 其他信息

### 可复用技巧

- 对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。
- 发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。
- 低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。
- 时间混合能提升样本质量，但没有 reprojection 时要接受动态 ghosting。
- 外部纹理可以作为颜色随机源，而不是最终贴图主体。

### 局限

- 作者明确称为 pseudo path tracing，结果不应当作物理正确参考。
- 依赖两个本地纹理输入；素材缺失时发光格子的颜色和 bloom jitter 会变化。
- 时间混合无 reprojection，摄像机或灯光快速变化会拖影。

### 教学拆解建议

- 前端源码入口应优先跳到 `buffer_a.glsl` 的 `intersect`、`distField` 和 bounce loop。
- 可抽取“narrow-cone reflection path tracing”与“emissive tile room”两个技术点。
- 本地预览需检查两个 texture 是否都已拉取并能被 renderer 采样。
- 教学书里应明确它与无偏 path tracing、screen-space bloom、temporal accumulation 的区别。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Pseudo Realtime Path Tracing 可作为“少样本伪路径追踪”的工程参考。它牺牲物理严谨性，用窄 cone 反射、低分辨率渲染、时间混合、随机发光 tile 和 bloom 换取实时可看的彩色 GI。

学习要点：
- 场景几何刻意限制为解析球和盒体，复杂视觉主要来自 emissive tile pattern 与多 bounce 反弹。
- 对 demo 级 GI，可以让反弹围绕镜面方向小范围随机，而不是全半球随机，以显著降低噪声。
- 发光体不一定要真实灯具，tile pattern 的 emissive cell 可以制造丰富色彩反弹。
- 低分辨率 path trace + presentation pass 上采样，是实时 shader 常见性能策略。

练习方向：
- 第一阶段先建立低成本渲染框架。Buffer A 只渲染较低高度或较低分辨率，Image pass 负责上采样、tone mapping 和 gamma；在还没有多 bounce 前先记录帧率、噪声和边缘锯齿，作为后面所有效果取舍的基线。
- 第二阶段只做解析几何求交。保留球、盒、墙面三类命中，输出 hit distance、normal、material id 和 surface color 的 debug 图；这一步要确认 pseudo path tracer 的复杂度不是来自几何，而是来自发光 tile 和反弹策略。
- 第三阶段拆解 `distField()` 的图案系统。在墙面或球面上单独显示 cell id、随机值、emissive mask、纹理取色和最终发光强度；学习目标是把“程序化灯箱墙”看成可控光源布置，而不是普通贴图。
- 第四阶段实现最小 bounce loop。每次命中时先累加 `emissive * throughput`，再用 `throughput *= surfaceColor` 带走表面颜色，最后更新 ray origin/direction；分别关闭 emissive、surface tint、多 bounce，看彩色 GI 是在哪一步出现的。
- 第五阶段对比采样策略。实现一个全半球 diffuse 版本，再实现 `normalize(ref + randomDir * rough)` 的窄 cone 版本，固定 sample 数比较噪声、能量分布和镜面方向保留程度；结论要写清楚：它用偏向反射方向的采样换取 demo 里更干净的画面。
- 第六阶段加入 temporal accumulation。先做简单上一帧混合，再故意移动相机或改变灯格，观察 ghosting、拖影和收敛速度；这篇适合用来说明“实时好看”和“物理/时序严格”不是同一个目标。
- 第七阶段整理 presentation pass。依次打开硬件 bloom、jitter、`tanh` 压亮和 gamma，记录每个后处理对“看起来像实时路径追踪”的贡献；避免把 bloom 强化后的视觉误认为真实全局光照精度。
- 最后把这个案例改写成学习模板：保留低分辨率 trace、多 bounce 框架、emissive tile、窄 cone 采样四个核心，删除依赖具体纹理的装饰项，形成一个可复用的“伪实时 GI 房间”实验。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“实时视觉策略里的伪路径追踪”参考样本。它不适合作为物理正确 path tracing 入门公式，而适合讲 Shadertoy 如何用低分辨率、多 bounce 框架、发光格子和后处理做出近似 GI 观感。
- 前端分层建议：将 Buffer A 标成低分辨率 trace/accumulation，Image 标成上采样、bloom、tone mapping。学习标签中核心应是 narrow-cone reflection、emissive tile room、temporal accumulation，纹理输入只作为颜色随机源与 bloom jitter。
- 关键运行展示：提供关闭 bloom、关闭 temporal blend、单 bounce、多 bounce、半球采样与窄 cone 采样的对照截图。学习者需要看到“看起来干净”来自采样方向和后期取舍，不是无偏收敛。
- 参数实验建议：调每帧 sample 数、bounce 数、rough cone 半径、blendNum、低分辨率渲染高度、emissive cell 强度。重点记录噪声、拖影、过曝、彩色反弹和帧率的关系。
- 前端展示建议：详情页应给出 texture dependency 与 pseudo boundary，源码快捷入口优先跳到 `intersect`、`distField`、bounce loop 和 Image bloom 段；同类案例应和 reservoir、path tracing accumulation、postprocess bloom 做横向对照。

### 二次复查记录

Pseudo Realtime Path Tracing 是理解“为什么很多 Shadertoy path tracing 叫 pseudo”的好案例。它确实有 path loop、throughput、emissive contribution 和多 bounce，但它并不追求严格能量守恒或无偏采样。作者明确采用窄 cone 反射、低分辨率 buffer、固定混合和廉价 bloom，让少样本也能实时可看。

Buffer A 的几何只有中央球和房间盒体，全部用解析相交。复杂感来自表面 pattern：`distField` 把墙面划成错行、随机细分、圆角方块，部分 cell 从纹理取色后变成 emissive tile；球面也用类似网格随机点亮。路径循环每帧 16 samples、最多 4 bounce，命中后先累加 `emissive * through`，再用 `through *= oCol` 把表面颜色带给后续反弹。

它的关键近似是反弹方向：不是对半球 BRDF 做完整采样，而是 `rd = normalize(ref + rrd * rough)`，围绕理想反射方向加一点随机扰动。这样更像“模糊反射 cone tracing”，噪声比漫反射半球采样低，画面也更亮、更 demo scene，但物理意义弱。教学上要把它当作实时视觉策略，而不是严谨 path tracing 公式。

Image pass 进一步说明这种工程取舍：Buffer A 限制渲染高度，再由 Image 上采样；硬件 bloom 用随机纹理和 mip 采样扩散亮部；`tanh` tone 和 gamma 让发光 tile 的高动态范围更容易看。它适合教“实时小场景 GI 的拼装思维”：几何要简单，光源要程序化，采样要集中，后期要补足。

### 质量审计记录

审计结论：这是 demo 取向的伪实时路径追踪/发光 tile 房间案例，源码没有明确统一许可证且依赖纹理。它应放在 PBR/path tracing 章节的“实时视觉策略”分支，而不是无偏 path tracing。

教学拆解应按取舍讲：Buffer A 限制高度降低成本，场景只有解析球和盒体，复杂度来自 `distField` 的 emissive tile pattern；每帧 16 samples、最多 4 bounce，命中后累加 emissive 并更新 throughput；反弹方向用 `normalize(ref + rrd*rough)` 围绕镜面方向窄 cone 采样，牺牲物理严谨性换低噪声。Image pass 再上采样、硬件 bloom、tanh tone 和 gamma。

质量边界：作者明确称 pseudo，时间混合无 reprojection，会 ghosting；发光格颜色和 bloom jitter 受纹理影响。手册中应和无偏 path tracing、screen-space bloom、temporal accumulation 分别对照。
