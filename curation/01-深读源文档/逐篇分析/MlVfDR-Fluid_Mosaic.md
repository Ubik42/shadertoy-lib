# Fluid Mosaic

```yaml
id: MlVfDR
name: Fluid Mosaic
author: wyatt
source_url: https://www.shadertoy.com/view/MlVfDR
local_folder: assets/love-top-1000/000232-MlVfDR-Fluid_Mosaic
thumbnail: assets/love-top-1000/000232-MlVfDR-Fluid_Mosaic/thumbnail.jpg
render_sample: artifacts/render-samples/MlVfDR-Fluid_Mosaic.png
deep_status: reviewed_visual_and_code_fluid_voronoi_mosaic_deep
```

## 简介

一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生成彩虹色流线马赛克。

在学习地图里，它适合作为“状态场分离”的案例：速度场不负责颜色身份，粒子身份场不负责物理压力，最后渲染层再把身份差异转成图案边界。这个分工比单纯看颜色更值得学。

## 视觉理解

缩略图是浅蓝灰背景上的彩色流体马赛克。画面中央有黄、绿、蓝、紫、棕等色块形成的涡旋彩带，外围布满很细的黑色 cell 边界。它不像普通连续烟雾或油墨扩散，而像许多带身份颜色的 Voronoi 小颗粒被速度场拖着走，颗粒之间不断竞争边界，最后形成既有流动感又有镶嵌图案感的结构。

视觉上最独特的是“流体”和“马赛克”同时存在：速度场让大形产生卷曲和喷流，粒子身份场让每个区域保持清晰分界。这个效果适合放在“反馈模拟 + 图案化渲染”的章节，而不是只归为一般 fluid shader。

## 代码理解与教学拆解

### 当前代码阅读

这是一个非常短但结构清楚的四 buffer feedback shader。它的关键不是 Navier-Stokes 的完整物理正确性，而是把两个状态场分开维护：Buffer A / D 存速度和压力，Buffer B 存粒子位置与颜色身份，Image 把身份场渲染成 mosaic。Buffer C 只保存当前和上一帧鼠标，用来给流体和粒子注入交互扰动。

Buffer A 和 Buffer D 是同一套 fluid step。每个像素先用当前速度反向取样 `Q = T(U0)`，再通过四邻域函数 `X` 更新速度和压力。`X` 会看邻居速度把坐标推到 `V0/V1`，用长度差和压力差估计新的 pressure，并把 pressure 差反馈到 `Q.xy` 速度中。之后代码在五个固定位置写入喷口速度，鼠标拖拽则通过点到线段距离 `ln` 给局部注入速度和压力。

Buffer B 是本 shader 的真正亮点：Voronoi particle tracking。`Q.xy` 存当前像素所属粒子的位置，`Q.zw` 存颜色身份参数。每帧先用流体速度回溯 `U = U - T(U).xy`，取到上一帧粒子，再检查上下左右四个邻居。`swap` 比较“当前粒子位置到 U 的距离”和“邻居粒子位置到 U 的距离”，如果邻居更适合，就把邻居身份复制过来。代码里还写了 self-healing 版本和非 self-healing 版本的切换思路。

这个“自修复”很重要。普通粒子 advection 会拉开空洞、断裂或变得稀疏；这里每个像素都在四邻域里竞争最近粒子，所以身份场会自动填补缝隙，保持完整的 Voronoi 分区。流体负责移动，Voronoi 竞争负责保持镶嵌结构。

Image pass 不直接画速度场，而是读取 Buffer B 的身份场。它取上下左右邻居的粒子位置，计算相邻粒子距离差 `d`，用它压暗边界，形成黑色 mosaic 线条。颜色来自 `C.zw` 的身份参数，通过正弦调色生成多彩条带；musicstream 采样只调制颜色相位和频率，不决定粒子拓扑和速度场。

### 教学拆解

建议按五层阅读：

