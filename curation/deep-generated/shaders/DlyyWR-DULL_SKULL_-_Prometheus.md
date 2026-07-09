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

历史本地截图几乎全白，左上只有一个很小的异常标记，和源码描述的骷髅/骨架场景不一致。该 shader 依赖 cubemap；当前索引层能识别 cubemap 输入，但旧截图仍不可用，因此按源码整理并需要重渲染验证。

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

- 历史本地截图不可用，无法验证最终金色反射外观；当前需要重跑 cubemap 路径。
- `map` 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 preview limited 和 volumetric/fog/scattering 主题；实际输入是 cubemap，静态 capability 为 `complete`。
- Pass / 输入：Common + Image。Image 的 `iChannel0` 是 cubemap，用于 `SHADE==4` 的 golden reflection；没有 video、sound、volume 或 mesh/model 资源。
- 源码确认：`map()` 用 capsule、ellipsoid、rounded box、hollow sphere、polar repetition 和 `sMin/sMax` 手工雕刻脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌和牙齿；`RotSin()` 驱动颈部、手臂、手指和下颌微动画；`March()` 64 步；`CalcNormal/CalcAO/CalcSoftshadow` 是 iq 风格辅助。
- 当前预览判断：全白更像 cubemap 路径、gamma/fog 或 shader 初始化问题，不像 SDF 本体完全缺失。排查应先把 `SHADE` 临时切到 diffuse/normal 分支确认 geometry。
- 后续动作：重渲染时导出 `SHADE==0/1/4` 三个分支对比；知识库可拆“SDF skull sculpting checklist”“animated CSG character”“cubemap golden reflection material”。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC SDF character sculpting / animated CSG skeleton / cubemap golden reflection material。它是复杂角色雕刻案例，当前预览受 cubemap/渲染链路限制，不能按白屏判失败。

教学手册中建议按雕刻清单讲：Common 提供基础 primitive 和 smooth boolean，Image 的 `map` 用 ellipsoid、capsule、rounded box、hollow sphere、capped torus、polar repetition 逐段雕刻脊柱、手臂、手指、颅骨、眼窝、鼻孔、上下颌和牙齿；`RotSin` 给颈部、手臂、手指、下颌加微动画。渲染上应记录当前 `SHADE==4`，其核心是 cubemap 反射、gold material、specular、AO、Fresnel 和 fog。

质量边界：源码标注 CC BY-NC 4.0，非商业署名条件；依赖 cubemap 输入。旧截图全白时，排查顺序应先切 `SHADE==0/1` 确认几何与法线，再看 cubemap/gamma/fog；不要把 preview-limited 写成“骷髅源码不可用”。
