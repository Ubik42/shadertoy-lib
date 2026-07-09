# Giant Ventifacts Of Calientis V

```yaml
id: 7dGfWW
name: Giant Ventifacts Of Calientis V
author: msm01
source_url: https://www.shadertoy.com/view/7dGfWW
local_folder: assets/love-top-1000/000219-7dGfWW-Giant_Ventifacts_Of_Calientis_V
render_sample: artifacts/render-samples/7dGfWW-Giant_Ventifacts_Of_Calientis_V.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张科幻插画式外星沙漠：天空有多颗行星和强烈水平镜头光，地平线被斜坡和风蚀岩柱切开，前景有高速飞行器和小型车辆。它不是物理 3D raymarch 场景，更像用大量 2D 程序形状、纹理和时间偏移画出来的横向卷轴科幻画。

## 代码理解

作者在注释里写了完整的“Episode 457”科幻段落，还注明音乐 `A Defender Rises` by Skaven252，Creative Commons 3.0。代码主要是单 image pass 2D composition：`sdCircle` 画行星和月亮，`sdTriangle` 画飞船、车辆和轨迹，`metaDiamond` 画星点/闪光，`drawAtmoGradient` 做大气背景。

地形部分由 `fbm` 和 `GetMesaMaxHeight` 控制。`MesaLine` 生成风蚀岩柱高度，`SandLine` 生成沙丘轮廓，再采样多张纹理叠出岩层、沙面和垂直风化。`TimeVar` 推动屏幕波动、太阳遮罩、飞船位置、车辆尾迹和周期性滤镜。音乐流输入存在，但截图里主要验证的是视觉端。

## 重写简介

一幅程序化科幻沙漠插画。shader 用 2D SDF 圆和三角形画行星、飞船与车辆，用 fbm 和纹理层叠生成风蚀岩柱、沙丘、尾迹和大气光，并用时间变量把它做成带音乐语境的横向科幻场景。

## 可复用技巧

- 复杂科幻画面不一定要 3D，2D SDF 图层加纹理也能形成完整叙事场景。
- 给 shader 写故事背景有助于理解为什么要有行星、飞船、岩柱和周期滤镜。
- 地貌可拆成高度线、材质线、阴影线三层，而不是一次性写成大函数。

## 局限

- 依赖多张纹理和 musicstream；本地截图只验证视觉，未验证音乐同步。
- 代码注释提到音乐来源和 Creative Commons 3.0，使用时应单独核对音频授权。

## 二次复查记录

这篇适合放在“2D 程序场景绘画 / 叙事式 demoscene 插画”的章节。源码自己也说它更像 painting than coding，这个判断很准确：整幅图是把天空、星体、盐滩、风蚀岩、飞船、悬浮构筑物、车辆、镜头十字和 lens flare 一层层画出来。

基础工具很少，主要是 `sdCircle()`、`sdTriangle()`、`metaDiamond()`、`fbm()` 和纹理采样。行星/月亮由两个圆相减做 crescent；星光和推进器用 `metaDiamond()` 做 L1 距离型亮斑；飞船和 hovercraft 几乎全部由三角形拼出，上下两面用不同颜色模拟体积。

地貌是最值得教学的部分。`GetMesaMaxHeight()` 给每个 x 位置一个最大高度，`MesaLine` 用随时间平移的 fbm 得到风蚀岩柱顶部，`SandLine` 用多频 fbm 得到沙丘边界。后续颜色层再分别叠加垂直纹理、横向纹理、底部阴影、mesa 对沙地的投影和空气尘雾。

它的“空间感”不是透视 3D，而是遮挡顺序和局部坐标修正。悬浮 Moebius rock 通过 `p += vec2(mod(...),0)` 平移后画三角面，再平移回来；飞船和车辆也先移动/缩放局部坐标再画。镜头倾斜 `TiltX` 同时影响画面、星光 flare 和局部元素，从而保持整体镜头一致性。

手册中应强调它是非常好的“shader 插画分层”案例：先写世界观和构图，再用少量 SDF primitive 填充叙事物件。它不适合学习严肃物理渲染，但适合学习如何把多个程序小技法组织成完整画面。

## 后续复查重点

- 可补“天空 -> 地貌 -> 载具 -> 后处理”的图层顺序示意。
- 媒体缺失主要影响音乐语境，默认视觉可从源码结构学习。
- 前端源码重点跳转 `GetMesaMaxHeight()`、mesa/sand 段、ship triangle 段、lens flare 段。

## 质量审计记录

审计结论：这篇应归入 2D shader painting / narrative sci-fi composition / layered terrain illustration。它不是物理 3D 场景，而是一幅由 2D SDF primitive、纹理和时间位移拼成的科幻插画。

教学手册中建议按画面图层讲：注释中的 Episode 457 和 musicstream 给出叙事语境；`drawAtmoGradient` 画天空，`sdCircle`/圆相减画行星和 crescent，`metaDiamond` 画星光与推进器；`GetMesaMaxHeight`、`MesaLine`、`SandLine` 定义风蚀岩柱和沙丘边界；飞船、悬浮结构、车辆都由 `sdTriangle` 在局部坐标中分层混合。它适合讲“先构图再程序绘制”的 shader painting 方法。

质量边界：源码注释写有 Creative Commons 3.0 语境和音乐 `A Defender Rises` by Skaven252，metadata 有 musicstream；视觉核心不依赖音频输入。前端应把 musicstream 标为氛围/语境资源，不要把这篇归入音频驱动视觉。
