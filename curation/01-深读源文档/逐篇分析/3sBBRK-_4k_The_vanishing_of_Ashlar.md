# [4k] The vanishing of Ashlar

```yaml
id: 3sBBRK
name: [4k] The vanishing of Ashlar
author: NuSan
source_url: https://www.shadertoy.com/view/3sBBRK
local_folder: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar
thumbnail: assets/love-top-1000/000124-3sBBRK-_4k_The_vanishing_of_Ashlar/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 `box`、`frontocta`、`octaedge`、`insidedist` 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

## 视觉理解

这是一个 PC 4k intro 风格的路径追踪/解析几何演出案例，核心是小体积代码中的 Ashlar 几何重构、bounce path tracing、bloom 后处理和音乐时间同步。它更适合放在 demoscene / code-size / 演出节奏专题中学习，而不是普通 SDF 示例或音频可视化。

原始标签包括：intro, 4k, outline。

原始描述线索：The vanishing of Ashlar by NuSan, PC 4k intro made for Outline Online 2020

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::共享节拍时间轴的音画同步

函数 f计算八面体边界值(点, 四轴尺寸):
    四个斜平面坐标 = f把xyz投影到四个45度斜轴(点)
    返回 max(abs(四个斜平面坐标) - 四轴尺寸)

函数 f更新解析命中(射线, 当前最近记录, 演出几何参数):
    [1] 当前最近记录 = f测试重复盒内部出射(射线, 当前最近记录)
    当前最近记录 = f测试外八面体前表面(射线, 当前最近记录)
    保存外层记录
    当前最近记录 = f测试中心八面体内外面(射线, 当前最近记录)
    当前最近记录 = f用重复盒裁切当前中心交点(射线, 当前最近记录)
    如果 当前交点落在中心八面体外: 恢复外层记录并再测试一次重复盒
    [2] 当前最近记录 = f合并地面平面最近正交点(射线, 当前最近记录)
    返回 当前最近记录

函数 f计算八秒段落(宿主时间):
    演出时间 = 宿主时间 - 0.9
    段落 = int(min(16, 演出时间 / 8)); 段内时间 = 演出时间 mod 8
    [3] 参数 = f从16项mot表派生镜头景深视场几何尺寸重复与灯光(段落, 段内时间)
    返回 演出时间, 参数

函数 f渲染BufferA像素(像素, 演出时间):
    参数 = f计算八秒段落(演出时间)
    相机基 = f由段落种子驱动Lissajous起点与目标()
    累积颜色 = 0
    [4] 循环 30 个独立样本:
        射线 = f加入随机圆盘景深并按焦距会聚(像素, 相机基, 样本号)
        循环 3 次反弹:
            命中 = f更新解析命中(射线, 空记录, 参数)
            如果 距离 > 10000: 退出反弹
            射线起点 = 命中点
            如果 命中点超出天空距离: 累加方向天空并退出反弹
            如果 灯光段开启: 累加中心燃烧与盒编号侧灯
            如果 已是第3次反弹: 退出反弹
            粗糙度 = f按中心形状或命中网格随机决定()
            射线 = f反射方向加入粗糙随机偏移()
    返回 0.6 * 累积颜色 / 30

函数 f后处理(BufferA, 像素, 宿主时间):
    原色 = f线性采样(BufferA, 像素)
    Bloom和 = 0
    [5] 对 5乘5 邻域的25个偏移:
        Bloom和 += f按分辨率选择mip层采样同一BufferA(偏移)
    原色 += Bloom和 * clamp(dot(Bloom和, 0.01) - 0.2, 0, 1) * 0.1
    原色 = pow(smoothstep(0, 1, 原色), 0.6)
    [6] 输出 = 原色 * saturate((宿主时间 - 0.9) * 2) * saturate(127 - (宿主时间 - 0.9))
    返回 输出
```

### 逻辑梳理

1. Common 只提供 `sat` 与四个无三角函数 hash；Buffer A 无任何输入或历史，逐帧独立生成路径追踪结果；Image 以线性和 mipmap 两种采样器读取同一个 Buffer A。
2. 时间减去 `0.9` 秒后按 8 秒切成最多 16 段，`mot[16]` 的三个分量分别编码相机随机种子/偏移、焦距与景深强度、外层和中心形状种子。
3. 场景不是 SDF march：`box` 与 `frontocta` 都解析计算射线交点，并通过全局 `d/n/boxid` 维护最近命中；最后再与地面平面竞争。
4. 每像素每帧固定做 30 个景深样本，每个样本最多 3 次反弹；命中后按粗糙度扰动反射，没有跨帧积累、吞吐衰减或 Russian roulette。
5. 段落参数逐步挤出内外八面体、改变重复盒尺度、把镜头沿 Lissajous 曲线和“跳伞”方向移动，并在后段开启侧灯与中心燃烧。
6. Image 直接读原 Buffer，再对同一 Buffer 做 25 次高 mip 邻域采样生成阈值 bloom，最后平滑钳位、gamma、淡入和 127 秒淡出。
7. `iChannel2` 的 SoundCloud 音轨没有被 GLSL 采样；视觉只靠固定时间表与外部播放器约定同步，并非 FFT 音频响应。

