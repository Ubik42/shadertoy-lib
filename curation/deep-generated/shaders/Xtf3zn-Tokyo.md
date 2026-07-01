# Tokyo

```yaml
id: Xtf3zn
name: Tokyo
author: reinder
source_url: https://www.shadertoy.com/view/Xtf3zn
local_folder: assets/love-top-1000/000261-Xtf3zn-Tokyo
render_sample: artifacts/render-samples/Xtf3zn-Tokyo.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是雨夜东京街道：宽屏黑边、湿润地面反射、远处密集霓虹灯柱、路灯、雨线和右侧汽车尾灯。画面有雾、景深和雨天低对比度，很像电影镜头。

## 代码理解

场景由 SDF/raymarch 生成。`mapCar` 来自 Eiffie 的 Shiny Toy，用圆角盒、球和 smooth min 构造车体；`map` 组织街道、建筑、路灯、窗、车和灯光距离，并用全局 `dL` 记录离最近发光物的距离。`intersect` 第一次 marching 找主命中点，同时记录最近灯点；命中后还会沿反射方向再做 `MARCHSTEPSREFLECTION` 次，得到湿地面/车身反射里的第二命中。

`shade` 根据地面、建筑、窗户和高度给材质底色，并用距离雾把远处混进蓝灰背景。`getLightColor` 根据车、灯牌和楼窗位置给不同颜色的发光源。雨感来自斜向雨线、湿地反射、bump map 法线扰动和远处雾化共同形成，而不是单独的雨粒模拟。

## 重写简介

一个雨夜东京街景 shader。它用 SDF 生成街道、建筑、灯牌和汽车，用二次反射 marching 表现湿润地面反光，再结合窗光、车灯、雨线、雾和宽屏构图形成电影式城市夜雨镜头。

## 可复用技巧

- 城市夜景可通过“黑暗体块 + 小面积高亮窗/灯牌”建立密度。
- 湿地面真实感很依赖反射二次命中，而不是只加高光。
- 记录最近灯源距离可以在 raymarch 中顺手生成路灯/霓虹贡献。
- 宽屏裁切和低对比雾化能显著加强电影感。

## 局限

- 源码标注 CC BY-NC-SA 4.0，且汽车模型来自 Eiffie，需要保留来源。
- 场景是固定镜头的程序街道，不是真实东京数据。
- 反射和雨效果是艺术近似，复杂遮挡下不一定物理正确。

