# Sphere FBM Terrain

```yaml
id: 3dGSWR
name: Sphere FBM Terrain
author: iq
source_url: https://www.shadertoy.com/view/3dGSWR
local_folder: assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain
thumbnail: assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
draft_source: curation/generated/shaders/3dGSWR-Sphere_FBM_Terrain.md
```

## 视觉判断

Sphere FBM Terrain 是一个写实山地/湖泊/天空场景：镜头在低矮岩脊和远处山谷之间移动，画面重点是凹凸密集、阴影很深的岩石地貌，而不是传统 heightmap 地形。

原始标签包括：3d, terrain, sphere, spherenoise。

原始描述线索：Creating a terrain using only sphere SDFs doesn't suffer from marching artifacts. Article about this technique: [url]https://iquilezles.org/articles/fbmsdf/fbmsdf.htm[/url]. Video render: [url]https://www.youtube.com/watch?v=mCdlfdpN-AM[/url]

这篇适合作为“用真实体积 SDF 组织地形细节”的学习样本：它把一组随机半径球体距离场做成 fBm，而不是把高度噪声贴到平面上。缩略图里的岩石质感主要来自这种 sphere SDF fBm、软阴影、AO、雾和贴图过滤的组合。

## 代码理解

代码结构为 Buffer A 渲染/积累 + Image 调色后处理，复杂度为 high。Buffer A 是核心渲染 pass，Image 只做读取、调色、暗角和轻微 dithering。

主要技术归类为：restricted educational reference、sphere SDF terrain、volumetric SDF fBm、raymarching、ray differentials filtering、temporal reprojection、terrain/lake material split、soft shadow/AO、fog、texture-assisted material detail。

- GLSL 行数：614
- GLSL 字节数：17665
- 主要函数名：`calcDpDxy`, `calcNormal`, `calcOcclusion`, `calcSoftShadow`, `calcSoftShadow2`, `fbm`, `fog`, `mainImage`, `map`, `raycast`, `refVector`, `sceneSetup`, `sdBase`, `sdFbm`, `setCamera`, `smax`, `smin`, `sph`, `sphIntersect`

- bufferReads: 1
- textureSamples: 10
- loops: 6
- noiseMentions: 7
- raymarchMentions: 1
- sdfMentions: 8
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>2:texture /media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `sph` 在网格顶点生成随机半径球体距离，`sdBase` 取 8 个角点球体的最小距离，得到单 octave 的球体距离场。
- `sdFbm` 用旋转缩放矩阵反复采样 `sdBase`，通过 `smin`/`smax` 合并不同尺度的球体距离，形成可凹陷、可遮挡的三维体积地形。
- `map` 先给一个大球面基底，再叠加 `sdFbm`；湖泊通过 `p.y - gLakeHei` 和半径限制插入到同一距离场中，并用 material id 区分地形/水面。
- `raycast` 最多 512 步沿距离场推进，并用上界平面裁剪可见空间；命中后 `calcNormal`、`calcOcclusion`、`calcSoftShadow`/`calcSoftShadow2` 给出法线、AO、天空遮蔽和反射阴影。
- `USE_RAYDIFFS` 分支计算相邻 ray differential，再把 `textureGrad` 用在地表/水面纹理采样上，降低远处岩石和湖面纹理闪烁。
- `USE_REPROJECTION` 把上一帧相机矩阵写在 buffer 顶部像素，并按世界命中点回投上一帧颜色，用 `mix(ocol, col, 0.25)` 做时间稳定。
- `sceneSetup` 每 75 秒切换多段镜头、湖面高度和太阳方向；`Image` pass 只做曝光式调色、暗角和廉价 dithering。

## 重写简介

Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画面的工程做法。

## 可复用技巧

- 用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。
- 把湖面当作同一 `map` 的另一个距离对象，并通过命中 id 切换材质，能避免另写一套求交。
- 对 raymarched 命中点使用 ray differentials，再用 `textureGrad` 采样地表纹理，是减少远景闪烁的高价值技巧。
- temporal reprojection 不一定要完整 motion vector；把上一帧相机矩阵存进 buffer 顶部像素，也能做低成本颜色积累。
- 先由核心 SDF 产出形体，再用少量纹理做材质细节，是“程序几何 + 素材纹理”的实用组合。

