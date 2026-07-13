# Alien cocoons

```yaml
id: MsdGz2
name: Alien cocoons
author: XT95
source_url: https://www.shadertoy.com/view/MsdGz2
local_folder: assets/love-top-1000/000149-MsdGz2-Alien_cocoons
thumbnail: assets/love-top-1000/000149-MsdGz2-Alien_cocoons/thumbnail.jpg
render_sample: artifacts/render-samples/MsdGz2-Alien_cocoons.png
deep_status: reviewed_visual_and_code_audio_input_cc_by_nc_sa_3
```

## 简介

Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。

## 视觉理解

本地截图显示一个暗色外星地表，前景有巨大的橙褐色半透明 cocoon 结构，远处还有类似生物茧或枝状触手的形体。画面整体低照度，部分物体内部呈现暖色透光。它不是水体效果，而是 SDF 生物结构和近似次表面散射案例。

该 shader 带 texture 和 musicstream 输入。当前本地预览可以显示画面，但 musicstream 仍是合成频谱 fallback，不等价于原 SoundCloud 音乐驱动结果。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`map` 是核心 SDF：先用纹理噪声形成地表起伏，再加入几个球形/茧状局部光源或实体；随后对 `p.xz` 做 60 单位重复，生成周期分布的 cocoon 主体和 branch 结构。主体用两个球形 SDF 通过 `smin` 融合，并叠加 texture noise 形成粗糙表面。

`raymarche` 是经典 distance field raymarch，最多 128 步；`normal` 用差分估算法线；`shade` 负责次表面/半透明近似。它定义三个动态光源位置，距离衰减受 `iChannel1` musicstream 频谱采样影响。`thickness` 沿反法线方向多次探测内部距离，近似物体厚度；`ambientOcclusion` 在法线半球随机采样，估计遮蔽。

着色时，表面 diffuse 来自多个彩色光源，透光项 `trans1/2/3` 用视线、光线和法线方向构造，再乘以 `thickness` 形成从内部透出的橙色 SSS 效果。最后混入天空雾和 vignette。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。

学习要点：
- thickness 可以通过沿反法线方向探测距离场近似，不必真实体积积分。
- smooth min 很适合把多个球体/枝条融合成有机形体。
- 纹理噪声叠加到 SDF 距离上，可快速得到皱褶和外星表面质感。
- musicstream 可驱动光源衰减或颜色，但本地 fallback 只能保留“有频谱输入”的结构。

练习方向：
- 第一阶段先做干净有机 SDF。用重复空间、球形 cocoon、枝状结构和 smooth min 搭出茧体与连接结构，输出对象 id、距离、法线和步数。不要先加暗光和透光，先确认形体成立。
- 第二阶段加入表面皱褶。把纹理噪声或程序噪声加到 SDF 距离上，比较无扰动、低频皱褶、高频粗糙、过强噪声破坏轮廓四种状态。记录噪声如何影响命中稳定和外星表面质感。
- 第三阶段实现 `thickness()`。沿反法线方向做少量 `map` 查询，近似内部厚度，并输出厚度热力图、薄边 mask 和厚处 mask。先单独验证厚度启发式，再参与 shading。
- 第四阶段拆 cheap SSS。将 AO、thickness、`trans1/trans2/trans3`、法线与光线关系逐项开关，观察橙色内部发光到底来自哪几项。强调它是低成本厚度透光，不是物理体积积分或 BSSRDF。
- 第五阶段接 musicstream/频谱驱动。用固定频谱、合成频谱、关闭 musicstream 和本地 fallback 四组输入驱动三个动态光源，记录音频缺失时哪些视觉结构仍然成立，哪些节奏会被改变。
- 第六阶段做暗画面审阅。导出多个时间点和不同曝光，避免单帧低照度低估透光效果。文档中保留 CC BY-NC-SA 授权、原 musicstream 缺口和“视觉主体可分析但节奏不可完全复现”的边界。
- 增加 SDF 形体分解。分别显示地形高度、重复 cocoon 主体、branch 结构、smooth min 融合区域和纹理噪声扰动，确认外星茧体不是单个球形物体。
- 做 thickness 采样剖面。沿反法线方向显示每次 `map` 查询位置、距离值、累计厚度和最终透光权重，帮助学习者理解 cheap SSS 的启发式。
- 做频谱驱动光源面板。显示三个动态光源的位置、颜色、频谱采样值、衰减和对当前像素 diffuse/SSS 的贡献，区分音频节奏和静态材质。
- 做曝光与暗部审阅表。对同一帧输出原曝光、提升曝光、只看 SSS、只看 diffuse、只看 AO 五版，避免低照度场景被误判为细节不足。
- 前端学习页建议提供 “geometry id / noise wrinkle / thickness heatmap / audio lights / final dark scene” 五层视图，并明确 fallback 频谱与原曲不同。