1. 先读 Buffer C。它只保存鼠标当前和上一帧位置，是最小的交互状态缓存。
2. 再读 Buffer A / D。理解 `T(U0)` 的反向采样、四邻域 `X` 的 pressure/velocity 更新、固定喷口和鼠标线段扰动。
3. 再读 Buffer B 的 `swap`。这里是 Voronoi 身份场保持连续的核心：每个像素从邻居里选更近的粒子身份。
4. 再看 `Q.xy` 和 `Q.zw` 的分工。位置决定 cell 边界，身份参数决定颜色相位。
5. 最后读 Image。上下左右邻居距离差生成黑边，musicstream 只让颜色变化更活跃。

练习时可以先关掉 Image 的正弦调色，只把 `Q.xy` 或 `Q.zw` 显示成灰度；再关闭 `swap` 的 self-healing 复制，看粒子场如何破洞；最后关闭固定喷口，只用鼠标扰动观察系统如何从局部输入扩散。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制。难度 5，定位：进阶样本。

学习说明：

一个流体驱动的自修复 Voronoi 粒子 shader。Buffer A / D 用短反馈算法维护速度和压力，Buffer B 把每个像素当作带身份的粒子单元，通过回溯、邻域竞争和复制保持 Voronoi 分区连续，Image 再用邻域距离差画出黑色 cell 边界，并用身份参数和音频相位生成彩虹色流线马赛克。

在学习地图里，它适合作为“状态场分离”的案例：速度场不负责颜色身份，粒子身份场不负责物理压力，最后渲染层再把身份差异转成图案边界。这个分工比单纯看颜色更值得学。

学习要点：
- 流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。
- 让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。
- 鼠标轨迹可以作为速度扰动，也可以直接生成新粒子。
- 用粒子邻域距离差做暗边，能把抽象流体转成有结构的彩色带。

练习方向：
- 第一阶段画清四层数据。Buffer C 只显示鼠标当前/上一帧，Buffer A/D 显示 velocity-pressure，Buffer B 显示 particle identity，Image 显示 mosaic edge。
- 第二阶段只跑速度压力场。先关闭身份场和渲染边界，只看 Buffer A/D 的反馈 fluid step，分别打开固定喷口、鼠标扰动和边界阻尼，确认速度/压力能持续卷曲。
- 第三阶段实现身份回溯。Buffer B 按速度回溯采样旧身份，再做四邻域 `swap` 竞争，让每个像素复制更近的粒子身份；关闭概率复制观察空洞和断裂。
- 第四阶段拆 Voronoi 马赛克。用 `Q.xy` 显示粒子位置、`Q.zw` 显示颜色身份，再恢复邻域距离差黑边，说明边界来自身份场邻域差，不是普通后期描线。
- 第五阶段检查音频作用。让 musicstream 只调制 Image 的颜色频率和相位，不参与速度、压力或身份拓扑；比较有音频、无音频和 synthetic audio 三种状态。
- 第六阶段做自修复测试。人为清空 Buffer B 的一块区域，或关闭部分 identity texel，再观察邻域竞争和概率复制如何填补空洞。这个练习能解释为什么它的 mosaic 边界能长期保持连续。
- 第七阶段做参数矩阵。分别调压力反馈、速度衰减、swap 半径、复制概率和边界线宽，记录从平滑流线、破碎马赛克到过度粘连的变化。状态场分离的好处要通过参数对照看出来。
- 第八阶段写系统边界。把它归为反馈流体 + Voronoi 身份场 + 图案化渲染；不是体积云、普通音频可视化或真实流体求解器。音频只影响颜色节奏，不应作为主分类依据。

### 学习拆解与前端展示补充

- 这篇应作为四 buffer 状态分离案例。前端要同时显示 Buffer C 鼠标缓存、Buffer A/D velocity-pressure、Buffer B particle identity、Image mosaic edge。
- 身份场要可调试：`Q.xy` 粒子位置、`Q.zw` 颜色身份、四邻域 `swap` 竞争、概率复制、自修复开关和人为清空区域恢复过程。
- 流体场要独立看：固定喷口、鼠标扰动、速度衰减、压力反馈、velocity arrows 和 pressure heatmap。
- 音频作用要核查：musicstream 只调 Image 颜色相位/频率，不参与速度、压力或 Voronoi 拓扑；有/无/synthetic audio 三态对照。
- 前端展示建议：做成“Fluid Mosaic 状态场分离页”，包含四 buffer 拓扑、自修复 Voronoi 动画、mosaic 边界生成、音频调色核查、参数矩阵和历史 buffer 重置按钮。

