# ♫ Sailing Beyond - Hyper Tunnel

```yaml
id: 4t2cR1
name: "♫ Sailing Beyond - Hyper Tunnel"
author: patu
source_url: https://www.shadertoy.com/view/4t2cR1
local_folder: assets/love-top-1000/000182-4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel
render_sample: artifacts/render-samples/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

## 视觉理解

截图是一个高饱和的彩色体积隧道，中心有青蓝亮核，四周是紫、橙、粉色的云状岩壁和强烈体积雾。左下角显示 `image:musicstream`，说明它原本与音乐流同步；当前截图仍能看到完整视觉结构。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::路径函数同步相机与场景局部坐标
引用 公共逻辑::音频纹理的频谱与波形双行采样

输入: Image Pass 的 iChannel0 是外部 musicstream；输出单帧颜色；无反馈与 Sound Pass

函数 f四层FBM(位置):
    频率 = 1; 权重 = 1; 累计 = 0
    [1] 固定循环 4 次:
        权重 *= 0.25; 频率 *= 3
        累计 += 权重 * f三维值噪声(频率 * 位置)
    返回 累计

函数 f中心线(纵坐标):
    返回 f三角弯曲(纵坐标) * 15 + f四层FBM((5.54 * 纵坐标, 0, 0))

函数 f场景距离(世界点):
    局部点 = 世界点
    局部点.x -= 3 * f中心线(0.1 * 世界点.y)
    局部点.z += 4 * f中心线(0.01 * 世界点.y)
    细噪声 = pow(abs(f四层FBM(0.06 * 局部点)) * 12, 1.3)
    动态半径 = 128 * f四层FBM(0.01 * 局部点 + (0, 0.14 * iTime, 0))
    第一层 = max(0, -f无限圆柱距离(局部点, 动态半径 + 18 - 细噪声))
    局部点.x -= 34 * sin(0.02 * 局部点.y) + 62 * cos(0.01 * 局部点.z)
    第二层 = -f无限圆柱距离(局部点, 动态半径 + 28 + 2 * 细噪声)
    [2] 返回 max(第一层, 第二层)

函数 f过松弛追踪(起点, 方向):
    距离 = 10; 松弛系数 = 1.3; 最佳误差 = 正无穷; 最佳距离 = 10
    初始符号 = sign(f场景距离(起点))
    最多循环 100 次:
        场值 = f场景距离(起点 + 距离 * 方向)
        有符号半径 = 初始符号 * 场值
        如果 松弛系数 > 1 且 abs(有符号半径) + 上一半径 < 上一步长:
            撤回松弛步; 松弛系数 = 1
        否则:
            新步长 = 松弛系数 * 有符号半径
            若 abs(有符号半径) / 距离 更小则记录最佳距离
        [3] 如果 有效误差 < 0.001 或 距离 > 1000: 结束循环
        距离 += 0.5 * 新步长
    若越界或最佳误差不合格则返回未命中，否则返回最佳距离与迭代号

函数 f渲染像素(像素坐标):
    屏幕坐标 = f按高度和70度视场归一化(像素坐标)
    相机.y = 30 + 100 * iTime; 目标.y = 50 + 100 * iTime
    [4] 分别用 f中心线 修正相机与目标的 x/z，再构造射线
    追踪结果 = f过松弛追踪(相机, 射线)
    命中点 = 相机 + 追踪结果.距离 * 射线
    表面色 = f命中点噪声着色(命中点, 追踪结果.迭代号)

    如果 音乐播放时间 > 0:
        高频强度 = f取FFT整数Bin(iChannel0, 128) * min(1, 0.1 * 音乐播放时间)
        低频强度 = f取FFT整数Bin(iChannel0, 32)
    否则:
        高频强度 = 0.6; 低频强度 = 1
    [5] 表面色 *= 高频强度

    雾累计 = 0; 回退距离 = 追踪结果.距离
    最多循环 24 次:
        雾累计 += 0.1 * f四层FBM(0.03 * (命中点 - 射线 * 回退距离))
        回退距离 -= 3
        [6] 如果 回退距离 < 3: 结束循环
    表面色 += (0, 0.4, 0.5) * 低频强度 * pow(abs(1.5 * 雾累计), 3) * 4
    [7] 输出 = f暗角钳制、按追踪距离增亮并做0.8次幂(表面色)
```

### 逻辑梳理

1. 单一 Image Pass 读取外部 SoundCloud musicstream；没有 Buffer、Sound Pass 或上一帧状态。
2. 相机和目标沿世界 y 轴以每秒 100 单位前进，并与场景共享 yC() 的 x/z 偏移，使镜头跟随弯曲管道。
3. map() 在中心线局部空间计算两个取负无限圆柱，四层 fBm 同时扰动大半径和细边缘，第二圆柱另有横向摆动。
4. trace() 从距离 10 开始，最多 100 步；1.3 倍过松弛失败后退化为普通步进，并保留最小屏幕误差候选。
5. 命中颜色来自命中点 fBm 和迭代数。源码没有显式 miss 着色分支，失败后仍继续计算命中点，是依赖视线大多命中的演示式实现。
6. 音频只读 FFT 第 0 行的 bin 128 与 32；没有跨 bin/时间平滑、压缩或 waveform。前者控制表面曝光，后者控制青雾，不改变几何。
7. 雾按 3 单位间隔回采，最多 24 次，直接加 fBm 后取三次幂；它没有 Alpha、透射率或体积遮挡。

