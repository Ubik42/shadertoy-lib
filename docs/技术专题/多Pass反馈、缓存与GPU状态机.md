# 多 Pass、反馈、缓存与 GPU 状态机：先定义数据，再解释画面

多 Pass Shader 的核心难点不是“有几个 Buffer”，而是每张纹理究竟承载什么数据，谁在什么时候读它，是否读上一帧，以及最终 Image 怎样把这些数据解释成画面。当前 1000 个案例中，多 Pass 至少承担五种完全不同职责：算法迭代、反馈状态、交互寄存器、昂贵函数缓存、时间/空间采样复用。

这篇以本地 `Jump Flooding`、`Liquid Toy`、`Fractal Explorer Multi-res.`、`Reservoir sampling` 和 `Fire!Fire!` 为锚点。它给出的是一种读代码和设计 GPU 数据流的方法，不是把所有 Buffer 都称为“后处理”。

## 开始前必须写出的数据契约

打开一个多 Pass Shader，第一张笔记应先填这张表。没写清之前，不应改颜色、噪声或循环次数。

| Pass | 本帧读取 | 是否读取上一帧 | 输出 RGBA 语义 | 初始化/reset | 谁消费它 |
|---|---|---|---|---|---|
| Buffer A | 例如 mask、鼠标、当前 G-buffer | 是/否 | 例如最近 seed、height、camera state、candidate | `iFrame == 0`、按键、分辨率变化 | Buffer B/Image |
| Buffer B | Buffer A、Buffer B 自身 | 是/否 | 例如 snapshot、filtered state、history reservoir | 迭代轮次/历史有效性 | Image/后续 Buffer |
| Image | 最终状态或缓存 | 通常否 | 颜色/深度/展示 | 无 | 显示 |

再补三条不可省略的元数据：坐标空间（pixel/UV/world/atlas）、数值范围（0..1、-1..1、world unit）和有效区域（整张纹理、前几个 texel、某个 atlas 页）。很多“黑屏”或“反馈脏掉”的问题，不是着色错误，而是这三条被省略了。

```mermaid
flowchart LR
  A[输入或初始化] --> B[算法/状态 Buffer]
  B --> C[下一轮 Buffer 或自反馈]
  C --> D[缓存/重投影/材质解释]
  D --> E[Image 显示]
  C -.上一帧.-> B
```

## 1. 算法 Buffer：存最近种子，不存好看的颜色

[`Jump Flooding`](../../curation/01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md) 是最适合建立心智模型的锚点。它的 Buffer A 每 13 帧循环：第 0 轮从输入 mask 初始化种子，轮廓像素写自己的 `fragCoord`，非种子写零；后续 12 轮从大到小的 3x3 跳跃邻域传播“最近种子坐标”。它不存距离，也不存最终彩虹颜色。

```glsl
// 初始化：RG 是种子像素坐标，零值代表当前还没有候选种子。
if (isSeed(mask, fragCoord)) {
    fragColor = vec4(fragCoord, 0.0, 0.0);
} else {
    fragColor = vec4(0.0);
}

// 一轮 JFA：从上一帧读取 3x3 个大跨度候选 seed，保留最近者。
int stepWidth = int(exp2(maxLevel - level) + 0.5);
vec2 bestSeed = vec2(0.0);
float bestDistance = 1e9;
for (int y = -1; y <= 1; ++y)
for (int x = -1; x <= 1; ++x) {
    vec2 candidate = loadPreviousSeed(pixel + ivec2(x, y) * stepWidth);
    if (valid(candidate) && length(candidate - pixel) < bestDistance) {
        bestSeed = candidate;
        bestDistance = length(candidate - pixel);
    }
}
fragColor = vec4(bestSeed, 0.0, 0.0);
```

Buffer B 在这个案例里不是算法必需，而是教学 snapshot：它冻结某一轮 Buffer A；Image 用同一份 `nearestSeed` 派生方向场、彩虹距离环和轮廓。这个案例说明：**算法资产是最近点场，颜色只是一个可替换的查看器。**

JFA 的边界也要保留：它是近似最近点传播，不等于严格 EDT；它依赖完整帧序，必须在初始化和所有跳跃轮次完成后再评估结果。

## 2. 反馈状态：上一帧可能是 height、force 或历史颜色

[`Liquid Toy`](../../curation/01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md) 的 Buffer A 只保存单通道灰度 height。下一帧从上一帧高度差分出 gradient，将采样 UV 反向偏移，再加入噪声流场、衰减和新的笔刷注入。Image 才把 height 差分为法线，用高光、背光和彩边包装成油墨/凝胶感。

```glsl
float oldHeight = texture(iChannel0, uv).r;
vec2 grad = vec2(
    sampleHeight(uv + dx) - sampleHeight(uv - dx),
    sampleHeight(uv + dy) - sampleHeight(uv - dy)
);

vec2 advectedUv = uv - gradientStrength * grad + noiseFlow(uv, iTime);
float transported = texture(iChannel0, advectedUv).r;
float injected = brushMask(uv, mouseWorldPosition);
float nextHeight = max(transported - fade * iTimeDelta, injected);
```

