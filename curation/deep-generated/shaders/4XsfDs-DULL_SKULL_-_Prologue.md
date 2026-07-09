# DULL SKULL - Prologue

```yaml
id: 4XsfDs
name: DULL SKULL - Prologue
author: Katur
source_url: https://www.shadertoy.com/view/4XsfDs
local_folder: assets/love-top-1000/000178-4XsfDs-DULL_SKULL_-_Prologue
render_sample: artifacts/render-samples/4XsfDs-DULL_SKULL_-_Prologue.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰黑白的骷髅头与烟雾/雾化背景，头骨斜向面对镜头，牙齿、眼窝和颧骨都很清楚。相比 `DULL SKULL - Prometheus`，这个版本更像解剖练习和材质草图，主要用 fresnel 和雾表现骨骼轮廓。

## 代码理解

Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 `GetRayDir`。Image 的 `map` 只聚焦骷髅头：`Transform` 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。

牙齿用 `pModPolar(..., 32.0)` 做环向重复，眼球作为单独 material id。`RM` 最多 32 步，`calcNormal` 用四面体采样减少 `map` 调用。最终 shading 非常克制：命中后主要是 `pow(1.0 + dot(rd,n), 2.0)` 的 fresnel，眼睛加亮，远处混白雾并做 gamma。

## 重写简介

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

## 可复用技巧

- 角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。
- 牙齿等环形重复结构适合 polar repetition，不需要逐个建模。
- 先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。
- 四面体法线适合这种 `map` 很重的雕刻 shader。

## 局限

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。

## 二次复查记录

这条应放进“SDF 角色形体雕刻”章节。它的重点不是材质，而是把复杂头骨拆成可控的解剖部件：头颅 ellipsoid、额头和底部切割、太阳穴 capsule subtraction、上颌 hollow sphere、颧骨 ellipsoid、鼻骨/鼻孔、下颌、眼窝、眼球和上下牙齿。每个部件都通过 `sMin`、`sMax`、`min/max` 与主体融合或切除。

牙齿是最好的局部教学点。源码没有逐颗摆放牙齿，而是把 `p_tooth.xz` 送进 `pModPolar(..., 32.0)`，把一个 ellipsoid tooth 原型沿口腔弧线重复，再用裁剪平面和 sphere subtraction 收窄前牙。下颌的牙齿又绑定到带动画旋转的 `pN`，因此嘴部运动时牙齿会跟着下颌走。

渲染故意很克制：`MAX_STEPS 32`、四面体法线、Fresnel 加眼球亮度和距离雾。这样做的教学价值是把注意力留给 SDF 建模本身。需要指出一个代码层面的取舍：主函数对 `RM(ro, rd)` 调了两次分别取距离和材质，清晰但不省成本，作为学习雕刻结构可以接受，生产代码应缓存结果。

## 后续复查重点

- 标签建议：SDF 角色雕刻、解剖分块、smooth boolean、polar repetition、头骨、牙齿重复。
- 手册中应把头骨拆成“脑颅、面中部、颌骨、孔洞、牙齿”五类 SDF 操作讲。
- 可与材质型骷髅 shader 区分：本条主要教形体建模，不教骨质 PBR。

## 质量审计记录

审计结论：这篇应归入 anatomical SDF sculpting / character-form distance modeling。它比“基础 SDF primitive 组合”更进一层，重点是把头骨按解剖结构拆成若干可控部件，再用 smooth boolean 和局部坐标变换雕刻。

教学手册中建议按形体部位讲，而不是按函数顺序逐行讲：脑颅 ellipsoid 与底部/额头切割，太阳穴和侧面 capsule subtraction，上颌 hollow sphere，颧骨和 zygomatic arch，鼻孔和眼窝 subtraction，下颌父级旋转，最后用 `pModPolar(...,32.0)` 生成上下牙齿。渲染层只有 Fresnel、眼球亮度、白雾和 gamma，正好让学习重点停在 SDF 形体。

质量边界：源码标注 CC BY-NC 4.0，适合非商业学习引用；没有贴图资源，鼠标只影响观察角度。`RM` 每步分别调用 `map(p).x` 和 `map(p).y`，清晰但重复计算；它是雕刻结构样本，不是高效通用角色渲染器。
