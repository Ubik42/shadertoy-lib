# The sun, the sky and the clouds

```yaml
id: tdSXzD
name: The sun, the sky and the clouds
author: stilltravelling
source_url: https://www.shadertoy.com/view/tdSXzD
local_folder: assets/love-top-1000/000229-tdSXzD-The_sun_the_sky_and_the_clouds
render_sample: artifacts/render-samples/tdSXzD-The_sun_the_sky_and_the_clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是金黄色日落海天线。太阳低悬在云层中，水面有柔和倒影，天空从金橙过渡到浅灰蓝。整体更像可调太阳位置的天空实验，而不是有地形主体的场景。

## 代码理解

源码开头明确说是许多 shader 的 mash up，并列出 day/night sky、weather 等感谢来源。它把多套天空技术揉在一个 Image pass 里：`scatter`/`densities` 做球形大气和云密度积分，`getAtmosphericScattering` 是另一套基于屏幕空间的太阳/天空吸收模型，`aurora`、`stars` 和 `GetDrops` 分别处理夜间极光、星空和可选雨滴。

鼠标位置控制太阳。主函数根据视线是否看向地面决定是否反射/扰动方向，从而生成水面倒影。不同功能由宏和条件组合，白天时主要看到大气散射、云层和海面反射；夜晚或鼠标位置变化时会混入星空、极光等组件。

## 重写简介

一个天空现象混合实验 shader。它把大气散射、云层、太阳吸收、海面反射、星空、极光和雨滴效果放进同一套可鼠标调太阳位置的画面，用来探索一天中不同天空/云/水面光照状态。

## 可复用技巧

- 天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。
- 鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。
- 将星空、极光、雨滴做成可选模块，便于同一框架覆盖昼夜天气。
- 大量来源混合时，文档化出处比代码优雅更重要。

## 局限

- 源码中未看到统一明确许可声明，且作者说明它是多 shader mash up。
- 代码较杂，适合做效果集合参考，不适合作为单一干净架构模板。
- 分类时应标为 sky system / atmospheric scattering mashup / weather and reflection。

## 二次复查记录

The sun, the sky and the clouds 是“天空现象拼装实验”，作者自己也在注释里说是 messy hack，并列出 Day/Night sky、David Hoskins Weather、Edge of atmosphere、nimitz Aurora 等来源。教学价值不在代码架构优雅，而在看多种天空模块如何被放进同一个 Image pass：大气散射、云密度、太阳盘、星空、极光、水面反射和可选雨滴。

物理启发部分使用球形大气常量：`R0/Ra`、`Hr/Hm`、`bR/bM`、Mie 相函数参数 `g`。`densities` 按高度计算 Rayleigh/Mie 密度，并在 `mincloudheight` 到 `maxcloudheight` 的云层高度范围内调用 `cloud`，把 fBm 云噪声加进 Mie 项。`scatter` 沿视线走 `steps=16`，每个采样点再沿太阳方向走 `stepss=16`，用累计光学深度得到透射和散射颜色。和更干净的天空实现相比，这里的采样数较低、hack 较多，但结构仍可读。

风格模块很多：`aurora` 使用 nimitz 风格的 tri noise 层叠；`stars` 用 3D hash 在视线方向生成星点；`getAtmosphericScattering` 是另一套屏幕空间太阳吸收模型；`GetDrops` 是 David Hoskins 式雨滴折射偏移。宏 `ENABLE_RAIN` 默认为 0，`SIMPLE_SUN` 默认为 0，当前截图主要来自散射、云和反射，而不是所有模块同时启用。

水面倒影由视线方向判断完成：当 `D.y < -ts` 时求与相机高度水平面的交点，翻转 `D.y`，再用噪声扰动反射方向并把亮度 `att` 降到 0.6。这个做法没有海浪几何，但可以把天空/云层自然镜像到下半屏。鼠标控制太阳方向 `Ds`，因此它适合做“太阳位置如何联动天空、云和水面反射”的交互教材。整体许可未统一声明，mashup 来源应在教学书中保留。

## 后续复查重点

- 教学书中和 doski canady 对照：一个更像散射实验，一个是多天气天空系统 mashup。
- 可补“哪些宏默认关闭”的运行能力注释，防止前端误以为雨滴/极光一定显示。
- 前端标签建议补 sky-system-mashup、atmospheric-scattering、aurora-stars-rain-modules、water-reflection-hack。
## 质量审计记录

审计结论：这篇应归入 sky-system mashup / atmospheric scattering modules / reflection-weather playground。它的价值在于把多套天空技术拼到同一个可交互太阳位置框架里，而不是提供一份干净、单一来源的天空架构。

教学手册中建议明确默认运行状态：`ENABLE_RAIN=0`，`SIMPLE_SUN=0`，当前样张主要来自球形大气散射、Mie 云层、太阳盘和水平面反射；极光、星空、雨滴、另一套屏幕空间太阳吸收模型都在代码中，但不一定同时显性出现。`densities/scatter` 与 doski canady 同属 Rayleigh/Mie 结构，但这里采样数更低、模块更多、hack 更多，适合讲“效果拼装与参数实验”。

质量边界：源码未见统一许可证，注释中列出多个 mashup 来源。教学书应保留来源和宏开关说明，避免把它当作单作者、单体系、可直接工程化的天空系统。
