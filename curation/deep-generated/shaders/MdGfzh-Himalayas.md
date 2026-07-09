# Himalayas

```yaml
id: MdGfzh
name: Himalayas
author: reinder
source_url: https://www.shadertoy.com/view/MdGfzh
local_folder: assets/love-top-1000/000433-MdGfzh-Himalayas
render_sample: artifacts/render-samples/MdGfzh-Himalayas.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4_terrain_cloud_reprojection_pipeline_quality
```

## 视觉判断

截图是雪山高原和巨大云层，画面上下有电影宽银幕黑边。前景雪坡、中景山脉、远处雾化山体和天空体积云衔接自然，右上角强阳光穿过云层。画面里还有一个极小的人形/旗帜作为尺度参照。

## 代码理解

这是大型多 pass 场景。Buffer A/B 预生成云形状 lookup：A 是云基础形状纹理，B 把 32x32x32 Worley noise 打包进 2D buffer 作为云细节。Buffer C 渲染地形，Buffer D 渲染云，Image pass 合成地形、云和人形。

地形 `terrainMap` 基于 value noise 和解析导数，接近 IQ 的 Elevated，高度按 `MOUNTAIN_HEIGHT` 缩放。Buffer C 对地形做时间重投影降噪。云层在 Buffer D：`cloudMapBase` 取基础纹理，`cloudMapDetail` 采样打包的 3D 细节噪声，`renderClouds` 用 Hillaire/Frostbite 风格体积积分和自阴影，最后同样做 temporal reprojection。

## 重写简介

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

## 可复用技巧

- 大型自然场景可以拆成地形 pass、云 pass、合成 pass，并分别重投影降噪。
- 将 3D 噪声打包进 2D buffer 是 Shadertoy 里模拟 volume texture 的常见策略。
- 给大尺度景观加入微小人形能显著增强尺度感。

## 局限

- 渲染依赖多 buffer 稳定积累，截图前需要足够 settle time。
- 云模型参考 HZD/Frostbite 论文，但作者说明最终仍有大量 trial and error。
- 许可证为 CC BY-NC-SA 4.0，后续公开复用要谨慎。

## 二次复查记录

Himalayas 是这批自然场景里最接近“完整生产管线”的样本。Common 先统一了场景尺度、相机、重投影和噪声函数；Buffer A 生成云基础形状 lookup；Buffer B 把 32x32x32 Worley 细节噪声打包进 2D buffer；Buffer C 渲染地形；Buffer D 渲染云；Image 负责合成、人物尺度参照、镜头光晕、调色和黑边。

地形部分来自 Elevated 系高度场思想。`terrainMap` 使用带导数的 value noise 累积山脉高度，`render` 沿高度场 march，命中后用高 octave 法线、低频法线近似阴影、AO 差值、三点 outdoor lighting 和高度雾塑造雪山。Buffer C 会对地形结果做 temporal reprojection：用上一帧相机矩阵把当前命中点投回旧屏幕，再以小比例混合新结果，降低抖动。

云部分是更大的重点。`cloudMapBase` 从 Buffer A 的 RGB 读基础形状、底部/顶部梯度和 coverage，`cloudMapDetail` 从 Buffer B 的打包 3D texture 读取细节并侵蚀云边。`renderClouds` 在地球曲率近似的云壳内积分，只走 12 步，但每步用 Henyey-Greenstein 相函数、环境光、太阳光和 6 步自阴影估算散射；向下看的视线则走单独的低空云层 `renderCloudLayer`。

Image pass 的人物和旗帜非常值得在教学里强调。宏大的山云系统容易失去尺度，作者用一个 2D SDF humanoid 放在固定世界位置，并用 plane intersection 判断是否被地形遮挡。这个小剪影让雪山高度、云层厚度和摄影机距离立刻有了参照，是场景构图层面的关键技术。

迁移时可以把它拆成四个可学习模块：预计算/缓存云形状、地形高度场与雾、体积云积分与自阴影、最终合成和尺度参照。它不适合直接作为轻量 shader 复制，但非常适合当“复杂自然场景如何拆 pass”的课程案例。真正项目化时，还需要把 trial-and-error 的云 coverage 参数、重投影重置条件和分辨率依赖整理成可配置系统。

## 质量审计记录

这篇应归到“大型自然场景管线 / 高度场雪山 / 实时体积云 / temporal reprojection”。它不是单一云 shader，也不是单纯地形 shader，而是完整多 pass 场景组织案例。本地样张中的电影宽银幕、雪山、体积云、雾化远景和小人尺度参照都来自 Image、Buffer C、Buffer D 的协作。

源码的 pass 划分是核心：Buffer A 生成云基础 lookup；Buffer B 把 32x32x32 Worley detail volume 打包进 2D buffer；Buffer C 用 `terrainMap()` 渲染雪山高度场并做 temporal reprojection；Buffer D 用 `cloudMapBase()`、`cloudMapDetail()`、`renderClouds()` 和 `renderCloudLayer()` 进行体积云积分、自阴影和重投影；Image pass 再合成 terrain/cloud、添加 humanoid/flag、lens flare、letterbox 和调色。

教学上应把它拆成“缓存噪声资源、地形高度场、体积云积分、自阴影、重投影降噪、尺度参照、最终合成”七层。源码明确标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International，并引用 HZD、Frostbite、Elevated、Rain Forest 等技术来源；知识库中要强调它是综合管线案例，不适合作为轻量可直接移植 shader。
