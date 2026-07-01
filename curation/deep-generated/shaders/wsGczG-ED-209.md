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