### 关键算法

**1. 四层程序噪声是共同成本中心。** fbm() 每次调用 4 次 noise_3()。一次 map() 含两次 yC() 和两次直接 fBm，共 4 次 fBm、16 次 noise_3()；追踪含初始查询和最多 100 次循环查询，最坏场查询达到 1616 次 noise_3()。

**2. 弯曲双圆柱场同时定义通道与云状壁面。** map(vec3) 先做中心线坐标变换，再以 max(0,-cylinderA,-cylinderB) 组合两层。噪声和二次 x 偏移使它不再是严格 SDF。删除第二圆柱后只剩单一噪声管腔，横向交叠与夹压明显减少。

**3. 过松弛追踪用候选误差兜底。** trace() 在跨越风险出现时撤回并把 omega 从 1.3 永久降为 1；相对误差小于 0.001、距离超过 1000 或 100 步预算耗尽时停止。删除候选记录后，弯曲区域更容易因过松弛失败而丢失整条射线。

**4. 相机路径与场景路径共用 yC()。** 相机与前方目标按各自 y 坐标调用同一函数；本例把公共逻辑的纵深轴从 z 换成 y、截面从 xy 换成 xz。详见[路径函数同步相机与场景局部坐标](../公共逻辑/路径函数同步相机与场景局部坐标.md)。只移动场景而让相机走直线，会频繁贴墙或穿出通道。

**5. 外部音频是两点 FFT 控制。** texelFetch 的 (128,0) 与 (32,0) 都是 FFT 行整数 bin；无音乐时亮度基线为 0.6、雾基线为 1，有音乐时 bin 128 还有 10 秒启动渐入。详见[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)。音频影响层级仅为曝光和雾色。

**6. 回采雾是无透射率沿程加色。** 循环最多调用 24 次 fBm，没有密度到 Alpha 换算，也不按不透明度提前终止。删除该层仍保留暖色隧道，但中心青光与空气纵深消失。

**7. 最终映射把追踪距离用于曝光。** 暗角钳制后，颜色除以 tr.dist、乘 130 并做 0.8 次幂，近命中更亮；显式 miss 分支缺失也因此成为兼容性边界。

### 难点效果怎样形成

- **高速穿行**：高速 y 位移与共享中心线共同工作。删掉相机侧 yC() 修正会频繁撞壁。
- **云状管壁**：双圆柱给大结构，动态 fBm 改半径，细 fBm 打碎边缘。把噪声替换为 0 后只剩平滑圆柱交集。
- **彩色表面**：命中点噪声给暖色和蓝通道变化，迭代数参与亮度。删除迭代权重后，几何仍在但复杂区域不再额外发亮。
- **青色蒸汽**：24 点回采提供中心雾；删除它后隧道仍成立，但青核和纵深空气感消失。
- **音乐响应**：bin 128 控整体曝光、bin 32 控雾。固定为 fallback 常数后，几何和运动完整保留，只失去音乐起伏。
## 其他信息

### 可复用技巧

- 隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。
- 双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。
- Over-relaxation marching 可减少步数，但需要 candidate error 兜底。
- 音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

### 局限

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、媒体运行时审计、资源缺口和预览能力缺口；需要把 PC intro 来源、音乐流缺口和隧道算法记录清楚。
- Pass / 状态结构：单 Image pass，输入 SoundCloud musicstream `https://soundcloud.com/neurofunksocietyofpoland/effect-xara-clip`。没有 buffer、模型、贴图、视频、Sound pass 或 volume。
- 核心算法：`noise_3()`/`fbm()` 提供体积噪声；`yC()` 定义弯曲路径，同时驱动 camera path 和 tunnel axis。`map()` 用两个反向无限圆柱 `fCylinderInf` 形成 tunnel shell，并叠加噪声半径；`trace()` 使用 over-relaxation sphere tracing，记录 candidate error。命中后按 fBm 上色，并从 musicstream FFT 采样调节亮度和 steam/fog 强度。
- 资源判断：缺口是 musicstream；视觉主体是纯程序体积隧道。无音频时仍能出图，但不是原 Sailing Beyond aggressive tunnel 的音乐同步版本。
- 预览边界：静态截图只能说明几何和色彩成立，不能验证节奏驱动；`#pragma optimize(off)` 暗示编译器行为敏感，前端/本地渲染器应保留兼容性观察。
- 知识库用途：适合作为“demoscene hyper tunnel”“camera path 与 SDF path 绑定”“over-relaxation marching”“musicstream 调亮度/雾”的案例。

### 质量审计记录

