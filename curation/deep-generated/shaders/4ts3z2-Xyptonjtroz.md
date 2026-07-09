# Xyptonjtroz

```yaml
id: 4ts3z2
name: Xyptonjtroz
author: nimitz
source_url: https://www.shadertoy.com/view/4ts3z2
local_folder: assets/love-top-1000/000453-4ts3z2-Xyptonjtroz
render_sample: artifacts/render-samples/4ts3z2-Xyptonjtroz.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_low_sample_dust_fog_alien_landscape_quality
```

## 视觉判断

截图是一片青绿色外星荒原：低矮地面带有密集 bump 纹理，远处有球状、柱状和藤蔓状结构，空气里充满厚重尘雾。画面像“早晨在外星地表散步”，主体并不锐利，雾和体积尘是主要表现。

## 代码理解

Image pass 是 raymarch 几何 + 7 层体积雾。`map` 把基础地面高度、随机球体和两组 `vine` 管状结构用 smooth min 组合起来。`march` 做普通距离场推进。

更有特色的是 `fog`：它只采样 7 次 `fogmap`，使用 triangle noise 生成贴地尘雾，并根据当前射线距离和几何命中距离 `mt` 平滑混合，避免雾层穿过实体时出现硬接缝。表面还用 `bnoise` 做程序 bump，用 `curv * fresnel` 生成边缘 glow。Sound pass 由 Dave Hoskins 的噪声合成音组成。

## 重写简介

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

## 可复用技巧

- 体积尘不必高采样，按几何命中距离渐入可减少穿帮。
- triangle noise 适合做快速烟尘/雾层。
- 曲率和菲涅尔可以给 SDF 表面补发光边缘。

## 局限

- 颜色和构图很依赖固定相机路径。
- 物体语义抽象，不适合当“明确生物/植物”样本。
- 源码为 CC BY-NC-SA，本地分析可以，后续公开复用要过滤。

## 二次复查记录

这篇是低成本体积尘雾的好样本。几何本身相对克制：`map` 先用正弦高度形成地面，再在 4 单位网格里用 hash 放随机球体，最后把两组周期性 `vine` 管状结构 smooth min 进距离场。它没有堆大量对象，而是让外星地表保持可 march、可读、可被雾遮住。

真正的技术亮点在 `fog`。作者只采样 7 层，但每层的 `fogmap` 用 triangle noise 动画，并且按高度衰减形成贴地尘；采样距离按 1.8 倍递增，让近处密、远处疏。最关键的是混合权重使用 `smoothstep(d-0.4, d+2.+d*.75, mt)`，其中 `mt` 是几何命中距离，所以雾层会在靠近实体命中点时平滑收住，低采样体积不容易穿帮。

表面细节则靠便宜的二次处理补足：`bnoise` 做程序 bump，`shadow` 用 10 步软阴影，`curv` 近似曲率，再乘 fresnel 得到边缘青绿色 glow。教学中可以把它总结为“少几何、多空气”：主体只提供遮挡和轮廓，体积尘雾负责空间层次，曲率辉光负责异星质感。它适合和高采样云体积案例对照，说明风格正确时 7 次采样也能成立。

## 质量审计记录

这篇应归到“低采样体积尘雾 / 外星地表 SDF 场景”。它的主体不是清晰生物或植物，而是一组地面、球状突起和弯曲管状结构被贴地雾遮住后的异星环境。学习重点是空气透视和尘雾融合，而不是复杂几何建模。

源码明确把亮点写在注释里：7 sample volumetric dust storm。`map()` 负责地面高度、随机球和两组 `vine()` 管状结构；`march()` 是普通 SDF 推进；`fogmap()` 用 triangle noise 生成贴地尘雾；`fog()` 只采 7 层，并用 `smoothstep(d-0.4, d+2.+d*.75, mt)` 根据几何命中距离收住雾层，避免低采样雾穿过实体。命中表面后，`bnoise()` 做 bump，`curv()` 近似曲率，fresnel 和曲率叠加出青绿色边缘 glow。

Sound pass 独立存在，由 Dave Hoskins 的噪声音频逻辑生成，不参与图像通道。源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，教学和本地分析没问题，复用时要保留非商用和相同方式共享限制。
