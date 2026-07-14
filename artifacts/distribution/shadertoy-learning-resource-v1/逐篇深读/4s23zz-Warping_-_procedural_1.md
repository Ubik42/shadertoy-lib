# Warping - procedural 1

```yaml
id: 4s23zz
name: Warping - procedural 1
author: iq
source_url: https://www.shadertoy.com/view/4s23zz
local_folder: assets/love-top-1000/000355-4s23zz-Warping_-_procedural_1
render_sample: artifacts/render-samples/4s23zz-Warping_-_procedural_1.png
deep_status: reviewed_visual_and_code_restricted_domain_warp_fbm_foundation_quality
```

## 简介

一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。

## 视觉理解

截图是浅绿、灰白、褐色交织的二维大理石/流体纹理。画面有大量旋涡、拉伸、细线和柔软褶皱，但没有反馈 buffer；它是纯函数域扭曲的静态/缓慢动态纹理。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是 IQ 域扭曲教程条目。`fbm4` 和 `fbm6` 提供不同层数的噪声，`fbm4_2`/`fbm6_2` 把两个不同偏移的 fbm 组合成二维向量场。`func` 是核心：先轻微时间扰动坐标 `q`，再用低频 fbm 得到 offset `o`，用 `o` 的高频 fbm 得到二级位移 `n`，最后在 `q + 2*n + 1` 上重新采样得到强度 `f`。

颜色阶段不是直接显示 `f`，而是混合底色、`f`、`dot(n,n)`、`o.y` 和 `abs(n.x)+abs(n.y)`，再通过差分估计法线，做一个 2.5D 的光照感。最终取反、平方、调色，得到浅色浮雕般的程序纹理。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。

学习要点：
- domain warping 的核心链路是 `q -> o -> n -> p -> f`：低频 offset、二级位移和最终采样坐标逐级生成。
- `fbm4_2(q)` 提供二维低频流向 `o`，`fbm6_2(4*o)` 再生成二级折皱 `n`，不是简单把噪声值相加。
- 颜色阶段同时使用 `f`、`dot(n,n)`、`o.y`、`abs(n.x)+abs(n.y)`，中间 warp 向量本身也是美术信息。
- 邻近采样 `func(q+ex/ey)` 可估计 2D 标量场法线，让平面纹理有浅浮雕光照。
- 它是纯函数坐标扭曲，不是反馈流体；若要真实流体需要速度场、压力解算或 buffer 状态。

练习方向：
- 第一阶段实现基础噪声组件。写 value noise、`fbm4` 和输出二维向量的 `fbm*_2`，分别显示单 octave、4 层 fBM、6 层 fBM 和二维向量场方向。
- 第二阶段按 `q -> o -> n -> p -> f` 可视化。逐步输出低频 offset `o`、二级位移 `n`、最终采样坐标 `p` 和强度场 `f`，确认 domain warp 是坐标链路，不是把噪声值相加。
- 第三阶段把中间变量用于美术。分别用 `f`、`dot(n,n)`、`o.y`、`abs(n.x)+abs(n.y)` 驱动颜色，观察中间 warp 向量如何形成矿物纹、颜料沉积、流体褶皱和区域分色。
- 第四阶段加入 2D 标量场法线。用邻近采样估计 `func(q+ex/ey)` 梯度，加一盏斜向光，对比普通 fBM、一次 warp、二级 warp、带浮雕光照四版。
- 第五阶段做迁移参数表。调整 warp 幅度、octave 数、时间扰动、调色板和法线强度，记录哪些参数适合大理石、云纹、能量液体、腐蚀 mask 或 UI 背景，哪些会变成脏噪声。
- 第六阶段写授权和边界。它是教育分析的 domain warp 基础范式，不是反馈流体；源码头部限制严格，文档保留 URL/署名/未修改截图规则，迁移时用自有实现。
- 做 warp 链路仪表盘：同时显示 `o` 向量场、`n` 向量场、`f` 强度、法线光照和最终调色。domain warping 最容易被误解成一张噪声图，仪表盘能强调它是多级坐标管线。
- 建立参数失败案例：warp 幅度过大导致拉裂、octave 过多导致脏噪声、法线过强导致浮雕塑料感、调色过宽导致主题不清。每个失败都配一条修正建议。
- 与反馈流体对照：同一配色下展示静态 domain warp、时间平移 domain warp、真正 feedback advect 三种。这样能帮助学习者区分“看起来像流体”和“有状态流体模拟”。
- 增加 domain-warp pipeline inspector。按 `q -> o -> n -> p -> f` 显示基础坐标、低频 offset、二级位移、最终采样坐标和强度场。
- 做 intermediate-variable color panel。分别用 `f`、`dot(n,n)`、`o.y`、`abs(n.x)+abs(n.y)` 驱动颜色，展示中间 warp 向量如何成为美术信息。
- 建 2D scalar normal 面板。显示 `func(q+ex/ey)` 差分、梯度、伪法线、光照和浅浮雕效果，连接程序纹理与材质法线学习。
- 做参数失败与修正库。收集 warp 过强、octave 过多、法线过强、调色过宽、时间扰动过快等失败样例和修正方向。
- 前端展示建议：提供 q-o-n-p-f pipeline viewer、warp-vector field overlays、intermediate-color mixer、2D normal/lighting debugger、failure-case gallery、restricted-source badge 和“domain warp 纹理非反馈流体”提示。