审计结论：这篇应归入 musicstream-reactive hyper tunnel / curved-path SDF shell / over-relaxed volume fog demo。它真实依赖外部 musicstream 做强度调制，但主体隧道几何仍由时间和程序噪声驱动。

教学手册中建议按三条线讲：`yC` 同时定义 tunnel axis 和 camera path，保证相机高速前进时不穿墙；`map` 用两个反向无限圆柱和 fBm 噪声形成彩色 tunnel shell；`trace` 用 over-relaxation sphere tracing 保留 candidate error，降低步数但需要兜底。音乐输入来自 SoundCloud `musicstream`，代码通过 `texelFetch(iChannel0, ...)` 采样频谱/强度来调节亮度和 steam/fog，而不是由 Sound pass 自己合成。

质量边界：源码未见明确许可证，作品说明来自 PC intro 且音乐为外部 SoundCloud 资源。当前本地预览只能说明无音乐时 fallback 视觉成立，不能验证节奏同步；知识库应标为 音乐流缺口和媒体运行时依赖，不能把它当纯程序无资源 shader。

### 原有教学材料（迁移保留）


#### 当前代码阅读

单 Image pass，输入 musicstream。`noise_3` 和 `fbm` 构成体积噪声，`yC` 用三角函数加噪声定义沿 y 轴的弯曲中心线。`map` 把坐标按 `yC` 偏移后，用两个反向无限圆柱 `fCylinderInf` 形成隧道壳，并叠加噪声半径扰动。

`trace` 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。`mainImage` 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 `texelFetch(iChannel0, ivec2(...))` 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。

学习说明：

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

学习要点：
- `yC()` 同时定义隧道轴线和相机/目标点路径，高速 tunnel 场景必须让镜头路径与几何路径绑定。
- `map()` 用两个反向无限圆柱形成 tunnel shell，再叠 fBm 半径扰动，得到云状彩色壁面。
- `trace()` 使用 over-relaxation sphere tracing 并记录 candidate error，减少步数的同时保留命中兜底。
- musicstream 通过 `texelFetch(iChannel0, ...)` 调节亮度和 steam/fog 强度，几何主体仍由时间和程序噪声维持连续性。
- 它的静态截图只能验证 fallback 视觉；学习节奏同步时要记录外部 SoundCloud musicstream 缺口和本地运行状态。

练习方向：
- 第一阶段先写弯曲中心线。实现 `yC()` 或等价路径函数，并同时用于相机位置、目标点和 tunnel SDF 坐标偏移；用调试线显示轴线，检查镜头是否始终沿隧道前进。
- 第二阶段构造基础 tunnel shell。用两个反向无限圆柱形成壳层，再加入 fBM 半径扰动，分别输出原始圆柱、扰动半径、最终距离和命中区域；观察普通管道如何变成云状彩色壁面。
- 第三阶段比较 tracing 策略。实现普通 sphere tracing 和 over-relaxation tracing，记录步数、漏检、candidate error、高速镜头稳定性和兜底命中；这篇适合解释“快但要留退路”的追踪策略。
- 第四阶段拆 steam/fog。把 hit surface、雾密度、远距衰减、颜色渐变和最终合成分层输出，确认隧道体积感来自 shell 命中与雾光叠加。
- 第五阶段模拟 musicstream。用一条本地音量曲线只调制雾强度、亮度和颜色，不改变隧道半径；验证音频缺失时几何仍然稳定，同时给前端 fallback 演示。
- 第六阶段检查真实 musicstream。输出 `texelFetch(iChannel0, ...)` 的采样值、music intensity 和调制量，判断 SoundCloud/musicstream 是否真正生效；静态截图只能验证 fallback 视觉。
- 第七阶段做节奏对照。保存无音频、模拟音量、真实 musicstream 三组参数截图或短录制，标明原 PC intro 的节奏体验与本地预览差异。
- 最后记录 `#pragma optimize(off)`、外部 SoundCloud 资源和源码许可缺口；教学重点是 curved path tunnel、over-relaxation tracing 和音频调制边界。

#### 学习拆解与前端展示补充

- 增加 curved-path tunnel inspector。显示 `yC()` 中心线、相机位置、look-at、tunnel axis 偏移、当前速度和镜头是否与 SDF 路径绑定。
- 做 tunnel-shell SDF 面板。分别展示两个反向无限圆柱、fBM 半径扰动、shell 距离、命中点颜色和 steam/fog 密度。
- 建 over-relaxation trace 调试。比较普通 sphere tracing、over-relaxed tracing、candidate error、fallback hit、步数和高速镜头漏检风险。
- 做 musicstream modulation 面板。显示 FFT/强度采样、亮度调制、雾色/steam 强度、synthetic fallback、真实 musicstream 缺口和关键时间段状态。
- 前端展示建议：提供 curved-path axis viewer、tunnel-shell distance split、over-relaxation trace graph、fog/steam layer toggles、musicstream/fallback monitor、compatibility note 和“音乐流驱动 hyper tunnel 非纯程序无资源 shader”提示。