## 局限

- 源码头部明确声明禁止托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制学习、链接和截图级引用。
- 512 步 raymarch + 阴影/AO + reprojection 对性能要求高，不适合作为实时网页默认效果直接复刻。
- 相机、光照和湖面高度由 `sceneSetup` 写死，适合电影镜头，不是可交互地形编辑器。
- 地表材质仍依赖外部纹理输入；没有纹理时地形几何仍成立，但岩石/水面细节会明显减弱。
- thumbnail: assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain/thumbnail.jpg

## 二次复查记录

Sphere FBM Terrain 是“真实 SDF 体积地形”章节的核心样本，应和普通 heightmap terrain 明确区分。heightmap 地形只能表达每个 xz 一个高度；这里的 `sdFbm` 是三维距离场，能表达凹陷、悬垂、遮挡和更像岩石团块的地貌。它的学习价值在于展示 IQ 的 fbmSDF 思路如何落到完整镜头里。

`sph` 在网格角点生成随机半径球，`sdBase` 取当前 cell 八个角点球距离的最小值，得到一层由随机球体拼出的距离场。`sdFbm` 再通过旋转缩放矩阵重复采样多 octave，用 `smax` 把新细节限制在已有地形附近，用 `smin` 合并到当前距离。这个过程不像噪声高度叠加，而是在三维空间不断加入小球形凹凸，因此 raymarch 得到的是体积岩面。

工程上它也很值得教。`raycast` 最多 512 步，并根据距离精度 `precis * t` 判断命中；湖泊被插入同一个 `map`，用 material id 区分地面和水面。命中后 `calcDpDxy` 把相邻屏幕射线转成命中点导数，再把 `textureGrad` 用到岩石/水面纹理，避免远处纹理闪烁。`USE_REPROJECTION` 则把上一帧相机矩阵写入 buffer 顶部像素，再把当前世界点投回上一帧做颜色混合。

教学手册应把它拆成四层：球体 SDF fBm 生成形体；raymarch/soft shadow/AO 得到空间遮挡；ray differentials 和纹理提供材质细节；reprojection 稳定电影镜头。由于许可限制，适合做机制讲解和结构图，不适合生成可复制源码模板。

## 后续复查重点

- 检索系统应把它标成 restricted，只允许总结技术机制和保留原始链接。
- 适合和普通 height-field terrain、Seascape、Elevated 等条目对照，整理“heightmap vs true SDF terrain”的差异。
- 如果做本地教学图，应单独截图 `sdBase -> sdFbm -> map -> raycast -> reprojection` 的链路。
- 教学书中可把 `Terrian` 作为 height-field 对照，把本条作为 SDF terrain 对照。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dGSWR-Sphere_FBM_Terrain.md`
- Local folder: `assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain`
- Thumbnail: `assets/love-top-1000/000144-3dGSWR-Sphere_FBM_Terrain/thumbnail.jpg`

## 质量审计记录

审计结论：这是受限源码的真实体积 SDF 地形案例，只能保留机制分析和原始链接。它应作为 “heightmap terrain vs true SDF terrain” 的核心对照样本。

教学拆解应分四层：`sph/sdBase` 在网格角点生成随机半径球体距离，`sdFbm` 多 octave 旋转缩放并用 smooth min/max 组合成立体岩面；`map/raycast` 将球面基底、SDF fBm 和湖面并入同一距离场；`calcNormal/AO/softShadow` 建立遮挡；`calcDpDxy + textureGrad` 做 ray differentials 纹理过滤，`USE_REPROJECTION` 用上一帧相机矩阵回投稳定画面。

质量边界：源码明确禁止托管、分发、改作、产品使用和 AI 训练；512 步 raymarch 和阴影/AO 成本高。手册中应只总结球体 SDF fBm、ray differential filtering 和 reprojection 三个机制。