### 关键算法

**1. 盒与八面体共享最近命中副作用。** `box` 用分量除法求盒面候选，`frontocta` 用四组斜平面近远区间求前/后交点，两者只在候选为正且优于全局 `d` 时同步写入 `d` 和 `n`。这符合[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)的记录协议，但记录通过全局变量传递，调用顺序就是几何布尔逻辑的一部分。

**2. 每次反弹最多测试三次重复盒、两个八面体和一个平面。** 固定顺序先处理起点位于盒内的出射，再保存外八面体交点、尝试中心八面体及盒裁切，必要时恢复外层记录，最后测试地面。它没有迭代收敛成本，但分母接近零和边界 `step` 仍可能产生数值敏感性。

**3. 16 项 cue 表驱动演出。** 时间轴对应[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)的外部音轨模式：`section=floor((iTime-0.9)/8)`，所有几何、镜头和灯光都独立由该时间求值，musicstream 不进入着色器。源码把上限写成 `min(16., ...)`，到约 128.9 秒会索引 `mot[16]` 越界；正常 Image 已在 127.9 秒前淡黑，但 Buffer 仍存在未定义访问边界。

**4. 30 样本乘 3 反弹是单帧预算。** 外层样本循环固定 30 次，内层固定 3 次，最多 90 个路径段；最后一段在 `j==2` 处不再生成反弹。随机数依赖像素、样本号、反弹号和 `fract(time)`，因此动画帧间噪声会变化，但 Buffer 没有读取上一帧。

**5. Bloom 复用同一 Buffer 的 mip 链。** 双循环实际取 `i,j=-2,-1,0,1,2`，共 25 次 `textureLod`；高于 720p 用 mip 6，否则 mip 4。Image 的 `iChannel0` 给原图线性采样，`iChannel1` 指向同一输出但开启 mipmap，亮度阈值决定 bloom 强度。

**6. 淡入淡出不保护 Buffer 的时间索引。** Image 乘 `sat(time*2)*sat(127-time)`，在开头约 0.5 秒淡入，在 `time=127..128` 淡出。该门控发生在 Buffer A 之后，所以不能阻止前述 `mot[16]` 越界，只能把最终颜色遮黑。

### 难点效果怎样形成

- Ashlar 空间来自外八面体壳、中心八面体和重复盒交点的有序覆盖。删除中心 `frontocta(osize2,1)` 与随后盒裁切，只剩外壳房间和地面，中心消失/挤出叙事不再成立。
- 反射层次由最多 3 次粗糙反弹形成。把反弹数替换为 1，解析轮廓和直接发光仍在，但空间中通过镜面/粗糙表面看到的二级结构消失，单帧解析求交预算约降为三分之一。
- 景深来自每个样本的随机光圈偏移和焦距补偿；30 次样本只在当前帧平均。关闭 `voff` 会让画面更锐，动态噪声减少，但不会改变镜头路径或几何命中。
- 后段蓝色灯光由 `light`、`bright`、`boxid` 和时间 hash 直接加色，不是光线携带的能量。移除灯光加色后仍能看到天空和反射几何，但“燃烧/消失”高潮会变成暗色结构变化。
- 关闭 Image 的 25-tap bloom 可直接看到 Buffer A 的颗粒路径样本；几何、DOF 和反弹都保留，但强亮侧灯不会扩散成演出所需的光晕。

## 其他信息

### 可复用技巧

- 用极少的解析 primitive 组合出可反复重构的空间，适合 4k intro 和短代码演出。
- Buffer A 负责高成本 path tracing，Image pass 只做 bloom、调色和淡入淡出，pass 分工清晰。
- 多次 bounce 不一定要完整通用材质系统，固定几何和固定演出镜头可以大幅压缩代码。
- SoundCloud 在在线版本里主要承担配乐/同步，学习时应把几何与时间轴先拆出来。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 PC 4k intro 风格的多 pass shader。Buffer A 是主路径追踪 pass，Image pass 读取 Buffer A 做 bloom、色调和淡入淡出；Common pass 提供共享定义。
- 关键实现：Buffer A 里 `SAMPLE_COUNT` 为 30，并在主循环中做多次 bounce；`box`、`frontocta`、`octaedge`、`insidedist` 组合出盒体与八面体相关的解析求交/距离逻辑，形成不断消失或重构的 Ashlar 几何空间。
- 资源与同步：Image pass 使用 buffer 做后处理，同时 metadata 中带 SoundCloud `musicstream`。源码注释说明原始 GPU synth 无法移植，当前在线版本依赖 SoundCloud 同步；本地学习时应把它看作“音乐时间同步的 demoscene 场景”，而不是普通音频频谱可视化。
- 学习价值：适合作为“极小体积代码中的路径追踪、解析几何和演出节奏控制”样本。后续研究 4k intro、低代码量几何构造、bloom 后处理时优先索引。

### 质量审计记录

