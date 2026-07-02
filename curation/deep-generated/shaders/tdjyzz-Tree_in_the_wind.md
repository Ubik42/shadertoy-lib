# Tree in the wind

```yaml
id: tdjyzz
name: Tree in the wind
author: Maurogik
source_url: https://www.shadertoy.com/view/tdjyzz
local_folder: assets/love-top-1000/000378-tdjyzz-Tree_in_the_wind
render_sample: artifacts/render-samples/tdjyzz-Tree_in_the_wind.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图能看到树干、绿色树冠和飘落叶片，但天空和地面呈现异常强烈的红黄饱和色。渲染日志出现 `textureLod` 相关编译错误，因此当前截图只能确认大体构图，不能当作最终色彩判断。

## 代码理解

这是没有模型数据的多 pass 程序树场景。Common 里定义树、叶片、地面和材质逻辑；Buffer A 从太阳方向 march shadow map；Buffer B 渲染主场景并做 TAA；Image pass 做 tonemap、vignette 和 dither。

`fTreeSDF` 先用包围球提前剔除，再用分支函数和风向构造树干/树枝距离场。`fCanopy` 在枝条附近重复放置 maple leaf 形状，`fFallenLeaves` 则在地面生成落叶集合。它不是把山地、树木拆成传统 mesh pass，而是把树干、树冠、落叶和地面都写成程序距离/材质查询，再在主 pass 里统一 march 与光照。

`computeFinalLighting` 根据材质区分叶、树皮、地面等，叠加太阳、阴影、环境和大气。场景有风、落叶和完整昼夜循环，树冠和叶片位置随时间变化。

## 重写简介

一个全程序的风中树场景。它不使用外部模型，而是在距离场中构造树干、枝条、枫叶树冠、飘落叶片和地面，再用阴影 pass、主场景 pass、TAA 和后处理表现一棵随风摆动、昼夜变化中的树。

## 可复用技巧

- 复杂植物也可以由层级 SDF 与重复叶片组合，不一定依赖 mesh。
- 树冠可只在枝条附近生成叶片密度，减少无效空间查询。
- 阴影独立 pass + 主 pass TAA，是复杂程序场景提高稳定性的常用结构。

## 局限

- 当前本地截图色彩异常，需要修正 `textureLod` 兼容后复核。
- 植物形态是程序近似，缺少真实树种拓扑或物理枝叶模拟。
- 代码体量大，后续值得单独拆“程序树 SDF”和“落叶/昼夜系统”文档。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；Image pass 依赖 `musicstream`，Buffer B 依赖 `volume`，本地样本还不能完整代表原作。
- Pass / 状态结构：Common 负责程序树、叶片、地形、天空和光照基础函数；Buffer A 从太阳方向生成 shadow map；Buffer B 做主 raymarch、云雾、TAA 与昼夜循环；Image 做最终 tonemap、暗角和抖动。
- 资源判断：没有外部模型资源，视觉主体来自 `fTreeSDF`、`fCanopy`、`fFallenLeaves` 等程序几何；外部依赖主要是噪声纹理、volume 噪声和自然声 `musicstream`。
- 当前预览问题：本地截图已有树形轮廓，但红黄过饱和和 `textureLod` / LOD 兼容问题仍会污染色彩判断。
- 后续排查动作：优先修正 renderer 的 `textureLod` 与 volume 采样路径，再按日间、黄昏、夜间各取样一帧，单独拆出程序树 SDF、阴影图和风/落叶系统。
