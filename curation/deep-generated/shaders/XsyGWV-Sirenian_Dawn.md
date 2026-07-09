# Sirenian Dawn

```yaml
id: XsyGWV
name: Sirenian Dawn
author: nimitz
source_url: https://www.shadertoy.com/view/XsyGWV
local_folder: assets/love-top-1000/000612-XsyGWV-Sirenian_Dawn
render_sample: artifacts/render-samples/XsyGWV-Sirenian_Dawn.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_relaxation_terrain_atmosphere_quality
```

## 视觉判断

本地截图可信。画面像火星/外星荒原的清晨：红褐色地形从低机位铺到弯曲地平线，远处有亮到发白的日出边缘，薄雾贴着谷地，天空上方有星点。它是地形 raymarch 场景，不是贴图照片滤镜。

## 代码理解

Buffer A 是主渲染，Image 只是把 Buffer A 输出到屏幕。`terrain` 用带导数的噪声叠加出高度；`map` 把高度场转成距离；`march` 使用作者注释里的 relaxation marching，在远距离地形上放宽精度、减少步数。命中后用 `normal`、`bump`、`curv` 给岩石添加法线扰动和曲率暗部，再叠加 `scatter` 大气散射、IQ 风格非均匀 `fog` 和 `stars`。

这份代码的特色是把“宏大地形 + 低太阳 + 大气层”压进一个 terrain pass，视觉可信度主要来自雾、散射和远景压缩，而不是复杂模型。

## 重写简介

一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。

## 可复用技巧

- 远距离 terrain 可以放宽 march 精度换取速度。
- 曲率项能快速强化山脊、坑洼和岩石暗部。
- 天空散射和地表雾要一起调，才会形成晨昏的行星尺度感。
- Image pass 只做输出时，Buffer A 可以承担抗锯齿/反馈扩展空间。

## 局限

- 地形是单高度场，没有洞穴、悬崖下穿或独立物体。
- 氛围强依赖固定红色调和低机位。
- 物理大气只是近似散射，不是真实行星模拟。

## 二次复查记录

Sirenian Dawn 是“远距离高度场地形 + 大气构图”的好样本。`terrain` 用带导数的噪声叠加高度，并把导数累积进 `d`，再用 `dot(d,d)` 抑制过陡的局部变化；这让地形既有岩石起伏，又不会变成无法行进的随机尖刺。`map(p)` 只是 `p.y - terrain(p.zx)*2.7 - 1`，说明它的几何本质仍是高度场。

`march` 里所谓 relaxation marching 很值得单独讲：距离越远，`precis = t*0.0001` 越宽，步长也用 `max(t*0.02,1.)` 放大。这样近处保留细节，远处用更粗的采样快速穿过地形。对大尺度地景来说，远处山体本来就会被雾和透视压缩，过度精确反而浪费。

视觉可信度主要来自命中后的多层氛围，而不是复杂模型。`normal` 给高度场法线，`bump` 在表面再叠一层细噪声，`curv` 用多点采样估计曲率并强化山脊/坑洼。天空部分用 `scatter` 做低太阳地平线辉光，用 `fog` 做 IQ 风格高度雾，再用 `stars` 在亮雾之外补星点，形成“清晨但仍在外星夜空边缘”的感觉。

迁移时可以把它当成外星荒原、火星地表、远景沙漠、低机位行星日出的模板。核心顺序是：高度场先稳定可 march，再用曲率和 bump 塑岩石，最后用雾/散射决定尺度。如果只复制地形而不复制低太阳和雾，画面会立刻变普通；如果只复制调色而没有远距离 march 策略，性能和边缘稳定性会出问题。

## 质量审计记录

这篇主分类应是“自然地形/远景行星地表”，并在副属性里标注大气散射、雾和反馈抗锯齿。它不是照片滤镜，几何核心是高度场 terrain marching，画面尺度主要靠低太阳、地平线雾和红褐色地表建立。

源码的独特学习点是 relaxation marching：`march` 随距离增加目标精度和步长，远处地形用更粗采样快速通过；命中后 `bump` 给细节法线，`curv` 给山脊/坑洼暗部，`fog` 和 `scatter` 控制晨昏氛围，`stars` 补夜空残留。Buffer A 还按迭代计数/距离比与上一帧混合，缓解地形边缘 aliasing。

授权是 CC BY-NC-SA。手册中可把它和 `Elevated` 对照：`Elevated` 讲高速飞行与 motion blur，`Sirenian Dawn` 讲低机位行星地表、放宽 marching 和地平线氛围。
