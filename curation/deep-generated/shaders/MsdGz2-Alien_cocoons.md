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
draft_source: curation/generated/shaders/MsdGz2-Alien_cocoons.md
```

## 视觉判断

本地截图显示一个暗色外星地表，前景有巨大的橙褐色半透明 cocoon 结构，远处还有类似生物茧或枝状触手的形体。画面整体低照度，部分物体内部呈现暖色透光。它不是水体效果，而是 SDF 生物结构和近似次表面散射案例。

该 shader 带 texture 和 musicstream 输入。当前本地预览可以显示画面，但 musicstream 仍是合成频谱 fallback，不等价于原 SoundCloud 音乐驱动结果。

## 代码理解

单 Image pass。`map` 是核心 SDF：先用纹理噪声形成地表起伏，再加入几个球形/茧状局部光源或实体；随后对 `p.xz` 做 60 单位重复，生成周期分布的 cocoon 主体和 branch 结构。主体用两个球形 SDF 通过 `smin` 融合，并叠加 texture noise 形成粗糙表面。

`raymarche` 是经典 distance field raymarch，最多 128 步；`normal` 用差分估算法线；`shade` 负责次表面/半透明近似。它定义三个动态光源位置，距离衰减受 `iChannel1` musicstream 频谱采样影响。`thickness` 沿反法线方向多次探测内部距离，近似物体厚度；`ambientOcclusion` 在法线半球随机采样，估计遮蔽。

着色时，表面 diffuse 来自多个彩色光源，透光项 `trans1/2/3` 用视线、光线和法线方向构造，再乘以 `thickness` 形成从内部透出的橙色 SSS 效果。最后混入天空雾和 vignette。

## 重写简介

Alien cocoons 是一个外星生物茧 raymarch shader。它用重复 SDF、smooth min、纹理噪声和动态光源生成有机茧体与枝状结构，并用厚度估计近似 subsurface scattering，让物体边缘和薄处产生暖色透光。适合学习低成本 SSS、SDF 有机体和音频驱动光照。

## 可复用技巧

- `thickness` 可以通过沿反法线方向探测距离场近似，不必真实体积积分。
- smooth min 很适合把多个球体/枝条融合成有机形体。
- 纹理噪声叠加到 SDF 距离上，可快速得到皱褶和外星表面质感。
- musicstream 可驱动光源衰减或颜色，但本地 fallback 只能保留“有频谱输入”的结构。
- AO 和 thickness 都是多次 map 查询，适合在重点材质处使用，不宜全场滥用。

## 局限

- musicstream 不能还原原曲频谱，当前截图只能证明视觉主结构可渲染。
- SSS 是近似透光，不是物理体积散射。
- 画面很暗，换曝光或 gamma 后视觉判断会明显变化。
- 源码声明 CC BY-NC-SA 3.0，复用需要保留 attribution 并遵守非商业/同协议限制。

## 复核证据

- 本地截图：`artifacts/render-samples/MsdGz2-Alien_cocoons.png`
- 本地源码：`assets/love-top-1000/000149-MsdGz2-Alien_cocoons/image.glsl`
- 输入资源：`texture` x1，`musicstream` x1（本地合成频谱 fallback）。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 complex-technique、musicstream missing-media、preview-capability-gap 和 rights-risk-review；需要把音频驱动光源与低成本 SSS 分开归档。
- Pass / 状态结构：单 Image pass，输入一张 texture noise 和 SoundCloud musicstream `https://soundcloud.com/pandadubarchives/2007-2008-panda-dub-02`。没有模型、视频、volume 或反馈 buffer。
- 核心算法：`map()` 用重复空间、smooth min、球形 cocoon 和枝状结构生成外星有机 SDF，并用 texture noise 扰动表面。`shade()` 采样 `iChannel1` 频谱控制三个动态光源衰减，`thickness()` 沿反法线方向探测内部距离近似厚度，`ambientOcclusion()` 提供遮蔽，`trans1/2/3` 结合视线/光线/法线得到橙色近似次表面透光。
- 资源判断：缺口是 musicstream 频谱；当前本地 fallback 只能说明“有音频驱动结构”，不能复现原曲节奏。纹理噪声是视觉辅助，主要形体与 SSS 都在源码中。
- 当前预览问题：画面低照度且受音乐频谱影响，单张截图容易低估内部透光变化；应按时间点和 fallback/静态频谱分别采样。
- 知识库用途：适合作为“cheap subsurface scattering”“SDF organic cocoons”“musicstream 驱动光源”“missing audio 但视觉主体可分析”的案例；授权按 CC BY-NC-SA 3.0 管理。

## 质量审计记录

审计结论：这是重复 SDF 有机茧、cheap SSS 与 musicstream 驱动光源案例，源码标注 CC BY-NC-SA 3.0。它应放在半透明/次表面散射材质章节，同时标明本地音频为 fallback。

教学拆解应把形体和材质分开：`map` 用重复空间、smooth min、球形 cocoon、枝状结构和纹理噪声生成外星有机体；`shade` 用三个频谱驱动光源、`thickness` 反法线探测、AO 和 `trans1/2/3` 组合橙色透光。这样能看清 SSS 近似不是体积积分，而是厚度启发式。

质量边界：原 musicstream 频谱缺失会改变节奏和光源强度，画面低照度也容易低估透光；SSS 非物理。手册中应同时作为“missing audio 仍可分析视觉主体”的案例记录。
