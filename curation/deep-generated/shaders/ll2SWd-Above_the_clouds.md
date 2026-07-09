# Above the clouds

```yaml
id: ll2SWd
name: Above the clouds
author: Duke
source_url: https://www.shadertoy.com/view/ll2SWd
local_folder: assets/love-top-1000/000170-ll2SWd-Above_the_clouds
render_sample: artifacts/render-samples/ll2SWd-Above_the_clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高空云海，近处是柔软的浅色体积云，背景天空带一点暖色日光。它不是地形高度场，而是沿视线进入云密度场后的 front-to-back 积分结果。

## 代码理解

单 Image pass，噪声纹理作为 IQ 风格 noise 的查表来源。`Clouds` 把 `p.y+4.5` 作为基础高度，再叠加 `SpiralNoiseC(p.zxy*0.123+100)*3` 和 `SpiralNoise3D(p)` 形成大尺度云体。`map` 对坐标做固定旋转和随时间的水平旋转，然后返回云密度场加高频 `fpn`。

主循环从 `ro=(0,0,-11)` 向前 raymarch 64 步。若 `d<0.4`，用 `ld=0.1-d` 算局部密度；开启 `IQLIGHT` 时会采样 `pos+0.3*sundir` 做简化透光/自阴影。颜色用 IQ 云色混合白/灰，随距离用 `exp(-0.0004*t*t)` 混到背景天色，再按 alpha front-to-back 累积。`DITHERING` 在步长里加入随机扰动，减少 banding 并让云边更毛。

## 重写简介

一个经典体积云海 shader。它用 spiral noise 和纹理噪声构造三维云密度，沿相机射线做短步 raymarch，并用单次太阳方向采样模拟云内透光。

## 可复用技巧

- `d<阈值` 后再积累密度，比全程固定步长积分更便宜。
- 用 `pos+sundir*小距离` 的密度差可以得到低成本云自阴影。
- 步长 dither 能同时降低条带和增加云边颗粒感。
- 云色先按局部密度上色，再按距离混回天空，能保持远处云层空气感。

## 局限

- 体积 lighting 只有一次近邻采样，不是多重散射。
- 若关闭 `IQLIGHT` 性能更好，但云层立体感会下降。
- `map` 的相机/鼠标控制很手调，换构图需要重调旋转和高度范围。

## 二次复查记录

这条应放进“云海 raymarch 与前向 alpha 合成”章节。`Clouds(p)` 使用 `p.y+4.5` 作为基础高度，再叠加 `SpiralNoiseC(p.zxy*0.123+100)*3` 和 `SpiralNoise3D(p)`，把云层做成既有大尺度起伏又有三维扰动的密度场。`map` 还会旋转坐标并加入 `fpn(p*50+iTime*5)` 高频噪声。

raymarch 循环 64 步，但并不是每步都重着色。`d = map(pos)*0.326` 后，只有 `d < 0.4` 时才把 `ld = 0.1-d` 作为局部密度参与累积；`IQLIGHT` 打开时用 `map(pos+0.3*sundir)` 做一次太阳方向近邻采样，让云体有简化自阴影。`DITHERING` 给步长加扰动，减少层状 banding。

合成方式是 front-to-back：每个样本得到云色后先按距离 `1-exp(-0.0004*t*t)` 混向背景天色，再用 alpha 累积到 `sum`，当 `sum.a > 0.99` 时 early out。手册中可把它接在基础云 marcher 后，作为更艺术化的云海实现。

## 后续复查重点

- 标签建议：体积云海、SpiralNoise、front-to-back alpha、IQLIGHT、dithering、云自阴影。
- 手册中应画出 `density threshold -> local lighting -> bg fog -> alpha accumulate`。
- 可与基础 Cloud raymarching 区分：本条更重视画面氛围和噪声造型。

## 质量审计记录

审计结论：这条应归入“体积云海 raymarch 实战”，重点是低步数密度场、近邻光照和前向 alpha 合成。它不是高度场地形，也不是真实多重散射云。

教学拆解建议分三层。第一层是密度：`Clouds` 用 `p.y+4.5` 建基础高度，再叠 `SpiralNoiseC` 和 `SpiralNoise3D`；`map` 旋转坐标并叠 `fpn` 高频噪声。第二层是 marching：64 步内只在 `d<0.4` 时累积 `ld=0.1-d`，并用 dither 修改步长减少 banding。第三层是光照合成：`IQLIGHT` 通过 `map(pos+0.3*sundir)` 做一次太阳方向近邻采样，之后 front-to-back 累积到 `sum`。

手册中要说明它的性能取舍。作者注释也承认 `IQLIGHT` 是否完全正确不确定，关闭会更快但体积感下降；`SpiralNoise` 重复性可接受时比一些 hash noise 更快。它适合作为“实时云海的经验模型”，不是物理云渲染。

复用边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖一张噪声纹理。知识库应保留来源和许可，前端分类中标明它是 Image + texture 的体积云案例。