它的正确解释是“标量反馈高度场”，不是 Navier-Stokes：没有速度场、压力、散度或 projection。要做真实流体，数据契约至少要扩展到 velocity、pressure、divergence、density、边界条件和求解迭代；要做油墨、湿痕、假火焰和凝胶，单标量 + gradient feedback 已足够。

`Fire!Fire!` 是同一思路的向量场变体：RG 编码有符号 force，Buffer A 注入 source，Buffer B 做 `uv - force` 反向平流，Buffer C 邻域平滑/阻尼/噪声旋转，Image 再把 force magnitude 着成火焰。视觉像流体，数据语义仍是“可控 force field”。

## 3. 固定 texel 是 GPU 寄存器，不是图片角落的脏点

[`Fractal Explorer Multi-res.`](../../curation/01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md) 的 Buffer A 在第 0 行少量 texel 保存相机位置、旋转、基础旋转、速度和时间。键鼠输入更新这些状态，移动前通过距离估计做碰撞回退。Buffer B 再在低分辨率区域预估当前 ray 的粗距离；Image 从 `recDis` 附近继续高分辨率 raymarch。

这种结构的关键不在“把变量存进纹理”这一动作，而在四个规则：

1. **固定地址**：每个 state texel 的坐标和通道不变，例如 `(0,0)=position`、`(1,0)=rotation`。
2. **首帧默认值**：`iFrame == 0` 时写完整状态，不能读未初始化反馈。
3. **读旧写新**：本帧先 `texelFetch` 上一帧状态，再统一写回当前帧。
4. **事件边沿**：按键、reset、分辨率变化和输入丢失必须有明确分支，不能依靠最终颜色掩盖状态损坏。

```glsl
// Buffer A 伪代码：状态区和画面区必须互不混淆。
if (fragCoord == vec2(0.5, 0.5)) {
    fragColor = vec4(nextCameraPosition, 1.0);
    return;
}
if (fragCoord == vec2(1.5, 0.5)) {
    fragColor = nextCameraRotation;
    return;
}

// 其余像素可用于图像或缓存；读取状态始终用 texelFetch，避免滤波污染。
```

`Liquid in glass` 也使用相同模式保存 `p/q/v/L/pr`，但这些寄存器驱动的是容器晃动与液面倾斜。固定 texel 是一类可复用的 GPU 状态表模式，不属于任何特定题材。

## 4. 缓存不是贴图：预计算的目标是少做昂贵查询

`Fractal Explorer Multi-res.` 的 Buffer B 不是最终画面缩略图，而是低分辨率 distance cache。Image 读取 `recDis` 作为精细 march 的起点，从而减少昂贵分形距离估计调用。`Desert Passage II` 的 cubemap 函数缓存、`Precalculated Voronoi Heightmap` 的高度图、Radiance Cascades 的光照 atlas 都属于同一大类：**用显存和更新逻辑换取最终 pass 的查询预算。**

缓存设计要明确：

| 问题 | 必须回答 |
|---|---|
| 存什么 | height、distance、seed、radiance、feature 还是 camera state？ |
| 空间怎么编码 | 2D UV、atlas、cubemap face、固定 texel 或 3D slice？ |
| 何时失效 | 相机移动、输入变更、参数变更、分辨率变更、对象动画？ |
| 如何验证 | cache value、ground truth、误差、节省步数、可见伪影？ |

缓存不是自动正确。`recDis` 过短会浪费细 march，过长会漏掉表面或穿透；需要输出 cache error heatmap、实际节省步数和相机运动中的失效区域。

## 5. 历史复用：复用样本，不是模糊画面

[`Reservoir sampling`](../../curation/01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md) 将这个问题推到高阶。Buffer A 生成 G-buffer 和一个 AO/visibility 候选方向；Buffer B 将当前世界点投影回历史帧并合并 temporal reservoir；Buffer C/D 从邻域合并 spatial reservoir；Image 对比分屏结果。

一个 reservoir 的最小语义是候选 `y`、总权重 `wsum` 和候选数 `m`。本例为了塞进有限 RGBA，还把方向与法线量化为 Fibonacci sphere ID，并把历史相机矩阵存进少量 texel。

```glsl
struct Reservoir {
    vec3 candidateDirection; // 可再次评估的方向，不是已模糊的 AO 值
    float weightSum;
    float sampleCount;
};

// 合并前先验证两像素是否属于可复用的同一局部表面。
bool valid = depthDifference < depthThreshold
          && dot(currentNormal, historyNormal) > normalThreshold
          && currentObjectId == historyObjectId;
if (valid) combineReservoirs(current, history);
```

