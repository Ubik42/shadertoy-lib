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

## 二次复查记录

Tokyo 是“程序城市夜雨镜头”的完整样本，适合放在自然/城市场景与电影化构图章节。它不是通用城市场景生成器，而是为一个固定雨夜街道镜头服务：黑暗建筑体块、小面积霓虹、湿地反射、雨线、雾和宽屏裁切共同塑造东京印象。

`map` 同时处理几何和灯光距离。街道、建筑、灯杆、窗、车体都在一个距离场里，`dL` 记录当前采样点到最近发光物的距离；`intersect` 主 marching 找第一命中时也保存 `lint1`，随后沿反射方向再 march `MARCHSTEPSREFLECTION` 次，保存第二命中和 `lint2`。这就是湿地面和车身能反出霓虹的关键。

材质与雨感主要靠分层近似。`shade` 根据地面、窗户、建筑高度和雾给暗底色；`getLightColor` 按车灯、灯牌、楼窗位置返回不同发光颜色；地面法线用 bump noise 扰动，雨线来自 Dave Hoskins 风格的斜向噪声条；宽屏上下黑边和低对比雾化负责电影感。

复用时要注意许可：源码是 CC BY-NC-SA 4.0，车模型来自 Eiffie，需要保留来源，商业模板不可直接使用。教学手册可以把它拆成“暗体块城市 + emissive lights + second-hit reflection + rain/fog/post”四层。

## 后续复查重点

- 教学书中和 The Drive Home、Rainy London、Meta CRT 对照，整理雨夜/城市/电影构图专题。
- 可补“first hit / reflected second hit / nearest light distance”的渲染链路图。
- 前端标签建议增加 noncommercial-license、rainy-city、wet-reflection、cinematic-framing。

## 质量审计记录

审计结论：这篇应归入程序化大场景组织/城市夜雨电影镜头。它的价值不是“东京数据还原”，而是把固定街景中的建筑体块、霓虹窗灯、车尾灯、湿地反射、斜雨线和宽屏黑边组织成一个完整镜头。

教学手册里建议拆成四层讲：第一层是 `map` 里的道路、建筑、灯杆、车体和发光距离 `dL`；第二层是 `intersect` 的 first hit 与 `MARCHSTEPSREFLECTION` second hit，用二次 marching 支撑湿地面反射；第三层是 `getLightColor` 对车灯、灯牌、窗户做小面积高亮；第四层是雨线、bump 法线、雾、gamma、vignette 和宽屏裁切。这样能让学习者看到“大场景真实感”不是单个公式，而是很多低成本近似的配合。

质量边界：源码 CC BY-NC-SA 4.0，车模型来自 Eiffie 的 Shiny Toy，不能当无许可城市模板使用。它适合和 `The Drive Home`、`Rainy London` 做雨夜/道路/城市镜头专题，也适合作为“反射二次命中比单纯高光更有湿润感”的核心案例。
