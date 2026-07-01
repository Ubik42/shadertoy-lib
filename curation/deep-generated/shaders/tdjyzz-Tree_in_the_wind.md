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

