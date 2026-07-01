# Campfire at night

```yaml
id: Wtc3W2
name: Campfire at night
author: Maurogik
source_url: https://www.shadertoy.com/view/Wtc3W2
local_folder: assets/love-top-1000/000280-Wtc3W2-Campfire_at_night
render_sample: artifacts/render-samples/Wtc3W2-Campfire_at_night.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一处夜间篝火：画面中央是堆叠的木柴、煤炭和火舌，周围有石块围成的火坑。火焰不是单纯的贴图，而是带有体积感的橙黄色发光介质，近处木柴被暖光照亮，远处地面逐渐沉入黑暗。

## 代码理解

这个 shader 的主体在 Buffer A，Image pass 主要做最后的显示和积累。场景几何由多个 SDF 组合：`fCampfireLogs` 负责木柴，`fCampfireRocks` 负责火坑石块，`fCoals` 做煤炭和火源，`fSDF` 汇总整个距离场。木柴不是一个个手建模型，而是用一组局部变换和圆柱/扰动 SDF 生成。

火焰的关键不是透明贴图，而是 `displacementFire` 和体积积分。代码在重复空间里用椭球洞、噪声位移和 smooth boolean 修改火焰形状，再通过 `computeVolumetricTransmittance` 与 `computeVolumetricLighting` 在 raymarch 过程中累积吸收、发光和阴影。`march` 同时处理实体 SDF 与体积介质，因此火焰可以照亮木柴、被石块遮挡，也能形成柔和的厚度。

## 重写简介

一个高完成度的夜间篝火 shader。它用 SDF 生成木柴、火坑石块和煤炭，用重复空间与噪声扰动塑造火焰体积，再在 raymarch 中同时积分实体表面和发光介质，配合 TAA、bloom 和区域光形成真实的夜间火光。

## 可复用技巧

- 火焰可以看成有密度的发光体积，而不是屏幕空间粒子。
- 木柴、石块这类自然物体适合用少量 SDF primitive 加随机局部变换生成。
- 体积光照和实体 SDF 共用 march 流程，可以让火焰自然投光和被遮挡。
- 对长时间动画可以在材质或火焰强度中加入生命期参数，例如这个作品里的火会随时间燃尽。

## 局限

- 体积积分和多次 SDF 查询成本较高，适合作为离线/展示型 shader。
- 场景围绕固定火坑构图，不是通用火焰模拟器。
- 真实感主要来自手调的 SDF、噪声和光照参数，迁移到其他尺度需要重新调参。

