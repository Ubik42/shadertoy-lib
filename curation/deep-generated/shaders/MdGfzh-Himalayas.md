# Himalayas

```yaml
id: MdGfzh
name: Himalayas
author: reinder
source_url: https://www.shadertoy.com/view/MdGfzh
local_folder: assets/love-top-1000/000433-MdGfzh-Himalayas
render_sample: artifacts/render-samples/MdGfzh-Himalayas.png
deep_status: reviewed_visual_and_code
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