## 其他信息

### 可复用技巧

- domain warping 的关键是“用噪声坐标去采样另一个噪声”，而不是简单叠加噪声值。
- 输出 offset `o` 和二级位移 `n` 都可参与调色，能显著提升层次。
- 对 2D 强度场做差分法线，可以让平面纹理有浮雕光照感。

### 局限

- 源码头部明确禁止用于训练 AI 模型；本文档仅作本地理解与教育分析。
- 不是反馈流体，所有流动感都来自坐标扭曲和时间扰动。
- 作为教程条目很强，但语义对象很弱，分类时应归入 procedural texture/domain warping。

### 二次复查记录

Warping - procedural 1 是 domain warping 的基础示范：它先用普通 value noise/fbm 构造一个二维坐标偏移场，再拿这个偏移场去采样下一层噪声。读源码时不要把 `f` 当成唯一输出，真正的结构是 `q -> o -> n -> p -> f`。`o` 是低频流向，`n` 是第二级细节扭曲，`p = q + 2*n + 1` 才是最终被采样的坐标。

这个 shader 的关键教学点是“中间变量也参与美术表达”。颜色混合不只看最终强度 `f`，还看 `dot(n,n)`、`o.y`、`abs(n.x)+abs(n.y)`。也就是说，domain warp 的方向、强度和局部折皱都被拿来做分区调色，所以画面会出现类似矿物、颜料和水流沉积的层次，而不是普通 fbm 的均匀脏噪声。

它还用两次邻近采样手工估计 2D 高度场法线：`func(q+ex)-f` 和 `func(q+ey)-f` 构成坡度，再用一盏斜向光做浅浮雕。这个技巧很适合教学，因为它说明“纯 2D 程序纹理也可以通过标量场导数获得表面感”，不需要真实几何或 normal map 文件。

迁移时应把它归纳成一个三段模板：先决定基础噪声和 octave 旋转矩阵，再决定 warp 链路的频率和幅度，最后把中间 warp 向量暴露给调色/法线。它适合做大理石、云纹、腐蚀图、能量纹、魔法液体、UI 背景和材质 mask；如果想做真实流体，则需要额外的速度场、压力解算或反馈状态，不能只靠这类静态函数。

### 质量审计记录

这篇应归到“domain warp fBM 基础 / 程序材质纹理 / 2D 标量场法线”。本地样张是浅绿、灰白、褐色的流纹/大理石式图案，所有流动感来自函数坐标扭曲，不是反馈流体。

源码核心是 `func(q, out o, out n)`：`fbm4_2(q)` 先生成低频二维 offset `o`，`fbm6_2(4.0*o)` 再生成二级位移 `n`，最后在 `p = q + 2.0*n + 1.0` 上重新采样 `fbm4()` 得到强度 `f`。颜色不只使用 `f`，还使用 `dot(n,n)`、`o.y`、`abs(n.x)+abs(n.y)`；邻近采样 `func(q+ex)`/`func(q+ey)` 估计 2D 高度场法线并做浅浮雕光照。

教学上它是 warp 系列的基础范式，适合放在 Warping 2、Base warp fBM、电噪声和云纹之前。授权同样严格：IQ 头部声明禁止托管、展示、分发、商用/非商用项目、NFT 和 AI 训练，只允许教育材料中链接 URL、署名和未修改截图。
