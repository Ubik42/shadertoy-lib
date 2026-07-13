# The cubitree

```yaml
id: 4dXSzn
name: The cubitree
author: XT95
source_url: https://www.shadertoy.com/view/4dXSzn
local_folder: assets/love-top-1000/000134-4dXSzn-The_cubitree
thumbnail: assets/love-top-1000/000134-4dXSzn-The_cubitree/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_fractal_cubes_restricted
```

## 简介

一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。

## 视觉理解

画面是强背光下的抽象方块树：由许多小立方体和球体组成的分形枝条围绕中心生长，背景有明亮黄绿色太阳光和 bloom，整体像数字树、能量雕塑或 demoscene 风格对象。

原始标签包括：fractal, distancefield, sky, tree。源码标注 CC BY-NC-SA 3.0。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Image 的反馈后处理 shader。Buffer A 做主 raymarch。`map()` 先对空间反复 `abs()` 镜像，再按固定轴旋转，形成对称分形空间；随后循环 15 次，每次平移、旋转并放置一个随 `impulsTime` 脉冲变化尺寸的 box，最后再加一个 sphere。`ill` 全局变量记录当前最近 box 的发光强度，用于后续着色。

`raymarche()` 只做 42 步距离场推进，`normal()` 差分法线，`ambiantOcclusion()` 做 6 步 AO。`shade()` 使用天空色、方向光、`ill` 发光项、AO 和雾化混合。Buffer A 在输出时还与上一帧 `texture(iChannel0,q)` 按 0.8 混合，所以主体有时间拖影/累积感，并通过 jitter 减少锯齿。

Image pass 读取 Buffer A，做高对比幂次调色、IQ 风格 vignette，以及基于 mipmap 的 cheap bloom：`textureLod()` 读取多个 mip level，把亮部扩散出来。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 做关闭 feedback 的对比，分离几何本体和时间拖影。
- 把 15 次 box 迭代画成分形构造流程图。
- 与其他 fractal/SDF tree 条目建立“程序树”学习集合。
- 教学书中应与真实植物/叶序样本分开，放在“抽象分形雕塑”下。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个分形方块树 raymarch。Buffer A 用镜像、旋转和 15 次 box 迭代构造对称枝条，并与上一帧混合形成拖影；Image pass 用 mipmap bloom、暗角和幂次调色强化强背光的能量感。

学习要点：
- 这篇是抽象分形方块树、self-feedback 残影和 mip bloom 的组合，不是真实植物建模。
- `map` 中多次 `abs` 镜像和固定轴旋转先把空间折到对称区域，再通过 15 次 box 放置生成树状雕塑。
- box 尺寸受 `impulsTime` 和循环序号调制，几何节奏和时间脉冲绑定。
- 全局 `ill` 在距离场求值时记录最近结构的脉冲发光强度，让 shading 能把几何和发光绑定。
- Buffer A 与上一帧按 0.8 混合，产生时间残影、抗锯齿柔化和能量拖尾。
- Image pass 用 `textureLod` 多级 mip 采样做便宜 bloom，再加 vignette 和幂次调色。
- 结构、时间反馈和后期 bloom 三者要分开学习，否则容易误把后期能量感当作几何本体。