审计结论：这是 PC 4k intro 风格的路径追踪/解析几何演出案例，应放在 composition.performance-codegolf / demoscene path traced intro 节点。机器初稿中的泛泛 SDF 或音频可视化分类应被覆盖；它的核心是小体积代码里的解析几何、bounce path tracing、bloom 后处理和音乐时间同步。

教学拆解应按 pass 讲：Buffer A 是主渲染 pass，`SAMPLE_COUNT=30` 并做多次 bounce；`box/frontocta/octaedge/insidedist` 等函数组合出盒体与八面体相关的几何空间，形成 Ashlar 几何的消失/重构；Image pass 读取 Buffer A 做 bloom、调色、淡入淡出。SoundCloud 主要用于在线版本时间同步，原始 GPU synth 无法移植，不应把它误归为 FFT 音频可视化。

质量边界：4k intro 代码通常高度压缩，学习应提炼演出结构和解析几何思路。手册中应把它和常规 raymarch 场景分开，归入 demoscene/code-size/演出节奏专题。

### 原有教学拆解记录

#### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、PBR、BRDF、粗糙度与金属度。难度 5，定位：参考样本。

学习说明：

[4k] The vanishing of Ashlar 是一个 PC 4k intro 风格的路径追踪/解析几何演出案例。Buffer A 用多次 bounce path tracing 和 `box`、`frontocta`、`octaedge`、`insidedist` 组合 Ashlar 几何空间，Image pass 负责 bloom、调色和淡入淡出。它适合作为 demoscene 短代码、解析几何构造、音乐时间同步和演出节奏控制的学习样本。

学习要点：
- Buffer A 是主渲染 pass，`SAMPLE_COUNT=30` 并做多 bounce path tracing；Image pass 只负责 bloom、调色、淡入淡出和最终演出包装。
- `box/frontocta/octaedge/insidedist` 等少量解析几何函数组合出 Ashlar 的盒体/八面体空间，体现 4k intro 用极少 primitive 建立识别度的方式。
- 固定几何、固定镜头和固定段落节奏让路径追踪代码可以大幅压缩，不需要完整通用材质系统。
- SoundCloud 主要负责在线版本时间同步，原始 GPU synth 不可移植；它不是 FFT 频谱驱动视觉。
- 学习时应把“解析几何重构”“bounce path tracing”“Image pass bloom 后期”“音乐时间轴演出”拆成四层。

练习方向：
- 第一阶段只保留核心解析几何。用 `box`、`frontocta`、`octaedge`、`insidedist` 做灰模 Ashlar 空间，输出当前命中 primitive 类型、距离和法线；先看几何，不看 bloom。
- 第二阶段拆 Buffer A path tracing。把 bounce 数设为 1、2、4，对比固定镜头下多次反射对空间深度、亮面互相照亮、噪声和代码成本的贡献。
- 第三阶段关闭 Image pass 包装。先只看 Buffer A 原始 path tracing 结果，再逐步恢复 bloom、fade、调色和淡入淡出；区分渲染本体和演出后期。
- 第四阶段抽时间线关键帧。按音乐/演出时间抽 5-8 个关键时刻，标注几何重构、消失、镜头状态、fade 段落和亮度变化；理解 4k intro 不是单帧场景。
- 第五阶段整理 demoscene 压缩策略。记录哪些几何被复用、哪些材质被固定、哪些镜头被硬编码，说明固定镜头/固定段落如何让 path tracing 代码大幅压缩。
- 第六阶段独立说明音乐同步。SoundCloud/音乐时间主要提供在线同步，不是 FFT 频谱驱动；视觉变化主要由演出时间控制，不能误分类为音频可视化。
- 第七阶段做原创 mini intro。用自有 primitive 重做一个 20 秒短演出，复用 Common、Buffer A、Image pass 分工、bounce path tracing 和时间线结构，不复用原题材。
- 最后把它归入 demoscene path traced intro：学习解析几何、bounce 渲染、Image 后期和演出节奏，不按普通 SDF 场景整理。

- 增加 pass 演出结构面板。显示 Common、Buffer A path tracing、Image bloom/fade、SoundCloud 时间同步的职责和数据流，避免把它误读成单 pass 几何 shader。
- 做 Ashlar 解析几何 inspector。分别展示 `box`、`frontocta`、`octaedge`、`insidedist` 的命中区域、法线、primitive 类型和组合后的几何重构状态。
- 建 bounce path tracing 对照。比较 1/2/4 bounce、`SAMPLE_COUNT=30` 原始结果、噪声、间接照明、反射深度和代码体积取舍，说明 4k intro 如何靠固定场景压缩渲染器。
- 做时间线关键帧 strip。按演出时间抽几何重构、消失、亮度爆发、fade 段落和镜头状态，把音乐同步作为导演时间轴，而不是 FFT 频谱驱动。
- 前端展示建议：提供 demoscene-pass graph、Ashlar-primitive inspector、bounce-count comparison、raw-vs-bloom/fade toggle、timeline keyframe strip、musicstream sync badge 和“PC4k 路径追踪 intro 非普通 SDF 场景”提示。
