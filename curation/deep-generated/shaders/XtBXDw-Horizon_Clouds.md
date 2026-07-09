# Horizon Clouds

```yaml
id: XtBXDw
name: Horizon Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/XtBXDw
local_folder: assets/love-top-1000/000156-XtBXDw-Horizon_Clouds
render_sample: artifacts/render-samples/XtBXDw-Horizon_Clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是地平线附近的体积云：蓝天、远处和头顶云团、明亮太阳透光，以及下方棋盘地面。云层比较蓬松，整体是 volumetric raymarching 学习示例。

## 代码理解

单 Image pass，但源码写成 GLSL/HLSL/C++ 多平台宏风格。开头参数控制云层：`COVERAGE=.50`、`THICKNESS=15`、`ABSORPTION=1.030725`、`WIND=vec3(0,0,-u_time*.2)`、`STEPS=25`。噪声可在 value/Worley/Perlin 间切换，当前启用 value/fbm 组合。

场景用解析几何确定 ray 区间。相机在 `(0,1,0)` 看向 `(0,1.6,-1)`，地面是 y=0 平面，云层被看作一个大气球壳：`sphere_t atmosphere = (0,-450,0), radius=500`。`render_clouds` 先与 atmosphere sphere 求交，取命中点作为云层起点，再按 `THICKNESS/STEPS` 进行固定步长 march。

`density(pos, offset, t)` 将位置缩放到噪声域 `pos*.0212242 + WIND`，用 `get_noise` 的 fbm 输出作为密度。coverage 通过 `smoothstep(cov,cov+.05,dens)` 截断低密度区域。每步用 Beer-Lambert `T_i=exp(-ABSORPTION*dens*march_step)` 更新透射率 T，并按密度累积颜色和 alpha。

光照有两种模式：`SIMULATE_LIGHT` 会沿 `SUN_DIR` 再 march 8 步估算透光；当前启用 `FAKE_LIGHT`，直接用 `(exp(h)/1.75)` 根据层内高度增加亮度。天空颜色由 `render_sky_color` 混合蓝天和太阳高光。若 ray 命中地面则显示 checkerboard，否则混合 sky 与 `cld.rgb/cld.a`。

## 重写简介

一个地平线体积云 raymarch shader。它把云层放在大气球面附近，用 fbm 噪声和 coverage 得到密度，沿视线固定步长累积 Beer-Lambert 透射、alpha 和假光照，再与蓝天太阳背景混合。

## 可复用技巧

- 用大球面限定云层入口，适合地平线视角的低空/远景云。
- coverage 可通过 smoothstep 截断噪声，快速控制云量。
- 固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。
- 假光照按层内高度增强，成本远低于每步二级 shadow march。

## 局限

- 当前只启用 fake light，真实太阳穿透被编译开关关闭。
- 只有 25 个主步，云层细节依赖噪声和后续混合掩盖。
- 多平台宏让源码较长，核心云算法反而埋得较深。

## 二次复查记录

这条应放进“地平线体积云：大气球交、coverage 密度与 Beer-Lambert 累积”章节。它不是全空间无界云，而是先把云层绑定到一个大气球壳附近：`intersect_sphere` 求 ray 与 `atmosphere` 的入口，`render_clouds` 从命中点开始按 `THICKNESS/STEPS` 做固定步长 march。

`density` 把世界位置缩放到噪声域，叠加 `WIND` 后调用 `get_noise`，再用 `smoothstep(cov,cov+.05,dens)` 按 `COVERAGE` 截断低密度区域。每步用 `T_i=exp(-ABSORPTION*dens*march_step)` 更新透射率，累积云色和 alpha；这条链路是体积云基础模板。

当前启用的是 `FAKE_LIGHT`，按层内高度指数增强亮度；`SIMULATE_LIGHT` 的二级光线采样被关闭。手册中应明确它是地平线视角的低成本云教程，优点是结构清楚、步数少，缺点是光照不是物理透射。

## 后续复查重点

- 标签建议：horizon clouds、volume raymarch、atmosphere sphere、coverage、Beer-Lambert、fake light。
- 手册中建议把 `sphere entry -> density -> T_i -> color/alpha` 画成体积云流程。
- 可与基础 `Volume raycasting` 对比：本条多了云层边界和天空/地面混合。

## 质量审计记录

审计结论：这是一个地平线体积云教程案例，源码没有明确统一许可证。它的核心是大气球入口、coverage 噪声密度、Beer-Lambert 透射和天空/地面合成。

教学拆解应按 `sphere entry -> fixed step -> density -> T_i -> color/alpha` 组织：`intersect_sphere` 给云层起点，`density` 用噪声和 `COVERAGE` 截断低密度，主 march 用 `exp(-ABSORPTION*dens*step)` 更新透射率。当前启用 `FAKE_LIGHT`，按层内高度增强亮度，二级 light march 被关闭。

质量边界：25 主步和 fake light 是低成本教学设置，不是物理云散射。手册中应与基础 Volume raycasting 对比，说明它额外加入了云层边界和场景合成。
