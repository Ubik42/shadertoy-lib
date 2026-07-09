# La calanque

```yaml
id: Mst3Wr
name: La calanque
author: XT95
source_url: https://www.shadertoy.com/view/Mst3Wr
local_folder: assets/love-top-1000/000148-Mst3Wr-La_calanque
thumbnail: assets/love-top-1000/000148-Mst3Wr-La_calanque/thumbnail.jpg
render_sample: artifacts/render-samples/Mst3Wr-La_calanque.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_seascape
draft_source: curation/generated/shaders/Mst3Wr-La_calanque.md
```

## 视觉判断

本地截图是地中海海湾/峡湾场景：两侧是灰褐色陡峭岩壁，中间是一条浅蓝绿色水道，远处日光贴近地平线，前景有浅沙滩和透明水面。水面反射很淡，主要靠颜色、雾和折射/反射混合表达浅海；岩壁表面来自程序噪声位移，轮廓粗糙但没有外部模型。

原始描述提到 Les calanques，视觉目标就是马赛附近石灰岩海湾的浅水和岩壁。

## 代码理解

这是 buffer + image 两 pass。Buffer A 负责真正的场景 raymarching 和水面反射，Image pass 只做色散式镜头偏移、暗角和淡入。

关键路径：

- `rock(p)` 用两个大圆柱/半空间组合出峡湾两侧岩壁，再叠加 `noise(p*.04)` 和 `displacement(p*.25)` 做岩石粗糙度。
- `ground(p)` 做随 `z` 变化的沙地平面，`map()` 取岩壁和地面的最小距离。
- `raymarch()` 最多 128 步寻找陆地/岩石命中点，`normal()` 通过三轴差分估法线。
- `shade()` 根据 `rock(p.xyz) < p.y` 区分岩石和沙子，叠加 AO、方向光、天光、间接光、浅水蓝色和远雾。
- `seaHit()` 用水平平面求水面交点；水面法线不是完整波浪几何，而是用噪声扰动 `vec3(0,1,0)`。
- 如果水面在陆地命中前出现，代码用 `reflect(rd,n)` 再跑 `raymarchSmall()`，然后用 Fresnel 和水深把陆地色、天空色、水面反射混合。
- `skyColor()` 用指数高度项、太阳项和 `displacement()` 云影做天空背景。
- Image pass 对 Buffer A 做红/蓝通道不同方向偏移，形成轻微 chromatic aberration，再乘暗角和 `min(iTime*.25,1.)` 淡入。

这个样本适合学习“低成本海湾场景”的结构：地形 SDF 只保留大形，水体用平面求交 + 法线扰动 + 反射二次 marching，而不是完整流体模拟。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

峡湾浅海 raymarch shader。Buffer A 用程序噪声岩壁 SDF、沙地平面、水平水面求交、扰动法线反射和浅水雾色构成海湾场景，Image pass 再加入色差、暗角和淡入，形成地中海 calanque 风格的海岸画面。

## 可复用技巧

- 海面不一定要建复杂波浪几何；先用平面求交，再用噪声扰动法线做反射，能快速得到浅水观感。
- 峡湾/峡谷大形可以由少量圆柱/平面距离场搭出，再用 fBM 位移只负责表面粗糙度。
- 陆地和水面分两次求交，水面命中后再沿反射方向做短 raymarch，可以用较低成本得到岸壁反射。
- 镜头色差和暗角放在独立 Image pass，能让主渲染 buffer 保持清晰，也便于开关后处理。

## 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 水面是平面反射近似，没有真实折射、浪峰遮挡、焦散或泡沫。
- 岩壁靠程序噪声塑形，近看会暴露重复/缺乏地质分层的问题。
- 当前截图只验证默认自动相机，没有抽检不同时间点的入射角和云影变化。

## 后续复查重点

- 将它和 `Seascape`、`Malmousque`、`Cross-Galactic Ocean` 做“海面复杂度阶梯”对比。
- 抽出平面水体反射最小模板，作为快速场景水面的入门参考。
- 检查 Image pass 色差是否应该在 viewer 中提供开关，便于观察原始 buffer。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Mst3Wr-La_calanque.md`
- Local folder: `assets/love-top-1000/000148-Mst3Wr-La_calanque`
- Thumbnail: `assets/love-top-1000/000148-Mst3Wr-La_calanque/thumbnail.jpg`

## 二次复查记录

这篇适合放在“低成本自然场景水体”的入门到中级位置：它不是 `Seascape` 那种用多层波形定义整片海面的 shader，也不是物理水体模拟，而是用一个非常清楚的工程分解做出海湾观感。陆地部分只负责大形，水体部分只负责平面命中、法线扰动和反射合成，最后用天空、雾、浅水颜色把几何近似遮住。

源码里 `rock(p)` 用两个大圆柱/半空间塑造峡湾岩壁，`ground(p)` 用随 z 变化的平面塑造沙地，`map()` 只是二者取 `min`。岩石真实感不是来自复杂建模，而是 `noise(p*.04)` 与 `displacement(p*.25)` 把大形打毛；`shade()` 再用较粗法线 `normal(p,5.)` 区分岩石坡面、沙地、AO、方向光和天光。这个结构很适合教学：先让学习者看到“可读的大形 SDF”，再解释噪声只是在表面增加地质质感。

水面是这篇的独特亮点。`seaHit()` 只求水平平面交点；当水面比陆地命中更近时，代码用噪声扰动 `vec3(0,1,0)` 得到水面法线，再沿 `reflect(rd,n)` 做一次较短的 `raymarchSmall()` 去找岸壁反射。最终混合权重由 `fre = 1 - dot(rd,n)` 和 `depth = map(pWater)` 共同控制，所以低角度时反射更明显，浅水区又能把沙地/水色混出来。它说明“水面可信”不一定先从大规模波浪开始，很多场景可以从一个平面反射器加局部法线扰动起步。

Image pass 的红蓝通道偏移、暗角和淡入也值得保留在教学里：它把主渲染和镜头味道拆开，使 Buffer A 仍然能作为干净的场景结果观察。学习路径上，这篇应排在基础 SDF 地形之后、复杂海洋之前，用来说明“海岸场景 = 大形地貌 + 平面水体 + 二次反射 + 大气遮罩”的最小可用组合。

## 质量审计记录

审计结论：这是低成本海湾/浅水场景案例，源码标注 CC BY-NC-SA 3.0。它应放在水体学习阶梯中，位于基础地形之后、`Seascape` 和 `Malmousque` 之前，强调平面水体与二次反射的工程组合。

教学拆解应按 Buffer A 数据流讲：`rock/ground/map` 先生成峡湾岩壁和沙地大形，`raymarch` 得到陆地命中，`seaHit` 再用水平水面求交判断水面是否更近；若先遇水面，则扰动法线、沿反射方向短 march 岸壁，再由 Fresnel、水深、浅水蓝色、天空和雾混合。Image pass 只负责色差、暗角和淡入。

质量边界：水面是平面近似，无真实折射、焦散、泡沫或浪峰遮挡；岩壁靠噪声打毛，近景地质层理有限。手册中应把它作为“海岸场景最小可用组合”的范例。
