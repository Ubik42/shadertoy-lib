# Paper-cut Light Box

```yaml
id: tsfGW4
name: Paper-cut Light Box
author: morimea
source_url: https://www.shadertoy.com/view/tsfGW4
local_folder: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box
thumbnail: assets/love-top-1000/000116-tsfGW4-Paper-cut_Light_Box/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_papercut_lightbox
```

## 简介

多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通过 ray-parallelogram intersection、alpha 混合和暖色光照得到有视差的纸雕森林。

## 视觉理解

缩略图是一个纸雕灯箱式森林场景：前景有深色盒体边框和树干剪影，中景由多层草丛、树枝、灌木和镂空边框叠出纵深，远景是暖橙色夕光、星点和弯月。它的空间感来自一张张纸片在深度方向上的分层，而不是传统地形或真实 3D 森林。

画面最值得学习的是“二维剪纸 mask 如何被放进三维盒子里”。每一层纸片本身是 2D alpha 图案，但 Image pass 会把它们作为一组相隔固定距离的 parallelogram plane 去做 ray intersection，因此移动视角时有真实的 parallax。

## 代码理解与教学拆解

### 当前代码阅读

这是一个多 buffer 的纸雕场景工程。作者说明把原本可放在单 shader 的所有 layer 拆到三个 Buffer B/C/D，是为了在 ANGLE 上更快编译。Buffer A 又单独缓存树形图案，因为树生成函数很慢。

Pass 结构可以这样读：

- Buffer A：生成五棵可复用的程序树 mask。它使用非递归 stack 模拟分支生长，`Tree`、`AddBranch`、`DrawSegment`、`LineTaper` 负责把 trunk/branch 画成灰度图。最后一个像素作为分辨率/重绘哨兵，避免每帧重新生成昂贵树图。
- Buffer B：生成 layer 1-4。每层都是边框、草、地平线和树 mask 的组合，`main_c` 把多个 layer mask 按 `uvec3` 打包进 RGBA。
- Buffer C：生成 layer 5-8，继续用树图、草和边框构成更深的剪纸层。
- Buffer D：生成 layer 9-12，包含更远处的草、树、弯月和 blue-noise 细节。它也处理 blue-noise 缺失时的哨兵值。
- Image：搭建 3D 灯箱。`ParallelogramIntersect` 对盒体侧壁、上下壁、后板和 12 个纸片平面求交；`calcColortx` 根据 layer index 从 B/C/D 解包对应 mask，把 alpha 和暖色光照混合；`calcFinalColor` 用一个点光/方向项给相交结果做简单明暗。

数据打包是这个 shader 的工程重点。因为 12 个 layer mask 太多，B/C/D 各把多个 mask 乘以 98 后用 `encodeval` 塞进 RGBA；Image 中 `decodeval` 再按 `i*3+j` 取回某一层的 alpha。这样前端只需要采样三个 buffer，就能恢复 12 张纸片。

### 教学拆解

建议按三层读：

1. 先读 Buffer A：理解慢速程序树为什么要缓存，以及如何用 stack 在 GLSL 中替代递归生成枝干。
2. 再读 B/C/D 的 `layer1..layer12`：每层只是 2D mask，靠 `bborders`、草函数、树纹理、月亮和噪声组合成剪纸图案。
3. 最后读 Image：真正的三维感在这里产生。12 张 mask 被放在不同 x/depth 位置的平面上，camera ray 命中哪张纸，就从对应 buffer 解包 alpha 和颜色。

这个案例适合讲“视觉上像 3D，结构上其实是 2.5D”。它不需要复杂体积或 mesh，只要平面层次、遮挡顺序和视角变化，就能做出灯箱式空间。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

多层纸雕灯箱森林的 shader 工程案例。它先在 Buffer A 缓存程序树，再在 Buffer B/C/D 生成并打包 12 层剪纸 mask，最后在 Image pass 中把这些 mask 作为一组相隔固定深度的平面放进盒体，通过 ray-parallelogram intersection、alpha 混合和暖色光照得到有视差的纸雕森林。

学习要点：
- 昂贵但静态的程序图案可以单独放进缓存 buffer，并用哨兵像素控制是否重绘。
- 多个二值/灰度 layer 可以量化后打包进 RGBA，减少 pass 输入数量。
- 纸雕、皮影、舞台布景这类效果可以用多张 alpha plane 做真实视差，比单张后处理图更有空间感。
- 将 layer index 映射到不同 buffer/通道时，最好保留清晰的数据布局注释，否则后期很难维护。

