# ED-209

```yaml
id: wsGczG
name: ED-209
author: dean_the_coder
source_url: https://www.shadertoy.com/view/wsGczG
local_folder: assets/love-top-1000/000271-wsGczG-ED-209
render_sample: artifacts/render-samples/wsGczG-ED-209.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个程序化 ED-209 机器人站在室内门口：灰黑金属机身、双侧枪臂、粗壮腿部和脚掌都能读出来。画面整体偏暗，材质有少量高光，机器人像从黑色门框之间走出来。

## 代码理解

这是单 Image pass 的 SDF 角色建模。源码定义了大量 primitive：圆角盒、三棱柱、圆柱、胶囊、圆锥、八边形等。`headSphere`、`headVisor`、`gunPod`、`toe`、`foot`、`waist` 等函数分别构造机器人头罩、枪舱、脚趾、脚掌和躯干，最后通过 `map` 合成整体距离场和材质信息。

动画参数集中在 `edWalk`、`edShoot`、`legWalkAngle`、`edZ` 和 `fireShock`。腿部角度、机器人前后位置和开火冲击都由这些时间函数控制。`getSceneColor` 做 120 步 raymarch，命中后用法线、AO、软阴影、Fresnel、specular 和雾化合成金属感。它不是导入模型，而是把一个知名机甲逐零件用 SDF 搭出来。

## 重写简介

一个用 SDF 手工建模的 ED-209 机器人 shader。它由圆角盒、胶囊、圆柱和局部旋转拼出头罩、枪臂、腰部、腿和脚掌，并用简单步行动画、开火冲击、阴影和金属高光还原《机械战警》里的机甲形象。

## 可复用技巧

- 硬表面角色可以按部件函数拆分，每个函数返回距离和材质。
- 圆角盒、胶囊和 capped cylinder 是机械关节/炮管的基础组合。
- 复杂角色建模时，先稳定 silhouette，再用小凹槽和面板补机械细节。
- `MarchData` 这类结构可同时携带距离、颜色和 specular 参数。

## 局限

- 源码标注 CC BY-NC-SA 3.0；同时题材是电影角色同人，公开再利用要谨慎。
- 它是固定角色的手写 SDF，不是通用机器人生成器。
- 暗场景让部分背面和腿部细节在截图中不明显。

## 二次复查记录

这篇适合放在“硬表面角色 / 手写 SDF 机械建模”的章节。它和 `Raymarching - Primitives` 的关系很直接：后者提供 primitive 词典，本篇展示如何把圆角盒、胶囊、圆柱、三棱柱、倒角 cube 和局部旋转组织成一个可识别的机械角色。学习时应从部件函数读起，而不是先看整个 `map()`。

数据结构上，`MarchData` 同时携带距离、颜色和高光指数，`minResult()` 负责在两个候选物体之间选择最近者。这让每个部件函数都能独立返回几何与材质：枪管可以是黑色高光，腿部银色块面可以覆盖默认机身材质，房间墙体可以有几乎无高光的暗材质。对复杂 SDF 角色来说，这种“距离 + 材质参数一起返回”的结构比只返回 float 更可维护。

建模层按角色零件拆分。`headVisor()` 用盒体和压缩球体混合出头罩弧面，`headLower()` 镜像 visor 并切出嘴部格栅、侧翼和脸颊凹槽；`gunPod()` 用 capped cylinder、capped cone、box 和小圆柱拼炮塔与枪口；`arms()` 先把左右对称折叠到一侧，再用 capsule 做肩臂连接；`waist()`、`legs()`、`foot()`、`toe()` 用局部旋转和重复绝对值处理髋部、腿、脚掌和脚趾。每个函数都在自己的局部坐标里完成建模，因此整体不会变成不可读的大公式。

动画层也很集中。`edWalk` 控制前后位移 `edZ()` 和腿部 `legWalkAngle()`，`stretch` 控制抬枪、身体下压和枪前伸，`edShoot` 通过 `fireShock()` 触发枪口火光和画面亮度冲击。`mainImage()` 把 55 秒时间分成多个镜头段，重设门、相机、行走和开火参数。即使截图是静态，源码实际上是一个小型角色展示片段。

渲染层保持相对克制：120 步 raymarch，四点法线估计，软阴影，单点快速 AO，Fresnel 暗化和指数雾。材质没有复杂 PBR，但金属角色靠 silhouette、暗门框、局部高光和枪臂/腿部比例成立。手册中可把它作为“用 SDF 做硬表面角色”的案例：先用大块 silhouette 建立识别度，再用局部切槽、格栅、炮管和材质分支补细节。

## 质量审计记录

审计结论：这篇应归入硬表面角色 SDF 建模，而不是一般机器人题材。截图能读出 ED-209 的门框、头罩、双枪臂、厚腿和脚掌，源码则通过 `headVisor`、`headLower`、`gunPod`、`waist`、`legs`、`foot`、`toe` 等部件函数逐段构造，而非导入模型。

教学重点是大型 SDF 角色的组织方式。`MarchData` 同时携带距离、颜色和 specular，`minResult` 负责最近物体合并；每个部件在局部坐标内使用圆角盒、胶囊、圆柱、圆锥、三棱柱、切槽和镜像。动画由 `edWalk`、`legWalkAngle`、`stretch`、`edShoot`、`fireShock` 等少数全局参数集中驱动，使建模和镜头段落分开。

质量边界：许可为 CC BY-NC-SA 3.0，且角色 IP 来自电影同人，公开复用要谨慎。教学书中可讲硬表面 SDF 的部件化建模方法、材质数据结构和动画参数组织，但不应把它作为通用机器人生成器。
