# KITTIES!!

```yaml
id: 7lcyz8
name: KITTIES!!
author: Xibanya
source_url: https://www.shadertoy.com/view/7lcyz8
local_folder: assets/love-top-1000/000157-7lcyz8-KITTIES_
render_sample: artifacts/render-samples/7lcyz8-KITTIES_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。

## 视觉理解

截图是白底上多只 Q 版小猫。每只猫都有不同毛色、眼睛、斑纹、尾巴姿态和身体旋转，像一张程序化贴纸表。整体是干净的 2D SDF 插画，不是 3D 渲染。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是一个程序化猫生成器。`Cat` 结构缓存每只猫的体型、旋转、毛色、眼色、肚皮色、随机值、斑纹开关和类型。`GetCat(uv)` 先按 `floor(uv*2)` 把画面分成猫咪格子，再用 `FBMRandom(cUV)` 选择 5 套基色、眼睛、旋转角、身体高度、屁股宽度、深色脸、心形标记、斑点和 tabby 条纹。

几何全部由 2D SDF 组成：身体是 `UnevenCapsule`，头部是 `Egg`，耳朵也是旋转后的 egg，鼻子/嘴部用 `Isosceles` 与圆形组合，眼睛用圆形、瞳孔和高光构成。`HeadMarkings` 用心形、顶部斑纹、脸部斑块和 tabby mark 叠加毛色；`BackPattern` 在身体上画三角斑点或条纹。

尾巴由三次 Bezier 风格的 `interpolate(a,b,c,d,p)` 采样成 20 段线段，再用 `Spline` 到线段距离的 min 形成连续曲线 SDF。`DoOutline` 对负距离区域按厚度混入 outline color，因此身体、头、尾巴和须线都有统一描边。

`SceneSDF` 先在重复格内绘制身体和肚皮，再把头部、尾巴、阴影依次叠上。主函数让全局坐标随时间向 x 方向滚动，形成不断经过屏幕的猫咪阵列。

### 教学拆解建议

- 标签建议：2D character generator、SDF sticker、Cat struct、random palette、Bezier tail、outline compositing。
- 手册中建议列出“参数生成 -> 部件 SDF -> 斑纹 mask -> outline -> 阵列滚动”流程。
- 前端可标注“风格参考敏感”，避免直接把设计风格当通用素材复用。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。

学习要点：
- 角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。
- Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。
- 毛色斑纹不需要纹理，局部 SDF mask 就能生成 heart、spots 和 tabby stripes。
- floor 分格加 hash 可快速做无限角色阵列。

练习方向：
- 第一阶段先定义 `Cat` 参数结构体。用格子 id 和 hash 生成毛色、眼色、体型、旋转、姿态、斑纹类型、尾巴形状和描边色，并输出参数调试表；先把角色生成和绘制分开。
- 第二阶段组合基础部件。用 `UnevenCapsule`、`Egg`、circle、triangle 分别做身体、头、耳、眼、鼻和嘴，逐个预览 SDF mask、填充色和绘制顺序；理解贴纸角色本质上是图层化 SDF。
- 第三阶段画曲线部件。用 Bezier 采样线段距离场实现尾巴、须线和小装饰，比较采样段数、线宽、端点圆角和曲线连续性；这一步可迁移到绳子、触须和装饰线。
- 第四阶段添加局部斑纹。为脸部和背部添加 heart、spots、tabby stripes 等局部 mask，显示 mask 坐标、身体局部坐标和最终颜色；验证斑纹不依赖贴图，而是绑定在局部身体部位上。
- 第五阶段统一描边和层级。用 `DoOutline` 做统一外轮廓，再分别测试眼睛/鼻子/斑纹是否需要内描边；记录描边宽度在不同缩放和分辨率下的稳定性。
- 第六阶段生成无限阵列。按 `floor` 分格滚动多只猫，测试随机种子、鼠标变化、格子边界和相机缩放对参数稳定性的影响；确保每格角色不会随机跳变。
- 第七阶段做原创风格替换。保留“参数生成 -> 部件 SDF -> 局部斑纹 -> 描边 -> 阵列滚动”流程，替换猫的比例、图案语言和颜色方案，避免直接复刻外部插画风格。
- 最后把它归为程序化 2D 角色贴纸案例：可学习的是参数化角色和 SDF 图层组织，不是具体猫咪外观素材。

### 学习拆解与前端展示补充

- 增加 cat-parameter inspector。显示每格 id、`Cat` 结构体里的体型、旋转、毛色、眼色、肚皮色、斑纹开关、tabby 类型和随机种子。
- 做 SDF-part atlas。分层显示 `UnevenCapsule` 身体、`Egg` 头/耳、circle 眼睛、triangle/圆形鼻嘴、heart/spots/tabby mask 和阴影。
- 建 Bezier-tail debugger。展示四个控制点、`interpolate` 采样点、20 段线段、`Spline` min distance、尾巴线宽和端点圆角。
- 做 outline-layer compositing panel。分别显示部件填充、局部斑纹、统一描边、内描边需求、绘制顺序和无限滚动阵列稳定性。
- 前端展示建议：提供 per-cat parameter table、SDF part toggles、pattern mask tabs、tail curve editor、outline width slider、grid-random stability check、style-source warning 和“程序化 2D 角色贴纸生成器非通用矢量/骨骼系统”提示。

## 其他信息

### 可复用技巧

- 角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。
- Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。
- 毛色斑纹不需要纹理，局部 SDF mask 就能生成 heart、spots 和 tabby stripes。
- `floor` 分格加 hash 可快速做无限角色阵列。

### 局限

- 画面受原设计参考影响，复用时要注意素材风格来源。
- SDF 部件按绘制顺序混色，不是真正分层矢量图系统。
- 随机种子依赖鼠标值参与 `FBMRandom`，交互状态会改变猫咪分布。

### 二次复查记录

这条应放进“程序化 2D 角色贴纸：参数结构体、SDF 部件与随机外观组合”章节。`Cat` 结构体把每只猫的体型、旋转、毛色、眼色、肚皮色、outline、斑纹、tabby 开关等集中保存；`GetCat` 用格子 id 和 `FBMRandom` 生成这些参数，让画面成为无限滚动的小猫阵列。

几何由一组语义清楚的 2D SDF 组成：身体是 `UnevenCapsule`，头和耳朵用 `Egg`，鼻子/嘴/眼睛用三角形和圆形，`Heart`、spots、tabby stripes 构成脸部和背部纹理。尾巴不是贴图，而是用 `interpolate` 采样曲线点，再以 `Spline` 到线段距离的 min 得到连续曲线 SDF。

教学上它适合说明“可爱角色生成器”如何从基础 SDF 过渡到参数化设计系统。`DoOutline` 给所有部件统一描边，`SceneSDF` 负责按身体、肚皮、头、尾巴、阴影的顺序混合颜色。局限是它更像按顺序绘制的 shader 插画，不是完整矢量图层或骨骼系统。

### 质量审计记录

审计结论：这是一个程序化 2D 角色贴纸生成案例，源码没有明确统一许可证，并注明设计灵感来自外部猫咪插画集合。它适合学习参数化角色 SDF，但不适合直接当通用素材复用。

教学拆解应按“参数生成 -> 部件 SDF -> 斑纹 mask -> outline -> 阵列滚动”组织：`Cat` 结构体集中保存外观参数，`GetCat` 用格子 id 和随机数生成毛色/眼色/体型/斑纹；身体、头、耳、眼、鼻、尾巴分别由 SDF 部件组成；`DoOutline` 提供统一描边。

质量边界：风格来源敏感，绘制顺序近似图层系统但不是完整矢量/骨骼框架。手册中应强调可学习参数化思路，避免直接复刻外观资产。
