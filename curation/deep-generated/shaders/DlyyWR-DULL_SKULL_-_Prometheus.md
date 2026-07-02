# DULL SKULL - Prometheus

```yaml
id: DlyyWR
name: DULL SKULL - Prometheus
author: Katur
source_url: https://www.shadertoy.com/view/DlyyWR
local_folder: assets/love-top-1000/000180-DlyyWR-DULL_SKULL_-_Prometheus
render_sample: artifacts/render-samples/DlyyWR-DULL_SKULL_-_Prometheus.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图几乎全白，左上只有一个很小的异常标记，和源码描述的骷髅/骨架场景不一致。该 shader 依赖 cubemap，当前本地预览可视结果受限，因此按源码整理。

## 代码理解

Common 收集基础 SDF：smooth min/max、sphere、ellipsoid、rounded box、capsule、hollow sphere、capped torus、polar repetition 和旋转工具。Image 的 `map` 是主体，手工雕刻上半身、手臂、手指、颅骨、颧骨、眼窝、鼻孔、上下颌、牙齿等结构。它大量使用 `sMin`/`sMax` 做 CSG 软融合/切割，用 `RotSin` 随时间给颈部、手臂、手指和下颌加入微动画。

渲染部分是常规 sphere tracing：`March` 最多 64 步，`CalcNormal` 用四面体采样减少 `map` 内联压力，`CalcAO` 与 `CalcSoftshadow` 来自 iq 风格。`SHADE` 宏提供多个风格；当前 `SHADE == 4` 是 golden reflection，命中后用 cubemap 反射、specular、AO、fresnel 和 fog 组合出金属骷髅材质。

## 重写简介

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。

## 可复用技巧

- 复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。
- 手指、牙齿等重复细节适合写成小函数并配合 polar repetition。
- 四面体法线采样能减少复杂 `map` 的调用次数。
- 多风格 shader 可用 `SHADE` 宏保留材质实验路径，文档里记录当前启用分支。

## 局限

- 当前本地截图不可用，无法验证最终金色反射外观。
- `map` 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。
