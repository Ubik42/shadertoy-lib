# Weaved 3D Truchet

```yaml
id: 4lSBzm
name: Weaved 3D Truchet
author: Shane
source_url: https://www.shadertoy.com/view/4lSBzm
local_folder: assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet
thumbnail: assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet/thumbnail.jpg
render_sample: artifacts/render-samples/4lSBzm-Weaved_3D_Truchet.png
deep_status: reviewed_visual_and_code_texture_input
draft_source: curation/generated/shaders/4lSBzm-Weaved_3D_Truchet.md
```

## 视觉判断

本地截图是一片近距离三维编织体：大量粗管状 Truchet 弧线在地面上互相穿插，表面有棕金色、蓝灰色、白色环纹和凹凸纹理，强高光让它看起来像抛光陶瓷或蛇纹有机结构。画面不是平面图案，而是把六边形 Truchet/weave 拓扑映射成可 raymarch 的三维物体。

原始标签包括：3d、raymarching、truchet、bump、weave。原始描述明确说明核心是把 square Truchet pattern 映射到 overlapping / interwoven hexagonal Truchet object。

## 代码理解

这是 single image pass，输入 1 张纹理。主 pass 通过 `Truchet()` 在六边形格子中生成三条交织弧线及其高度关系，`m()` / `m2()` 把交织图案转成距离场，`mainImage()` 负责 raymarch、法线、光照、雾化和后处理。

关键路径：

- `getHex()` 取得六边形格子的局部坐标和 cell id，后续所有随机旋转、弧线选择和高度变化都以它为基础。
- `sTruchet()`、`polDist()`、`torDist()` 和 `Truchet()` 组合出六边形内三段弧线，并用 hash 控制每格的转向、层级和遮挡。
- `m()` 是 raymarch 用的距离函数，返回地面与 Truchet 管线的最小距离；`m2()` 保留更多表面图案信息，用于 bump。
- `bumpFunc()` / `doBumpMap()` 把原本昂贵的表面 Truchet 细节移出 raymarch loop，用梯度采样做 bump normal。
- `tex3D()` 对 `iChannel0` 做 tri-planar 纹理投影，用法线权重混合三个轴向采样，避免普通 UV 展开。
- `shad()`、`cAO()`、`eMap()`、`rotHue()` 提供软阴影、环境遮蔽、假环境反射和色相变化。

这个 shader 的工程价值在于把“2D 程序 pattern -> 3D 距离场主体 -> 表面 bump 细节”拆开处理，既保留复杂图案，又避免把全部装饰逻辑放进主 raymarch 循环。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg | 0:4dfGRr |

## 重写简介

三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复杂表面细节移出距离场主循环”的参考。

## 可复用技巧

- 先用 2D cell pattern 生成稳定拓扑，再把 pattern 作为 3D SDF 的横截面或高度控制。
- 对昂贵装饰细节采用 bump mapping，不把所有微结构都塞进 raymarch distance function。
- 用 tri-planar projection 给无 UV 的 SDF 物体贴材质，法线权重可以自然隐藏接缝。
- 为 raymarch 物体保存 `objID` 或类似全局命中类型，便于地面、主体、边缘和材质走不同 shading 分支。
- Shane 类 shader 常把注释写成小教程，适合人类学习时顺着函数层级读。

## 局限

- 依赖一张外部纹理，本地已镜像并能正常预览，但移植时需要替换为等价纹理或改成全程序材质。
- 代码体量较大，包含多套可切换实现和历史注释；复用时建议先抽出 `getHex()` + `Truchet()` + `m()` 的最小闭环。
- 当前截图只验证了静态视觉，未做长时间性能统计。

## 后续复查重点

- 对比关闭 `NO_WEAVE`、`SHOW_GRID` 等宏后的结构差异。
- 抽取一个最小 2D Truchet 到 3D bump 的教学版。
- 检查纹理替换后材质是否仍能保持陶瓷/蛇纹质感。

## 二次复查记录

这篇应放在“2D pattern 立体化”的高价值样本。它的核心不是把 Truchet 图案贴到表面，而是先在六边形 cell 里生成交织弧线拓扑，再把这些弧线变成可 raymarch 的三维管状距离场。`getHex`、`Truchet`、`m` 是主链路：cell 定位、弧线选择、高度/层级关系、最终距离。

教学时要特别强调 `m` 和 `m2` 的分工。`m` 是主 raymarch 用的较轻距离函数，负责命中主体；`m2` 和 `bumpFunc` 保留更多 Truchet/纹理细节，通过 `doBumpMap` 在命中后扰动法线。这样把微细编织纹理移出主循环，既保留视觉复杂度，又避免 raymarch 每一步都承担全部装饰成本。

它的独特亮点是“拓扑、几何、材质”三层互相呼应：六边形 Truchet 决定管线走向，pol/tor distance 决定管体厚度与穿插，tri-planar 纹理和 hue rotation 决定陶瓷/有机质感。手册里可以把它作为复杂 shader 如何分层阅读的示范。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lSBzm-Weaved_3D_Truchet.md`
- Local folder: `assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet`
- Thumbnail: `assets/love-top-1000/000149-4lSBzm-Weaved_3D_Truchet/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D Truchet 拓扑立体化为三维编织管线的高价值案例，源码没有明确统一许可证且依赖外部纹理。它应放在“2D pattern -> 3D SDF -> bump/material”的综合章节。

教学拆解应以 `getHex -> Truchet -> m/m2` 为主线：六边形 cell 决定局部坐标和随机转向，Truchet 生成弧线与上下穿插关系，`m` 提供主 raymarch 距离，`m2/bumpFunc/doBumpMap` 在命中后补表面细节。tri-planar 纹理和 hue rotation 再负责陶瓷/有机材质感。

质量边界：纹理替换会明显影响质感，代码含多种宏和历史实现；应先抽最小链路再扩展。手册中应强调“微细图案不必全部进入主距离函数”的性能取舍。
