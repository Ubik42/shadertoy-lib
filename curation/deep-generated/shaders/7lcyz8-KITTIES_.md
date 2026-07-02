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

## 视觉判断

截图是白底上多只 Q 版小猫。每只猫都有不同毛色、眼睛、斑纹、尾巴姿态和身体旋转，像一张程序化贴纸表。整体是干净的 2D SDF 插画，不是 3D 渲染。

## 代码理解

单 Image pass，核心是一个程序化猫生成器。`Cat` 结构缓存每只猫的体型、旋转、毛色、眼色、肚皮色、随机值、斑纹开关和类型。`GetCat(uv)` 先按 `floor(uv*2)` 把画面分成猫咪格子，再用 `FBMRandom(cUV)` 选择 5 套基色、眼睛、旋转角、身体高度、屁股宽度、深色脸、心形标记、斑点和 tabby 条纹。

几何全部由 2D SDF 组成：身体是 `UnevenCapsule`，头部是 `Egg`，耳朵也是旋转后的 egg，鼻子/嘴部用 `Isosceles` 与圆形组合，眼睛用圆形、瞳孔和高光构成。`HeadMarkings` 用心形、顶部斑纹、脸部斑块和 tabby mark 叠加毛色；`BackPattern` 在身体上画三角斑点或条纹。

尾巴由三次 Bezier 风格的 `interpolate(a,b,c,d,p)` 采样成 20 段线段，再用 `Spline` 到线段距离的 min 形成连续曲线 SDF。`DoOutline` 对负距离区域按厚度混入 outline color，因此身体、头、尾巴和须线都有统一描边。

`SceneSDF` 先在重复格内绘制身体和肚皮，再把头部、尾巴、阴影依次叠上。主函数让全局坐标随时间向 x 方向滚动，形成不断经过屏幕的猫咪阵列。

## 重写简介

一个完全程序化的 2D 小猫贴纸 shader。它用格子随机生成猫的颜色、体型、斑纹和姿态，再用 egg、capsule、circle、heart、triangle 等 SDF 组合身体、头部、耳朵、眼睛、尾巴和描边。

## 可复用技巧

- 角色贴纸可以用结构体保存一组随机外观参数，再由多个 SDF 部件组合。
- Bezier 曲线采样成线段距离场，是画尾巴、绳子、须线的简单办法。
- 毛色斑纹不需要纹理，局部 SDF mask 就能生成 heart、spots 和 tabby stripes。
- `floor` 分格加 hash 可快速做无限角色阵列。

## 局限

- 画面受原设计参考影响，复用时要注意素材风格来源。
- SDF 部件按绘制顺序混色，不是真正分层矢量图系统。
- 随机种子依赖鼠标值参与 `FBMRandom`，交互状态会改变猫咪分布。