### 学习拆解与前端展示补充

- 这篇应作为 cheap SSS + musicstream 光源案例。前端要明确原曲频谱缺失时本地 fallback 只能复核结构，不能复现节奏。
- 几何层要拆：地形高度、重复 cocoon 主体、branch 结构、smooth min 融合区、纹理噪声皱褶和对象 id。
- 厚度层要可视化：反法线采样位置、每步 `map` 距离、累计 thickness、薄边 mask、厚处 mask 和透光权重。
- 音频光源面板要显示：三个动态光源位置、颜色、频谱采样值、衰减、diffuse/SSS 贡献和 fallback/synthetic/静态输入对照。
- 前端展示建议：做成“Alien Cocoons cheap SSS 页”，包含 geometry id、noise wrinkle、thickness heatmap、audio lights、曝光审阅表和 CC BY-NC-SA 3.0/musicstream 缺口提示。

## 其他信息

### 可复用技巧

- `thickness` 可以通过沿反法线方向探测距离场近似，不必真实体积积分。
- smooth min 很适合把多个球体/枝条融合成有机形体。
- 纹理噪声叠加到 SDF 距离上，可快速得到皱褶和外星表面质感。
- musicstream 可驱动光源衰减或颜色，但本地 fallback 只能保留“有频谱输入”的结构。
- AO 和 thickness 都是多次 map 查询，适合在重点材质处使用，不宜全场滥用。

### 局限

- musicstream 不能还原原曲频谱，当前截图只能证明视觉主结构可渲染。
- SSS 是近似透光，不是物理体积散射。
- 画面很暗，换曝光或 gamma 后视觉判断会明显变化。
- 源码声明 CC BY-NC-SA 3.0，复用需要保留 attribution 并遵守非商业/同协议限制。

### 复核证据

- 本地截图：`artifacts/render-samples/MsdGz2-Alien_cocoons.png`
- 本地源码：`assets/love-top-1000/000149-MsdGz2-Alien_cocoons/image.glsl`
- 输入资源：`texture` x1，`musicstream` x1（本地合成频谱 fallback）。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括复杂技术、音乐流资源缺口、预览能力缺口和授权风险复核；需要把音频驱动光源与低成本 SSS 分开归档。
- Pass / 状态结构：单 Image pass，输入一张 texture noise 和 SoundCloud musicstream `https://soundcloud.com/pandadubarchives/2007-2008-panda-dub-02`。没有模型、视频、volume 或反馈 buffer。
- 核心算法：`map()` 用重复空间、smooth min、球形 cocoon 和枝状结构生成外星有机 SDF，并用 texture noise 扰动表面。`shade()` 采样 `iChannel1` 频谱控制三个动态光源衰减，`thickness()` 沿反法线方向探测内部距离近似厚度，`ambientOcclusion()` 提供遮蔽，`trans1/2/3` 结合视线/光线/法线得到橙色近似次表面透光。
- 资源判断：缺口是 musicstream 频谱；当前本地 fallback 只能说明“有音频驱动结构”，不能复现原曲节奏。纹理噪声是视觉辅助，主要形体与 SSS 都在源码中。
- 预览边界：画面低照度且受音乐频谱影响，单张截图容易低估内部透光变化；应按时间点和 fallback/静态频谱分别采样。
- 知识库用途：适合作为“cheap subsurface scattering”“SDF organic cocoons”“musicstream 驱动光源”“missing audio 但视觉主体可分析”的案例；授权按 CC BY-NC-SA 3.0 管理。

### 质量审计记录

审计结论：这是重复 SDF 有机茧、cheap SSS 与 musicstream 驱动光源案例，源码标注 CC BY-NC-SA 3.0。它应放在半透明/次表面散射材质章节，同时标明本地音频为 fallback。

教学拆解应把形体和材质分开：`map` 用重复空间、smooth min、球形 cocoon、枝状结构和纹理噪声生成外星有机体；`shade` 用三个频谱驱动光源、`thickness` 反法线探测、AO 和 `trans1/2/3` 组合橙色透光。这样能看清 SSS 近似不是体积积分，而是厚度启发式。

质量边界：原 musicstream 频谱缺失会改变节奏和光源强度，画面低照度也容易低估透光；SSS 非物理。手册中应同时作为“missing audio 仍可分析视觉主体”的案例记录。