## 其他信息

### 可复用技巧

- 流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。
- 让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。
- 鼠标轨迹可以作为速度扰动，也可以直接生成新粒子。
- 用粒子邻域距离差做暗边，能把抽象流体转成有结构的彩色带。
- 音频不一定要驱动模拟本体，放在最终调色层更容易保持反馈系统稳定。

### 局限

- 源码中未看到明确许可声明。
- 依赖历史 buffer，静帧只代表某一时刻的流线结构。
- 更适合归入 fluid particles / Voronoi advection / self-healing mosaic，而不是普通流体彩带。
- 速度/压力更新是艺术化反馈近似，不能当作严格流体模拟教材。
- 缺少音频时仍可学习拓扑和反馈结构，但最终颜色节奏会变弱。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，原因包括缺少音乐流、四 buffer feedback、流体/粒子混合结构、Voronoi mosaic 和音频调色；需要记录 buffer 依赖顺序与音乐影响范围。
- Pass / 状态结构：Buffer C 只保存当前/上一帧鼠标坐标。Buffer A 和 Buffer D 是同一套 fluid step，读取速度/压力 feedback，`X` 对四邻域做压力/速度更新，加入固定喷口和鼠标线段扰动。Buffer B 是 Voronoi particle tracking：先沿速度场回溯，从四邻域用 `swap` 竞争/概率复制更近粒子，再用喷口和鼠标写颜色身份，最后按速度推进粒子。Image 读取 Buffer A/B，用邻域粒子距离差生成 mosaic 暗边，并采样 musicstream ch2 调制颜色相位。
- 资源判断：没有模型资源；外部 musicstream 真实参与最终颜色，但不决定流体速度场和粒子拓扑。缺音频时仍能复核 feedback/particle 结构，只是彩色相位不准确。
- 教学定位：反馈模拟与图案化渲染案例，重点是 velocity/pressure 场和 particle identity 场分离，以及自修复 Voronoi tracking。
- 预览边界：静帧无法说明自修复 Voronoi 粒子如何随时间填洞，也无法覆盖鼠标扰动；需要序列或中间 buffer 截图。
- 调试建议：导出 Buffer A velocity/pressure、Buffer B particle identity、Image 三阶段；知识库拆“fluid velocity field + identity field 分离”“self-healing Voronoi tracking”“audio color-phase render”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为反馈流体 + Voronoi 身份场 + 图案化渲染案例，不是体积云或普通音频可视化。缩略图显示完整 mosaic cell 边界，本地样本已能看到彩色流线，但还没有覆盖长时间自修复边界细节。
- 技术定位：Buffer A/D 用同一套短 fluid step 维护速度/压力，`X()` 从四邻域估计 pressure 并反馈到速度；Buffer C 只缓存鼠标轨迹；Buffer B 先沿速度回溯，再用 `swap()` 在四邻域竞争更近的粒子身份，最后把 `Q.xy` 作为粒子位置、`Q.zw` 作为颜色身份保存；Image 用邻域粒子距离差压出黑色 cell 边界。
- 运行依赖判断：musicstream ch2 在 Image pass 中被 `texture(iChannel2, vec2(abs(0.3*C.w),0.))` 采样，用来调制颜色频率和相位；它不驱动速度场、压力场或 Voronoi 拓扑。缺音乐仍能学习反馈结构，但颜色节奏不准确。
- 学习拆解建议：按 Buffer C 鼠标缓存、Buffer A/D velocity-pressure、Buffer B identity tracking、Image mosaic edge 四层分别截图；练习时先关闭 `swap()` 的概率复制，对比自修复 Voronoi 与普通 advection 的破洞差异。
