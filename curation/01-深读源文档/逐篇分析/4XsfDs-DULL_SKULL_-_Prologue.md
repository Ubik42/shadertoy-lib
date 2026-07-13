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

## 简介

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

## 视觉理解

截图是灰黑白的骷髅头与烟雾/雾化背景，头骨斜向面对镜头，牙齿、眼窝和颧骨都很清楚。相比 `DULL SKULL - Prometheus`，这个版本更像解剖练习和材质草图，主要用 fresnel 和雾表现骨骼轮廓。

## 代码理解与教学拆解

### 当前代码阅读

Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 `GetRayDir`。Image 的 `map` 只聚焦骷髅头：`Transform` 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。

牙齿用 `pModPolar(..., 32.0)` 做环向重复，眼球作为单独 material id。`RM` 最多 32 步，`calcNormal` 用四面体采样减少 `map` 调用。最终 shading 非常克制：命中后主要是 `pow(1.0 + dot(rd,n), 2.0)` 的 fresnel，眼睛加亮，远处混白雾并做 gamma。

### 教学拆解建议

- 标签建议：SDF 角色雕刻、解剖分块、smooth boolean、polar repetition、头骨、牙齿重复。
- 手册中应把头骨拆成“脑颅、面中部、颌骨、孔洞、牙齿”五类 SDF 操作讲。
- 可与材质型骷髅 shader 区分：本条主要教形体建模，不教骨质 PBR。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

学习要点：
- 角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。
- 牙齿等环形重复结构适合 polar repetition，不需要逐个建模。
- 先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。
- 四面体法线适合这种 map 很重的雕刻 shader。

练习方向：
- 第一阶段按解剖块做 blockout。把头骨分成脑颅、面中部、颌骨、孔洞和牙齿五块，分别用 ellipsoid、capsule、hollow sphere、smooth min/max 和 subtraction 操作，输出部件 id 和距离切片。
- 第二阶段逐块检查布尔关系。用单色材质观察脑颅大形、太阳穴切削、上颌空洞、颧骨、鼻腔、眼窝和下颌旋转；每块都做开关，确认加法、切除和软融合关系可读。
- 第三阶段单独训练牙齿模块。用 `pModPolar` 把一个 tooth 原型沿口腔弧线重复，再用裁剪平面和 sphere subtraction 调出前牙、侧牙、上颌和下颌差异。记录重复数量和局部裁切如何影响自然度。
- 第四阶段比较法线成本。用四面体法线替代六采样中心差分，在 `map` 很重的情况下比较调用次数、法线稳定性和高光抖动。形体未稳定前不要堆复杂骨质材质。
- 第五阶段用克制渲染检查雕刻。只加入单色 Fresnel、眼球亮度、距离雾和 gamma，先确认颧骨、眼窝、鼻腔和牙齿轮廓成立；之后再考虑骨质 roughness、裂纹、AO 和脏污。
- 第六阶段写授权和性能边界。它是 CC BY-NC 4.0 的非商业学习雕刻样本；`RM` 重复读取距离和材质清晰但不省成本，生产版应缓存命中结果和材质数据。
- 加轮廓检查视图：正面、侧面、三分之二角度和低机位各一张，只显示黑白 silhouette。头骨类 SDF 最容易在单一视角成立、换角度崩坏，轮廓检查比材质调亮更重要。
- 做切片调试：沿 x/y/z 三个方向显示距离场截面和部件 id，观察眼窝、鼻腔、上颌空洞是否真的被切出来。复杂 smooth boolean 需要用截面确认内部关系，不只看最终表面。
- 做迁移练习：保留“解剖分块 + 牙齿 polar repetition + Fresnel 灰模”的方法，改成兽 skull、面具或石雕头像。这样能把本例从固定骷髅参数提升为角色 SDF 雕刻路线。

### 学习拆解与前端展示补充

- 增加 anatomical-SDF part viewer。按脑颅、额头/底部切割、太阳穴、上颌、颧骨、鼻腔、眼窝、下颌、牙齿和眼球输出部件 ID 与距离贡献。
- 做 smooth-boolean sculpt panel。逐块开关 ellipsoid、capsule、hollow sphere、smooth min/max、subtraction 和局部 Transform，观察头骨形体如何被加法/切除/软融合塑造。
- 建 tooth-polar-repetition debugger。显示 `pModPolar(...,32.0)`、单颗 tooth 原型、口腔弧线、上下牙裁剪、下颌动画旋转和重复数量变化。
- 做 grayscale-form validation。输出 silhouette、多视角、距离场截面、四面体法线、Fresnel、白雾和眼球高亮，强调先检查形体再加复杂材质。
- 前端展示建议：提供 skull part toggles、boolean operation timeline、tooth repetition inspector、x/y/z distance slice view、multi-view silhouette check、normal-method comparison、CC BY-NC badge 和“SDF 解剖雕刻练习非通用骨骼库”提示。

## 其他信息

### 可复用技巧

- 角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。
- 牙齿等环形重复结构适合 polar repetition，不需要逐个建模。
- 先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。
- 四面体法线适合这种 `map` 很重的雕刻 shader。

### 局限

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。

### 二次复查记录

这条应放进“SDF 角色形体雕刻”章节。它的重点不是材质，而是把复杂头骨拆成可控的解剖部件：头颅 ellipsoid、额头和底部切割、太阳穴 capsule subtraction、上颌 hollow sphere、颧骨 ellipsoid、鼻骨/鼻孔、下颌、眼窝、眼球和上下牙齿。每个部件都通过 `sMin`、`sMax`、`min/max` 与主体融合或切除。

牙齿是最好的局部教学点。源码没有逐颗摆放牙齿，而是把 `p_tooth.xz` 送进 `pModPolar(..., 32.0)`，把一个 ellipsoid tooth 原型沿口腔弧线重复，再用裁剪平面和 sphere subtraction 收窄前牙。下颌的牙齿又绑定到带动画旋转的 `pN`，因此嘴部运动时牙齿会跟着下颌走。

渲染故意很克制：`MAX_STEPS 32`、四面体法线、Fresnel 加眼球亮度和距离雾。这样做的教学价值是把注意力留给 SDF 建模本身。需要指出一个代码层面的取舍：主函数对 `RM(ro, rd)` 调了两次分别取距离和材质，清晰但不省成本，作为学习雕刻结构可以接受，生产代码应缓存结果。

### 质量审计记录

审计结论：这篇应归入 anatomical SDF sculpting / character-form distance modeling。它比“基础 SDF primitive 组合”更进一层，重点是把头骨按解剖结构拆成若干可控部件，再用 smooth boolean 和局部坐标变换雕刻。

教学手册中建议按形体部位讲，而不是按函数顺序逐行讲：脑颅 ellipsoid 与底部/额头切割，太阳穴和侧面 capsule subtraction，上颌 hollow sphere，颧骨和 zygomatic arch，鼻孔和眼窝 subtraction，下颌父级旋转，最后用 `pModPolar(...,32.0)` 生成上下牙齿。渲染层只有 Fresnel、眼球亮度、白雾和 gamma，正好让学习重点停在 SDF 形体。

质量边界：源码标注 CC BY-NC 4.0，适合非商业学习引用；没有贴图资源，鼠标只影响观察角度。`RM` 每步分别调用 `map(p).x` 和 `map(p).y`，清晰但重复计算；它是雕刻结构样本，不是高效通用角色渲染器。