练习方向：
- 先实现 Buffer A 的五棵程序树缓存，用 stack 替代递归生成枝干，并用哨兵像素控制是否重绘。昂贵但静态的剪纸树不应每帧重算，缓存和哨兵能把程序图案变成可复用资产层。
- 在 Buffer B/C/D 中各做 4 层剪纸 mask，分别组合边框、草、树、月亮和 blue-noise 细节。每层都是纸片 mask，内容可以复杂，但最终要能打包成有限通道供 Image pass 使用。
- 实现 `encodeval/decodeval`，把 12 层二值/灰度 layer 量化打包进 RGBA，并写清 layer index 到 buffer/channel 的映射。多层纸片工程最容易在索引和通道映射上出错，文档必须保留清晰布局表。
- Image pass 用 `ParallelogramIntersect` 把 12 张 alpha plane 放进盒体，调试每层纸片的深度、alpha 和暖色光照。纸雕灯箱的空间感来自真实分离的 alpha planes，而不是单张图片后期。
- 移动相机观察纸片视差和侧视角露馅程度，记录它作为 2.5D 灯箱而非真实树林的适用边界。它适合固定或小幅视角的舞台/灯箱效果，不适合自由穿行森林。
- 做层数和打包精度对照。比较 4、8、12 层，以及 1 bit、4 bit、8 bit mask 的视觉差异。层越多视差越丰富，但 buffer/channel 映射和采样成本也会上升。
- 分离光照包装。先只显示白色 alpha plane，再加入暖色背光、边框遮挡、暗角和纸张颜色。这样能看清灯箱空间来自分层，温暖质感来自光照和调色。
- 保留 CC BY-NC-SA 授权和多 buffer 初始化说明。文档中要把它归为 2.5D 纸片空间工程，而不是 3D 森林、体积雾或普通后处理。

## 其他信息

### 可复用技巧

- 昂贵但静态的程序图案可以单独放进缓存 buffer，并用哨兵像素控制是否重绘。
- 多个二值/灰度 layer 可以量化后打包进 RGBA，减少 pass 输入数量。
- 纸雕、皮影、舞台布景这类效果可以用多张 alpha plane 做真实视差，比单张后处理图更有空间感。
- 将 layer index 映射到不同 buffer/通道时，最好保留清晰的数据布局注释，否则后期很难维护。
- 风格化场景不一定需要真实物理光照，暖色渐变、层级 alpha 和少量点光就能表达灯箱质感。

### 局限

- 授权注释包含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；作为学习资料可索引，商业复用需谨慎。
- 几何本质是平面层，不是可绕行的真实树林；侧面视角过大时会暴露 2.5D 结构。
- B/C/D 中有大量近似复制的 layer 函数，适合演示但不适合作为长期维护的工程写法。
- 本地渲染需要正确支持多 buffer 历史、nearest/linear sampler、打包解包和默认鼠标轨迹，否则可能看到缓存未初始化或层缺失。
- 颜色和阴影是风格化近似，没有真实全局光照、半透明纸张散射或体积尘雾。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 95；这是风格化/纸雕/2.5D 分层空间的高价值样本，能补足“非真实感场景构成”章节。
- 视觉复查：缩略图为木质/黑色盒体中的森林剪影、草层、月亮和暖橙背景光；主轴是多层纸片视差，不是普通地形。
- Pass / 状态结构：Buffer A 缓存五棵程序树；Buffer B 打包 layer 1-4；Buffer C 打包 layer 5-8；Buffer D 打包 layer 9-12 与月亮/blue-noise；Image 解包 layer alpha 并把它们作为 12 个 parallelogram plane 渲染。
- 源码关键点：`Tree`、`AddBranch`、`layer1..layer12`、`encodeval/decodeval`、`calcColortx`、`ParallelogramIntersectMin`、`minDist` 是阅读主轴。
- 资源判断：没有模型资源；几何是盒体和纸片平面。外部纹理用于木纹/噪声辅助，树和草主要程序生成。
- 后续可扩展笔记：拆成“paper-cut layer packing”“2.5D alpha plane parallax”“GLSL stack tree generation”“buffer sentinel caching”四个技术卡。

### 质量审计记录

- 分类确认：应归入风格化/2.5D 分层空间/纸雕灯箱章节。它不是 3D 森林或地形，而是多张 alpha plane 在盒体中形成视差。
- 技术可信度：已有分析准确覆盖 Buffer A 树缓存、B/C/D layer 打包、encode/decode、Image parallelogram intersection、12 层纸片和 CC BY-NC-SA 授权。需要保留本地多 buffer 初始化验证需求。
- 学习价值：适合讲“视觉 3D 不一定等于真实 3D mesh”。读者能学到缓存昂贵图案、打包 layer、alpha plane 视差和风格化灯箱光照。
- 对照关系：可与 Haunted Forest、Windows 95、2D parallax、体积森林和舞台布景案例对照；本例代表 2.5D 纸片空间工程。
