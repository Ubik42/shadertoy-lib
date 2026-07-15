# Photoreal Clouds

```yaml
id: tlcSzs
name: Photoreal Clouds
author: TekF
source_url: https://www.shadertoy.com/view/tlcSzs
local_folder: assets/love-top-1000/000181-tlcSzs-Photoreal_Clouds
render_sample: artifacts/render-samples/tlcSzs-Photoreal_Clouds.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

## 视觉理解

截图是一个逐帧累积中的云层光传输场景：蓝天与白云占据主体，前景有棕色实心球/巨型环面遮挡，底部是绿色地面和地平线。画面有明显 Monte Carlo 噪声，但云体的逆光、阴影和地面反照已经能看出多次散射的目标。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::随机积分的跨帧累积与历史有效性

函数 f采样介质(世界点):
    [1] 云边界 = 上下不对称高度项
    云边界 += 低频边界噪声 + 三层递增频率的边缘噪声 - 云量阈值
    分别计算云地面球体与环面的SDF混合权重
    返回 f按散射率预乘混合(空气, 云, 固体, 地面)

函数 f追踪一条随机介质路径(像素, 样本编号):
    构造带亚像素抖动的相机射线
    步长 = 0.15; 位置沿射线随机偏移一个首步
    tint = 1; emission = 0; 上一介质色 = f采样介质(位置).tint
    [2] 最多循环150步:
        介质 = f采样介质(位置)
        本步长度 = 步长 * [0.1, 1.9)随机数; 下一步基础长度 *= 1.01
        tint *= 上一与当前介质色的几何透射近似
        emission += tint * 介质.emission * 代表长度
        若 f按介质散射率与代表长度抽样事件():
            [3] 若以1/6概率选择太阳直采样:
                用选择概率和相函数导数修正tint
                射线方向 = 太阳方向; 标记光线; 结束150步循环
            否则:
                从球面均匀方向采样并按eccentricity偏转
                用5/6选择概率修正tint，再钳制到[0,5]
                tint *= scatterTint
        位置 += 射线方向 * 本步长度
    若标记光线:
        [4] 沿太阳方向固定0.15步长循环53次，只累计吸收与散射损失
        emission += 太阳颜色 * tint
    返回 emission

函数 f更新BufferA(像素, 上一帧A):
    每像素样本数 = clamp(11 * 320*180 / 当前像素数, 最小1, 最大100)
    当前样本和 = 0; 当前计数 = 0
    对每个当前样本调用 f追踪一条随机介质路径
    [5] 若 iFrame > 0 且鼠标未按下: 当前样本和计数 += 上一帧A同像素
    输出 (RGB样本和, A样本数)

函数 f显示(像素, 当前A):
    [6] 读取当前样本和计数
    若计数低于51.2: 按计数估计方块尺寸并合并邻域样本和
    线性均值 = RGB样本和 / A样本数
    应用黑位软裁切、通道梯度、白位软压缩和sRGB编码
    输出颜色
```

### 逻辑梳理

1. Common 提供整数哈希随机数、连续 3D value noise 和可选的 Catmull-Rom 重建；Buffer A 执行随机介质路径并写历史，Image 只读取当前 A 并显示。
2. `SampleMedia` 用 `ScatterData(scatter,tint,emission,scatterTint,eccentricity)` 统一表示空气、云、地面和固体。SDF 只控制介质混合，并不执行表面求交。
3. 每个当前帧样本最多走 150 步，基础步长从 0.15 每步增长 1%，实际步长再乘 `[0.1,1.9)` 随机因子；循环只有选择太阳直采样时提前退出，源码中按 tint 提前停止的分支已被注释。
4. 散射事件由 `pow(1-scatter, pointH) < rand()` 决定。事件中 1/6 转向太阳并进入 53 步 shadow march，其余 5/6 改为偏心随机方向继续传播，因此多次散射次数没有独立上限，只受 150 步预算限制。
5. Buffer A 的 RGB 保存样本和，A 保存样本数。首帧或按住鼠标时不继承历史；静态状态下逐帧相加。当前编译未启用 `ANIMATE`，所以历史没有 0.97 衰减。
6. Image 在正常分辨率下可对低计数像素合并局部方块，然后严格用 RGB/A 求均值；tone mapping 和 sRGB 转换不回写历史。

### 关键算法

**1. 统一介质与显式多频云边界。** `SampleMedia` 输入世界点，输出五参数 `ScatterData`。云大形由 `pos.y²/mix(1,12,step(0,pos.y))` 形成平底，再调用 4 次 `Noise`：`p/3` 的低频项决定边界，`2p/6p/18p` 三项修边。它符合[多频信号叠加](../公共逻辑/多频信号叠加.md)的输入输出骨架，但频率与权重在源码中手工展开为 `1.5,0.7,0.25,0.16`，不是循环 fBM。`Mix` 先按 scatter 预乘其他属性再反除，边界处可能因 `m.scatter` 很小而不稳定。

