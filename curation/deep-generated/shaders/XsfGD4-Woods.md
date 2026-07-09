# Woods

```yaml
id: XsfGD4
name: Woods
author: iq
source_url: https://www.shadertoy.com/view/XsfGD4
local_folder: assets/love-top-1000/000175-XsfGD4-Woods
render_sample: artifacts/render-samples/XsfGD4-Woods.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条低机位森林小径，两侧是高树、苔藓地面和红白蘑菇，远处有暖色逆光。整体不是写实照片，而是 SDF 场景通过纹理、雾和点状萤火光补出的童话森林。

## 代码理解

单 Image pass，使用四张纹理做噪声、树皮、地面石子和颜色变化。`terrain` 用 3D/2D `fbm` 生成地形高度，并通过 `treeBase` 在规则网格上抬高树根区域。`map` 返回距离，同时把材质和辅助量打进 `suvw`：地面、树干、蘑菇分别用不同 `matID`，树和蘑菇都在 cell 中基于 hash/fbm 做尺寸和遮挡变化。

`raycast` 最多 128 步，命中后 `shade` 按材质分支：地面混合 dirt/grass/flowers，树干用三向纹理和 green moss，蘑菇用程序化白点。光照由 sun、sky、indirect、soft shadow、specular 和 7 个移动点光组成。`moveLights` 让点光沿地形附近运动并避开树，`doFirefly` 用到相机深度 `t`，只在不被前景挡住时增加 glow。

## 重写简介

一个程序化森林 SDF 场景。它用同一套地形和网格函数统一摆放树、草、蘑菇和萤火虫，再通过多纹理材质、雾、软阴影和移动点光做出低机位林地氛围。

## 可复用技巧

- `map` 返回距离的同时携带材质和局部参数，可以减少后续重复定位。
- 树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。
- 小发光物可以用 analytic glow 加深度判断，不必真的 raymarch 几何。
- 森林远景靠雾和逆光遮挡重复纹理，比堆更多几何更划算。

## 局限

- 依赖多张纹理和固定构图，资产缺失时观感会明显下降。
- 地形、树、蘑菇、萤火虫都挤在单 pass，性能和调参耦合较强。
- 原作者版权说明较严格，知识库中适合作学习拆解，不适合直接复用发布。

## 二次复查记录

这条应放进“程序自然场景：森林系统”章节。它不是单个漂亮 SDF 物体，而是一套紧凑的自然场景生成系统：`terrain` 定义地面高度，`treeBase` 在规则网格上决定树根和树干占据，`map` 同时放置地形、树干、蘑菇，并把材质和局部参数写入 `suvw`，后续 shading 不需要重新猜命中对象。

森林的自然感来自“规则网格加噪声破坏”。树和蘑菇都有 cell 定位，但尺寸、遮挡、动画和出现概率用纹理/噪声扰动；蘑菇会避开树根区域，树干材质用三向纹理和 moss 混合，地面则在 dirt、grass、flowers、stones 之间切换。这个案例适合讲 procedural placement 不是随机乱撒，而是要有局部约束。

光照层也很丰富：sun、sky、indirect、soft shadow、specular 负责主体可信度，`moveLights` 生成 7 个沿地形运动的点光，`doFirefly` 用 analytic glow 加深度判断补萤火虫。手册中可把它作为“复杂自然场景的分层组织”样板，重点讲对象生成、材质识别和氛围光，而不是逐行复刻。

## 后续复查重点

- 标签建议：程序森林、地形 SDF、树木网格、蘑菇、材质参数打包、萤火虫 glow。
- 手册中应拆成 placement、raycast、material、lighting、atmosphere 五层。
- 权利说明保持在知识库内部，教学重点是架构拆解和技术迁移。

## 质量审计记录

审计结论：这篇应归入 procedural forest scene architecture / terrain-tree-material packed SDF。它不是泛化森林系统，而是围绕固定低机位镜头精心组织的一次性程序自然场景。

教学手册中建议按五层讲：`terrain` 和 `treeBase` 先定义地形与树根网格；`map` 在同一个距离函数里处理地面、树干和蘑菇，并把材质 id 与局部参数打包到 `suvw`；`raycast` 做 128 步以内的距离推进；`shade` 按地面、树皮、蘑菇分支读取四张纹理并混合材质；`moveLights` 与 `doFirefly` 再把移动点光和 analytic glow 加入氛围。这个案例适合讲复杂场景 shader 的分层组织，而不是逐行照抄。

质量边界：源码开头是 IQ 的严格教育用途声明，不能托管、分发、改作发布、商用/非商用产品使用、NFT 或 AI 训练；知识库内只能作为学习拆解和链接引用。运行上依赖四张纹理，构图和镜头固定，作者也说明场景规则重复且运行较慢。学习重点应放在结构和取舍，而不是复用源码。