这条路线的学习边界很明确：没有深度、法线、材质/对象 ID 或邻域 clamp 的历史复用会产生 ghosting、漏光和跨表面污染；直接使用 `wsum/m` 与重新 raycast 评估 candidate 之间还存在偏差/成本取舍。本例是 Reservoir/ReSTIR 思想的教学最小实现，不是完整生产级 ReSTIR。

## 五类状态系统的案例关系

| 角色 | 案例 | 共同骨架之外的独特价值 |
|---|---|---|
| 锚点：算法迭代 | [`Jump Flooding`](../../curation/01-深读源文档/逐篇分析/4syGWK-Jump_Flooding.md) | 最近 seed 坐标通过指数步长传播；Image 只是数据查看器。 |
| 锚点：标量反馈 | [`Liquid Toy`](../../curation/01-深读源文档/逐篇分析/fljBWc-Liquid_Toy.md) | height -> gradient advection -> material normal 的假流体闭环。 |
| 变体：向量反馈 | [`Fire!Fire!`](../../curation/01-深读源文档/逐篇分析/sdGBzt-Fire_Fire_.md) | force encode/decode、反向平流、邻域平滑与火焰颜色映射。 |
| 锚点：交互寄存器与缓存 | [`Fractal Explorer Multi-res.`](../../curation/01-深读源文档/逐篇分析/MdV3Wz-Fractal_Explorer_Multi-res.md) | state texel、键鼠、碰撞回退、低分辨率 distance cache。 |
| 高阶：时空样本复用 | [`Reservoir sampling`](../../curation/01-深读源文档/逐篇分析/stVfWc-Reservoir_sampling.md) | G-buffer、reprojection、validity 和 reservoir merge。 |
| 边界：单纯后期 | `Radial Blur` 等 | 有多次屏幕采样但不维护跨帧算法状态。 |

## 从最小实现到工程级的练习路线

1. 写一张自反馈 Buffer：首帧清零，鼠标注入一个点，之后每帧衰减。
2. 将颜色状态换成明确标量，例如 height；输出 raw state、gradient 和最终着色三张图。
3. 做 `Jump Flooding` 的 mask -> seed -> propagation -> distance 最小管线，逐轮检查大到小步长。
4. 用固定 texel 存一个可拖动的状态点、速度和 reset flag，写出地址表。
5. 将一个昂贵函数结果缓存到低分辨率 Buffer，输出 cache error 与节省步数。
6. 建 G-buffer 和最小 temporal reprojection，先显示 history UV 和 validity mask，再做颜色/样本复用。
7. 最后进入 reservoir、GI cache、denoiser 或神经网络 feature map；先写通道布局和收敛/失效策略，再看最终画质。

## 面向技术平台的状态调试面板

| 视图 | 用于回答什么 |
|---|---|
| Pass 图 | 谁读谁、哪里自反馈、哪里是最终显示？ |
| RGBA 字典 | 此像素/通道到底存 seed、height、velocity、state 还是颜色？ |
| Frame stepper | 第 0 帧、迭代中、settle 后、reset 后有什么区别？ |
| Pixel inspector | 当前像素读了哪些 texel、候选/历史值是什么、写回了什么？ |
| Cache/history validity | 为什么复用被接受或拒绝，误差和节省步骤是多少？ |
| State/atlas viewer | 固定 texel、2D atlas、cubemap face 或 slice 如何映射业务数据？ |

多 Pass Shader 的可维护性由这些可见的数据契约决定。没有它们，读者只能调最终颜色；有了它们，才可以安全替换输入、变更分辨率、提高缓存精度或把一段 Shadertoy 原型迁移进实际工具链。

更多条目和子路线见：[多 Pass、反馈 Buffer 与时间累积技术簇](../../curation/02-知识系统/深度教学手册/技术簇/多Pass反馈.md)。

## 引擎迁移卡 ⭐⭐⭐

| Shadertoy Buffer 角色 | 引擎资源 | 生命周期与关键约束 |
|---|---|---|
| 单/多标量反馈场 | Ping-pong Render Target / Compute UAV | 读取旧版本、写入新版本；分辨率和域变化时 reset。 |
| 固定 texel 状态表 | StructuredBuffer / Constant Buffer / 小型 UAV | 按记录寻址，不让全屏像素重复更新同一状态。 |
| 当前帧派生场 | Render Graph transient texture | 只服务本帧下游，不需要跨帧持久化。 |
| 渐进缓存 | Persistent texture + version/progress | 参数版本变化时失效；缓存完成与显示收敛分别计数。 |
| 颜色/几何历史 | History RT + motion/depth/normal validity | 相机切换、遮挡和材质变化必须拒绝历史。 |

迁移前应为每张资源写 `format、space、schema、producer、consumer、reset、sampler、debug view`。完整模板见[Shader 算法的引擎迁移数据契约](Shader算法的引擎迁移数据契约.md)，模拟状态的展开见[流体、粒子与可交互场](流体、粒子与可交互场.md)。