**2. 介质自由程的离散随机近似。** 主 marcher 每次调用一次 `SampleMedia`，用 `1-(1-scatter)^pointH` 作为本步至少发生一次散射的概率。步长随机化和每步 1% 增长掩盖层带并扩大可达距离，但它并非严格指数自由程采样；无直采样事件的路径会耗尽 150 步并只返回已有 emission，而当前所有介质 emission 都是零。

**3. 直接光与继续散射的概率分支。** 太阳分支概率为 `1/6`，通过除以选择概率并乘相函数映射导数补偿；继续散射分支除以 `5/6`，用 `SphereMap` 均匀球面样本再按 `eccentricity` 变形。源码随后把 tint 钳到 5，且作者注明 `directLightProportion` 会改变亮度，所以这是一种有偏的降方差实验，不是完整无偏体积路径追踪。

**4. 固定长度太阳阴影段。** 选中太阳后主循环立即结束，再以 `0.15` 步长执行 `int(8/0.15)=53` 次介质查询。它将 `scatter.tint*(1-scatter)` 当作每米保留比例并用相邻样本平均指数更新 tint，没有区间求交或提前退出；因此太阳方向固定最多再调用 53 次 `SampleMedia`。

**5. 精确样本和历史协议。** Buffer A 采用[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的“RGB 样本和 + A 计数”协议。每帧样本数为整数公式 `max(1,11*57600/(width*height))` 且循环硬上限 100；`iFrame>0 && iMouse.z<=0` 才加入上一帧。相机运动发生在按鼠标时，恰好也停止历史继承，但分辨率变化和程序参数变化没有额外验证。

**6. 历史与显示变换分离。** Image 在 mosaic 分支中合并邻域的样本和与计数，之后统一除以 alpha；低分辨率宏开启时改用 4 次 Catmull-Rom 采样。HDR 曲线先软裁黑位，再做通道增益和白位软压缩，最后转 sRGB。A 必须保持计数语义，不能在 Buffer A 预先除法后再进入此流程。

### 难点效果怎样形成

- **云的平底与碎边**由非对称高度项加四个频率的 value noise 共同形成。删掉 `p/3` 低频项后高频细节仍在，但云团失去连贯大轮廓；删掉后三项则保留平滑云块，边缘明显变圆。
- **云内反照和地面返光**来自非太阳事件继续改变方向，路径可在不同介质间多次散射。强制每次事件都走太阳分支会更快得到直射云影，但地面/云之间的间接层次消失。
- **逆光与光柱**由太阳直采样分支、偏心导数权重和 53 步吸收段形成。移除 shadow march 后太阳样本仍亮，但不再被沿途云和固体遮挡，体积层次会趋于平。
- **逐帧去噪**来自样本和持续增长而非单帧滤波。删除上一帧相加后每帧都回到当前 `numPasses` 的噪声；错误地直接显示 RGB 样本和则会随帧数持续变亮。
- **低样本可读性**由 mosaic 邻域合并与最终 HDR 曲线提供。关闭 mosaic 不改变估计值，却会在累计早期显示更细、更强的逐像素噪声。

## 其他信息

### 可复用技巧

- 把体积、地面和固体统一成 `ScatterData`，能让材质切换只发生在采样函数里。
- 多次散射可以写成随机方向改变，而不是显式 bounce 树。
- Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。
- 低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

### 局限

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 `directLightProportion` 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。

### 原代码阅读与教学拆解

### 当前代码阅读

三 pass：Common 放随机哈希、连续 3D noise 和 Catmull-Rom 采样；Buffer A 做随机介质 marcher 并自反馈累积；Image 对累积 HDR buffer 做 tone mapping。

核心抽象是 `ScatterData`，把每个空间点的介质写成 `scatter`、`tint`、`emission`、`scatterTint`、`eccentricity`。`SampleMedia` 用多层 `Noise` 生成云的 SDF，叠加地面和测试物体/环面，把空气、云、地面和物体都看作不同密度的介质。Buffer A 对每个像素跑多个随机 pass，每条 ray 最多 march 150 步；遇到散射事件时，一部分概率直接采样太阳方向并进入 shadow loop，另一部分用 `SphereMap` 生成随机散射方向并按 eccentricity 偏置。最后把 emission 写回 buffer，并在鼠标未按下时和上一帧累积。

Image pass 把 `fragColour.rgb / fragColour.a` 的平均辐射做自定义 HDR-to-LDR 曲线，支持低样本 mosaic preview 和降分辨率时的 Catmull-Rom 重建。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

学习要点：
- 把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。
- 多次散射可以写成随机方向改变，而不是显式 bounce 树。
- Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。
- 低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

练习方向：
- 第一阶段先定义统一介质接口。实现 `ScatterData`，让空气、云、地面、球和环面都返回 scatter、tint、emission、scatterTint、eccentricity；先用调试色显示每类介质的参数分布。
- 第二阶段分层写 `SampleMedia()`。先实现云 SDF 大形，再加入低频边界噪声、高频边缘噪声、地面/固体高密度介质和发射项；每层都要能单独显示 density、scatter 和 tint。
- 第三阶段只做随机散射事件。Buffer A marcher 在 150 步内按局部 scatter 概率决定 ray 是否改向，输出散射次数、终止原因、路径长度和最终命中介质；暂时不追求漂亮云，只验证随机介质路径。
- 第四阶段加入多次散射方向采样。使用 `SphereMap` 和 eccentricity 控制新方向，比较各向同性、前向散射、后向散射三种版本；观察云边缘和背光处亮度如何变化。
- 第五阶段加入 direct-light 分支。部分样本转向太阳并进入 shadow loop，比较不同 `directLightProportion` 对亮度偏差、噪声、收敛速度和 clamp 需求的影响；明确作者注释中的非完全无偏风险。
- 第六阶段接入 self-feedback 累积。Buffer A 存 radiance 和 sample count，记录首帧、低样本、高样本和相机移动后的历史残留；这类高成本体积路径追踪不能用单帧评价质量。
- 第七阶段拆 Image pass 重建。比较普通平均、mosaic preview、Catmull-Rom 重建、HDR-to-LDR 曲线和噪声 clamp；分清“预览重建”和“物理采样”各自解决的问题。
- 最后把它作为高级体积路径追踪案例：统一介质模型、随机散射、多帧收敛和高成本预算是核心；它不是快速云贴图，也不是生产级实时云方案。

### 原其他信息

### 原可复用技巧记录

- 把体积、地面和固体统一成 `ScatterData`，能让材质切换只发生在采样函数里。
- 多次散射可以写成随机方向改变，而不是显式 bounce 树。
- Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。
- 低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

### 原局限记录

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 `directLightProportion` 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。

### 二次复查记录

这篇应放在“高级体积路径追踪/云体多次散射”章节，而不是普通 procedural cloud。它的目标不是用几次密度积分快速画一朵云，而是在 Shadertoy 里模拟光在空气、云、地面和固体之间随机散射的过程。学习顺序上，它应该排在基础体积 raymarch、单次散射和相函数之后，用来讨论为什么多次散射会昂贵、为什么需要逐帧累积，以及为什么能量校正很容易出问题。

`ScatterData` 是最重要的抽象：`scatter` 表示每米发生散射的概率，`tint` 表示穿过介质后的吸收/透射颜色，`emission` 表示自发光，`scatterTint` 表示散射后光的颜色，`eccentricity` 表示相函数偏向。`SampleMedia(pos)` 把空气、云、地面和固体都返回成这个结构。云本体先用 `pos.y*pos.y` 做上下不对称的基础 SDF，让云底更平，再叠加低频边界 noise 和多层高频边缘 noise；地面与球/环面也被视为极高密度介质混进同一套模型。

Buffer A 的 marcher 不是“固定方向积分一次密度”。每条 ray 先在介质中前进，按 `pow(1-scatter.scatter, pointH) < rand()` 随机决定是否发生散射事件；发生后，一部分概率变成指向太阳的 direct-light ray，随后进入不再散射的 shadow loop，另一部分用 `SphereMap(rand2())` 生成新方向，并按 `eccentricity` 把方向偏向/背向当前 ray。这样它用随机改向代替显式嵌套 bounce loop，能表达云层间的反照和地面/物体参与的光传输，但必须依赖大量样本收敛。

Image pass 的职责也很工程化：Buffer A 存的是累计的 `rgb` 和样本数 `a`，Image 先做平均，再套自定义 HDR-to-LDR 曲线；低样本时还可用 mosaic preview 或降分辨率 Catmull-Rom 重建改善观感。它的独特亮点是把“介质定义、随机散射、直接光 shadow、逐帧累计、tone mapping”拆成一条完整链路。局限也要在教学里讲清楚：`directLightProportion` 会影响亮度说明估计并不完全无偏，bounce 能量有 clamp 防噪点，单帧噪声高，预览端需要把它标为高成本累积型案例。

### 质量审计记录

审计结论：这篇应归入 CC BY-SA high-cost volumetric path tracing / unified ScatterData media model / progressive cloud multiple scattering。它是高级体积光传输样本，不是快速程序云贴图。

教学手册中建议以 `ScatterData` 为主轴：空气、云、地面、球和环面都由 `SampleMedia` 返回 scatter、tint、emission、scatterTint、eccentricity；Buffer A 每像素跑随机 marcher，在 150 步内按局部散射概率随机改向，部分样本转向太阳并进入 shadow loop，其他样本用 `SphereMap` 和 eccentricity 生成新方向。每帧把 radiance 和 sample count 累积到自反馈 buffer，Image pass 再平均、mosaic preview/Catmull-Rom 重建和 HDR-to-LDR tone mapping。

质量边界：源码标注 Creative Commons Attribution-ShareAlike 4.0。作者注释已指出 `directLightProportion` 会影响亮度，说明估计不是完全无偏；还用 clamp 抑制少见多次散射噪点。它必须标成多帧收敛、高噪声、高成本案例，不能拿单帧截图评价云体质量。
