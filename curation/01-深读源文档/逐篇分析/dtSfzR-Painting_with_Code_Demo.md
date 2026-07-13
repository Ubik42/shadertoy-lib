# Painting with Code Demo

```yaml
id: dtSfzR
name: Painting with Code Demo
author: ircss
source_url: https://www.shadertoy.com/view/dtSfzR
local_folder: assets/love-top-1000/000176-dtSfzR-Painting_with_Code_Demo
render_sample: artifacts/render-samples/dtSfzR-Painting_with_Code_Demo.png
deep_status: reviewed_visual_and_code
```

## 简介

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

## 视觉理解

截图是一张程序绘制的向日葵风景：前景是密集花田，中景有蓝绿色山峦，远处是蓝天白云和雪山。画面不是 raymarch，而是分层 2D 绘画函数叠加出来的扁平插画。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理用于给天空、山、花和田地添加纸面/噪声质感。代码像演示课件，前半部分定义绘画 primitive：线段、半向量 stroke、茎叶、花瓣、向日葵、云层、山脉和花田。

`DrawSunFlower` 先画茎和两片叶，再把局部坐标转成极坐标，用 `DrawPetals` 画两层花瓣，最后用几个半径 smoothstep 混出花盘颜色。`DrawSunFlowerField` 对横向 UV 做 fract/floor repetition，用 seed 随机偏移和缩放每朵花。`mainImage` 从 sky gradient 开始，叠加多层云、多层三角波山脉、field base color，再以不同 tiling 和 offset 调用多次 `DrawSunFlowerField`，形成从远到近的花田密度。

### 教学拆解建议

- 标签建议：2D 程序绘画、分层插画、极坐标花瓣、重复花田、三角波山脉、噪声纸感。
- 手册中应把它放在 raymarch 之外，作为 shader 绘画路径的完整样本。
- 可与 SDF 2D 图形区分：本条更像 painterly compositing pipeline。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。

学习说明：

一个纯 2D 程序绘画 demo。它把插画拆成天空、云、山、田地和多层向日葵 field，用线段、极坐标花瓣、三角波山脉、重复格和噪声纹理逐层叠色，展示如何不用几何/模型也能写出完整风景图。

学习要点：
- 程序绘画适合按画面层级组织函数，而不是按物理对象组织。
- 花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。
- 远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。
- 外部噪声纹理少量混入每一层，可以统一画面质感。
- 这类 shader 的主线是 painterly compositing pipeline：从天空到前景逐层覆盖，而不是相机射线和材质光照。

练习方向：
- 第一阶段搭画布式流程。sky gradient、云层、远山、田地底色、花田、中景和前景按顺序叠加，每一层都保留 alpha/遮罩调试输出，理解它和 raymarch 场景不同的绘画顺序。
- 第二阶段制作天空和远山。用渐变、噪声纸感、拼接正弦云形和 triangular wave 山脉建立背景，先不画花田，检查画面色调和深度分层是否成立。
- 第三阶段写单朵向日葵。茎叶用 stroke 或胶囊距离，花头转极坐标，花瓣按角度重复，花盘用半径 `smoothstep`，先在画面中央把单朵花画到可控。
- 第四阶段写 `DrawSunFlowerField`。用 `floor/fract` repetition 生成格子，用 seed 控制每朵花的位置、缩放、朝向、花瓣数量和叶片偏移，让规则网格看起来像自然分布。
- 第五阶段叠远近花田。用多组 tiling、offset、scale 从远到近叠 6-9 层花田，逐层降低细节和饱和度，记录遮挡顺序如何制造景深、密度和大片花海的视觉规模。
- 第六阶段统一绘画质感。把同一张噪声纹理少量混进天空、山、田地和花瓣边缘，做纸张颗粒和手绘抖动；对照纯几何平涂版，分析绘画感来自颜色分层、噪声和边缘软化。
- 第七阶段写学习定位。把它归为 procedural 2D illustration / painterly compositing pipeline，不适合用来学习可旋转 3D 场景、真实植物建模或真实光照。

### 学习拆解与前端展示补充

- 增加 painterly-layer stack。按 sky gradient、cloud layers、mountain layers、field base、far/mid/near sunflower fields、foreground texture 输出每层 alpha 和合成结果。
- 做 sunflower-local construction panel。拆出 stem stroke、leaf vectors、polar petal repetition、flower disk radial bands、seed noise 和单朵花最终色。
- 建 field-repetition debugger。显示 `floor/fract` cell、seed offset、scale、tiling、row depth、遮挡顺序和多层花田密度变化。
- 做 paper-texture unifier。对比无纹理、只天空加纹理、所有层少量加纹理三版，说明颗粒感如何统一插画。
- 前端展示建议：提供 layer-by-layer scrubber、single-flower polar diagram、field tiling overlay、noise texture dependency badge、foreground/background toggles、painterly-vs-raymarch note、license-unknown badge 和“2D 画布式程序插画非 3D 场景/真实植物建模”提示。

## 其他信息

### 可复用技巧

- 程序绘画适合按画面层级组织函数，而不是按物理对象组织。
- 花朵这种径向结构可先转极坐标，再在角度方向重复花瓣。
- 远近花田用多组 tiling/offset/scale 叠加，比单层重复自然。
- 外部噪声纹理少量混入每一层，可以统一画面质感。

### 局限

- 构图固定，主要服务演示和插画，不适合自由相机。
- 函数名清晰但参数很多，艺术调参仍然是手工过程。
- 依赖纹理输入提供颗粒感；缺失纹理时画面会更平。

### 二次复查记录

这条应放进“2D 程序绘画与分层插画”章节。它完全绕开 raymarch 和 3D 几何，用绘画函数组织画面：天空渐变、云层、四层山、田地底色、九层向日葵 field。手册中适合用它提醒学习者，shader 不一定都要从光线和空间开始，也可以像画布一样从背景到前景逐层覆盖。

向日葵的局部结构很完整。`DrawSunFlower` 先用向量 stroke 画茎和叶，再把花头转成极坐标，`DrawPetals` 在角度方向用 `fract/floor` 重复花瓣，最后用多个半径 smoothstep 混出花盘。每朵花的 seed 影响叶片方向、花瓣偏移和内部噪声，所以重复 field 不会像直接复制贴图。

景深感来自多层 tiling 和 offset。`DrawSunFlowerField` 被调用多次，远处使用更高 tiling、更小 flower repetition，近处逐渐变成低 tiling 大花；山脉用 concatenated triangular waves 和不同移动速度做出视差层；云和纸面颗粒来自同一张噪声纹理，统一画面质感。这是很好的“程序插画不是一个公式，而是一套分层绘制系统”的案例。

### 质量审计记录

审计结论：这篇应归入 procedural 2D illustration / painterly compositing pipeline。它的技术主线是画布式分层绘制，不是 raymarch、SDF 场景或真实植物建模。

教学手册中建议把它拆成“背景到前景”的绘画系统：sky gradient 和噪声纸感打底，`DrawCloudLayer` 用拼接正弦云形覆盖天空，`DrawMountain` 用 concatenated triangular waves 形成多层山脉，field base color 先铺远近色块，随后 9 次 `DrawSunFlowerField` 以不同 tiling/offset/速度叠出花田。局部花朵则由 `DrawSunFlower` 管理茎叶、极坐标花瓣和花盘层次。

质量边界：依赖一张噪声纹理；源码未见明确许可证，但 `shader.json` 提供了作者的 presentation/blog 来源。它适合教学程序插画的组织方式和重复层次，不适合学习可旋转 3D 场景、真实光照或通用植物资产生成。