练习方向：
- 第一阶段关闭 feedback 和 bloom。只实现 `abs` 镜像、固定轴旋转和 15 次 box 迭代，输出距离值、命中步数、最近 box 层级和主体灰模。先看纯几何方块树。
- 第二阶段拆迭代结构。用调试色显示每次 box 放置或最近迭代层，记录平移、斜轴旋转、box 尺寸和循环序号如何形成树状雕塑。避免把后期拖影误读成真实几何分叉。
- 第三阶段加入 `ill` 辅助量。让 box 尺寸和发光强度随 `impulsTime` 与层级变化，比较全局副作用写法和结构化返回 `distance/material/emission` 的写法。学习距离场如何同时携带几何和发光节奏。
- 第四阶段开启 Buffer A self-feedback。测试混合权重 0.5、0.8、0.95 对残影长度、响应速度、抗锯齿柔化和相机切换历史残留的影响。把时间反馈视为独立层。
- 第五阶段接 mip bloom 和调色。用 `textureLod` 多级采样做便宜 bloom，再加 vignette、幂次调色和曝光控制。输出几何主体、发光层、反馈层、bloom 层和 final 五张图，明确能量感来自多层叠加。
- 第六阶段写分类边界。它是抽象分形雕塑/方块树，不是真实植物建模；授权 CC BY-NC-SA，商业或通用植物系统不要直接引用原代码。
- 做 15 层迭代贡献图：显示当前最近的 box 层级、每层 box 尺寸、旋转角和脉冲参数。分形树的形状不是随机噪声，而是固定迭代链逐层积累。
- 给 `ill` 做副作用审计：距离函数被 normal、AO、shadow 多次调用时，记录 `ill` 是否需要重置、是否会被非主命中点污染。全局发光辅助量很方便，但工程化时要变成显式返回值。
- 做 history reset 练习：相机跳变、分辨率变化、时间重置和参数突变时清空 feedback，再与不清空版本对照。自反馈 shader 需要明确什么时候历史有效。
- 拆 mip bloom 半径和曝光：分别读取 2/4/8/16 级 mip，记录亮部扩散范围、背景污染和细节损失。cheap bloom 很适合教学，但要知道它不是物理散射。
- 前端学习视图建议提供“灰模几何、发光辅助、历史反馈、mip bloom、final”五格并排。这个案例的核心就是几何、时间和后期三层共同塑形。
- 增加 fractal-box iteration viewer。逐层显示 `abs` 镜像、固定轴旋转、15 次 box 放置、box 尺寸、最近层级和最终距离，让抽象树形结构可追踪。
- 做 emission side-channel 面板。记录 `ill` 的重置、最近 box 发光强度、normal/AO 多次调用对全局副作用的影响，并对照结构化返回 `distance/material/emission` 的工程写法。
- 建 feedback/bloom 分层对照。并排展示关闭反馈、开启 0.8 history 混合、mip bloom、vignette/幂次调色和最终画面，说明能量感来自几何、历史和后期叠加。
- 做历史有效性调试。提供首帧、相机跳变、分辨率变化、时间重置、参数突变时的 reset 对照，帮助学习 self-feedback 的残留风险。
- 前端展示建议：提供 fractal-box iteration viewer、emission side-channel debugger、feedback-history reset controls、mip-bloom radius compare、geometry/emission/history/final split 和“抽象分形雕塑非真实植物建模”提示。

## 其他信息

### 可复用技巧

- `abs()` 镜像 + 旋转 + 重复放置 box 是快速生成对称分形物体的基本套路。
- 在 `map()` 中记录命中对象的辅助量，可用于把距离场和发光/材质绑定。
- self-feedback 混合可以给静态 raymarch 物体增加时间残影和柔化。
- mipmap bloom 是很便宜的亮部扩散方案，适合 Shadertoy 后处理。

### 局限

- 许可为 CC BY-NC-SA 3.0，不适合商业直接复用。
- feedback 混合会让首帧和快速切视角时有历史残留。
- 几何语义是抽象“树”，不是真实植物结构。

### 二次复查记录

The cubitree 应归入“分形 SDF 构造物 + feedback/bloom 能量感”的分支。它不像 `Phyllotaxes` 那样从真实植物规律出发，也不像普通树木用枝条递归；它用镜像折叠、旋转和 box 迭代造出一个像树的数字雕塑。教学上要把它当作抽象分形树，而不是植物建模。

`map` 的结构很适合拆解。先对空间多次 `abs` 镜像，并绕固定轴旋转，把空间折到对称区域；随后 15 次循环中，每次把点平移、绕斜轴旋转，再放置一个 box。box 尺寸受 `impulsTime` 和循环序号控制，靠近当前最近 box 时会更新全局 `ill`，用于后续发光。最后再加一个 sphere，避免形体只有硬盒。

`ill` 是这条的教学亮点之一：距离场返回的是几何距离，但作者额外记录“当前几何部件的脉冲发光强度”，让着色阶段能把结构节奏和发光绑定起来。Buffer A 输出时还与上一帧按 0.8 混合，形成残影和柔化；Image pass 用 `textureLod` 从多个 mip level 读取亮部，生成便宜 bloom。几何本体、时间残影和后期 bloom 三者缺一不可。

复刻时可以先关掉 feedback 和 bloom，只看镜像/旋转/box 迭代得到的主体；再加 `ill` 发光；最后加 self-feedback 和 mip bloom。这样学习者能分清“树形结构来自距离场”，“能量感来自时间和后期”。

### 质量审计记录

审计结论：这是抽象分形方块树、self-feedback 残影和 mip bloom 组合案例，源码标注 CC BY-NC-SA 3.0。它应放在 geometry.space-repetition-folding / fractal sculpture feedback 节点，而不是植物建模。

教学拆解应拆成三层：`map` 中多次 `abs` 镜像、旋转和 15 次 box 放置生成树状分形雕塑；全局 `ill` 在距离场求值时记录最近结构的脉冲发光强度，让 shading 能绑定几何节奏；Buffer A 与上一帧按 0.8 混合形成残影，Image pass 再用 `textureLod` 多级采样做便宜 bloom。结构、时间反馈和后期 bloom 三者共同构成能量感。

质量边界：feedback 会产生历史残留，几何语义是抽象“树”，不是真实枝叶系统；授权有非商业与相同方式共享限制。手册中应展示关闭 feedback/bloom 后的主体，帮助区分几何和后期。
