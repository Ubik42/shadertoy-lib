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
```

## 简介

三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复杂表面细节移出距离场主循环”的参考。

## 视觉理解

本地截图是一片近距离三维编织体：大量粗管状 Truchet 弧线在地面上互相穿插，表面有棕金色、蓝灰色、白色环纹和凹凸纹理，强高光让它看起来像抛光陶瓷或蛇纹有机结构。画面不是平面图案，而是把六边形 Truchet/weave 拓扑映射成可 raymarch 的三维物体。

原始标签包括：3d、raymarching、truchet、bump、weave。原始描述明确说明核心是把 square Truchet pattern 映射到 overlapping / interwoven hexagonal Truchet object。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 对比关闭 `NO_WEAVE`、`SHOW_GRID` 等宏后的结构差异。
- 抽取一个最小 2D Truchet 到 3D bump 的教学版。
- 检查纹理替换后材质是否仍能保持陶瓷/蛇纹质感。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复杂表面细节移出距离场主循环”的参考。

学习要点：
- 先用 2D cell pattern 生成稳定拓扑，再把 pattern 作为 3D SDF 的横截面或高度控制。
- 对昂贵装饰细节采用 bump mapping，不把所有微结构都塞进 raymarch distance function。
- 用 tri-planar projection 给无 UV 的 SDF 物体贴材质，法线权重可以自然隐藏接缝。
- 为 raymarch 物体保存 objID 或类似全局命中类型，便于地面、主体、边缘和材质走不同 shading 分支。

练习方向：
- 第一阶段构建 2D 六边形 cell。生成 Truchet 弧线、cell id、随机旋转和上下穿插关系，调试显示每格方向、层级和遮挡选择。
- 第二阶段验证二维拓扑连续性。沿 cell 边界显示弧线接缝、局部坐标和随机状态，确保进入 3D 前路径没有断口。
- 第三阶段转成三维管线主体。把弧线距离变成可 raymarch 的管状 SDF，只保留 `getHex()`、`Truchet()`、`m()` 的最小闭环，先做无材质白模。
- 第四阶段增加命中类型。加入 `objID` 或等价 hit record，让地面、主体管线、边缘和材质走不同 shading 分支，并输出 id 图。
- 第五阶段把细节移出主距离。将细小编织/纹理细节移到 `bumpFunc` 和 `doBumpMap`，对比把全部细节塞进主距离函数时的步进次数、闪烁和清晰度。
- 第六阶段实现 tri-planar 材质。给无 UV 的 SDF 管线贴材质，更换输入纹理后检查陶瓷、蛇纹、金属三种质感是否仍成立。
- 第七阶段做穿插层级对照。分别关闭上下穿插、关闭 bump、关闭 tri-planar、只保留 2D pattern，观察三维编织感来自哪些层。
- 第八阶段写教学结构。拆成 2D pattern 生成拓扑、3D SDF 管线、bump 细节、tri-planar 材质四层，并和普通 2D Truchet、Maze Lattice 对照。
- 增加 hex cell/truchet 拓扑面板。显示 cell id、局部坐标、随机转向、三段弧线、上下穿插层级和接缝状态，先把 2D 拓扑读清楚。
- 做 `m` 与 `m2` 分工对照。主 raymarch 距离、细节距离、bumpFunc 输出、doBumpMap 法线扰动和步数差异并排，说明为什么微细图案应移出主循环。
- 建 tri-planar 纹理诊断。显示 x/y/z 三向采样、法线权重、接缝区域和最终材质，帮助替换纹理时保留陶瓷/蛇纹质感。
- 做 weave 层级剥离。只有 2D pattern、3D 管线白模、穿插高度、bump 细节、tri-planar 材质、完整光照六版并排。
- 前端展示建议：提供 topology debug、weave toggles、m/m2 cost compare、bump normal view、triplanar texture preview 和“非入门 Truchet”提示。

## 其他信息

### 可复用技巧

- 先用 2D cell pattern 生成稳定拓扑，再把 pattern 作为 3D SDF 的横截面或高度控制。
- 对昂贵装饰细节采用 bump mapping，不把所有微结构都塞进 raymarch distance function。
- 用 tri-planar projection 给无 UV 的 SDF 物体贴材质，法线权重可以自然隐藏接缝。
- 为 raymarch 物体保存 `objID` 或类似全局命中类型，便于地面、主体、边缘和材质走不同 shading 分支。
- Shane 类 shader 常把注释写成小教程，适合人类学习时顺着函数层级读。

### 局限

- 依赖一张外部纹理，本地已镜像并能正常预览，但移植时需要替换为等价纹理或改成全程序材质。
- 代码体量较大，包含多套可切换实现和历史注释；复用时建议先抽出 `getHex()` + `Truchet()` + `m()` 的最小闭环。
- 当前截图只验证了静态视觉，未做长时间性能统计。

### 二次复查记录

这篇应放在“2D pattern 立体化”的高价值样本。它的核心不是把 Truchet 图案贴到表面，而是先在六边形 cell 里生成交织弧线拓扑，再把这些弧线变成可 raymarch 的三维管状距离场。`getHex`、`Truchet`、`m` 是主链路：cell 定位、弧线选择、高度/层级关系、最终距离。

教学时要特别强调 `m` 和 `m2` 的分工。`m` 是主 raymarch 用的较轻距离函数，负责命中主体；`m2` 和 `bumpFunc` 保留更多 Truchet/纹理细节，通过 `doBumpMap` 在命中后扰动法线。这样把微细编织纹理移出主循环，既保留视觉复杂度，又避免 raymarch 每一步都承担全部装饰成本。

它的独特亮点是“拓扑、几何、材质”三层互相呼应：六边形 Truchet 决定管线走向，pol/tor distance 决定管体厚度与穿插，tri-planar 纹理和 hue rotation 决定陶瓷/有机质感。手册里可以把它作为复杂 shader 如何分层阅读的示范。

### 质量审计记录

审计结论：这是 2D Truchet 拓扑立体化为三维编织管线的高价值案例，源码没有明确统一许可证且依赖外部纹理。它应放在“2D pattern -> 3D SDF -> bump/material”的综合章节。

教学拆解应以 `getHex -> Truchet -> m/m2` 为主线：六边形 cell 决定局部坐标和随机转向，Truchet 生成弧线与上下穿插关系，`m` 提供主 raymarch 距离，`m2/bumpFunc/doBumpMap` 在命中后补表面细节。tri-planar 纹理和 hue rotation 再负责陶瓷/有机材质感。

质量边界：纹理替换会明显影响质感，代码含多种宏和历史实现；应先抽最小链路再扩展。手册中应强调“微细图案不必全部进入主距离函数”的性能取舍。
