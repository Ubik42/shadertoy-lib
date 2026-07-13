# Bokeh blur

```yaml
id: ldf3RN
name: Bokeh blur
author: Kabuto
source_url: https://www.shadertoy.com/view/ldf3RN
local_folder: assets/love-top-1000/000194-ldf3RN-Bokeh_blur
render_sample: artifacts/render-samples/ldf3RN-Bokeh_blur.png
deep_status: reviewed_visual_and_code
```

## 简介

一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。

## 视觉理解

截图显示几块立方体漂浮在纯蓝背景上，前景立方体清晰，后方立方体被大范围虚化成柔和色块。它不是普通全屏高斯模糊，而是模拟焦平面：不同深度的物体有不同散焦程度，且边缘和角点仍能保持立方体轮廓。

## 代码理解与教学拆解

### 当前代码阅读

作者描述点明方法：每个 cube face 分别模糊，边和角单独处理。代码中的 `bokehsquare`、`bokehtria`、`cap`、`handleCorner`、`project` 说明它把立方体投影成屏幕空间面片、边和角，再对这些几何元素做解析 bokeh，而不是先渲染深度图再后处理。

这种方法适合教学“几何感知的景深”：对多边形整体模糊会产生很多 corner case，所以把 face/edge/corner 拆开更可控。

### 教学拆解建议

- 标签建议：解析 bokeh、几何景深、projected polygon、面/边/角积分、鼠标焦平面、非后处理 DOF。
- 教学中应说明这是算法实验，不是通用游戏 DOF 管线。
- 可与 screen-space DOF、circle of confusion、Rolling hills 草场模糊半径互相对照。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：相机射线与解析几何求交。难度 4，定位：进阶样本。

学习说明：

一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。

学习要点：
- 这篇不是 depth buffer 后处理，而是直接计算散焦圆盘与投影多边形的覆盖贡献。
- `project` 先把立方体角点投到屏幕，主函数再按可见面调用 `bokehsquare` 处理每个 cube face。
- `cap/cap1/ebok/handleCorner` 是面积积分工具链，专门处理面、边、角在 bokeh 半径下的边界情况。
- 焦平面由鼠标控制，`scale` 近似表示相对焦平面的散焦半径，因此同一几何会随深度变清晰或模糊。
- 它适合少量规则几何和算法教学；复杂网格需要元素筛选、遮挡排序和透明混合，不能当作通用 DOF 管线。

练习方向：
- 第一阶段只做几何投影。把一个 cube 的 8 个角点通过 `project` 投到屏幕，绘制清晰的三个可见面，并显示面法线、深度和可见面选择结果。只有投影坐标和面选择稳定后，才进入散焦积分。
- 第二阶段实现最小覆盖面积。先对一个三角形或四边形计算“像素散焦圆盘与投影多边形的覆盖贡献”，分别调试面内部、边界、角点三类情况。把 `cap/cap1/ebok/handleCorner` 的中间量画出来，避免 bokeh 半径增大时边缘破洞。
- 第三阶段加入焦平面。用鼠标或参数控制 focus，按几何深度计算散焦半径，测试物体从焦前、焦中到焦后的连续变化。特别观察过焦点时半径符号、alpha 和颜色是否稳定，不要出现突然翻转或闪烁。
- 第四阶段扩展到多个 cube。让不同深度的 cube 参与遮挡和 alpha 混合，记录前景清晰、背景虚化、前景虚化遮挡背景三种情况。这个阶段要重点观察解析方法在物体边界上的优势，以及排序错误时的破绽。
- 第五阶段和 screen-space DOF 对照。用同一组 cube 渲染 depth-buffer blur 版本，比较遮挡边缘、背景污染、性能成本和可控性。结论要写清：解析几何 bokeh 对少量规则元素很漂亮，但元素数量增长后成本和排序会变成主要问题。
- 第六阶段整理算法边界。把它归为“几何感知景深实验”：适合投影多边形、规则几何、算法教学和特殊风格化效果，不适合作为通用游戏 DOF 管线。复杂网格需要元素筛选、深度排序、透明合成和更完整的可见性处理。
- 增加 projected polygon inspector。显示 cube 8 个角点、可见面、屏幕投影四边形、面法线、深度和当前焦平面距离。
- 做 bokeh 覆盖面积 debugger。分别展示像素圆盘与面内部、边、角的贡献，展开 `cap/cap1/ebok/handleCorner` 的中间量，解释为什么角点需要单独处理。
- 建焦平面连续性测试。拖动 focus 时显示散焦半径、alpha、颜色和排序状态，检查穿过焦点时是否出现翻转或闪烁。
- 做解析 DOF / screen-space DOF 对照。同一组 cube 用两种方法渲染，重点标注遮挡边缘、背景污染、成本和通用性差异。
- 前端展示建议：提供 projected-cube viewer、bokeh-area integrator、focus-plane scrubber、analytic-vs-depth DOF compare、sort-order warning 和“少量规则几何专用”提示。

## 其他信息

### 可复用技巧

- 景深不一定只能从深度 buffer 做，可以对几何元素直接积分。
- 面、边、角拆开处理能减少多边形 bokeh 的边界问题。
- 鼠标控制焦平面适合验证散焦算法是否连续。
- 简单立方体场景是测试景深和 bokeh 的好基准。

### 局限

- 当前案例几何简单，推广到复杂网格会增加大量元素处理。
- 背景是纯色，不能完全验证真实场景里的遮挡和透明混合问题。
- 文档截图只记录一个焦距状态，交互焦平面变化还需要动图验证。

### 二次复查记录

这条应作为“解析几何 bokeh / 几何感知 DOF”的特殊案例。它不是先渲染 color/depth 再做屏幕空间模糊，而是直接计算一个散焦圆盘覆盖多边形时的面积贡献。`cap`、`cap1`、`ebok`、`handleCorner` 是面积积分工具，`bokehtria` 和 `bokehsquare` 则把三角形/四边形投影后的角点送进去，得到该像素的 bokeh 覆盖权重。

主函数把每个 cube 的 8 个角点通过 `project` 投到屏幕，再根据当前朝向选择可见三组面。`scale = 1/(1/(q.z+14)-1/(focus+14.1))` 近似表示相对焦平面的散焦半径，鼠标 y 改变焦点。每个可见面调用 `bokehsquare`，并用 `shade` 按面法线方向给颜色和 alpha。

教学价值在于它展示了后处理 DOF 之外的另一条路：如果场景几何简单，可以直接对几何元素积分，边和角的处理更可控，也避免深度 buffer blur 的部分遮挡问题。但推广到复杂网格会非常昂贵，需要先做元素筛选和遮挡排序。

### 质量审计记录

审计结论：这篇应归入 analytic polygon bokeh / geometry-aware depth of field / projected face-edge-corner integration。它不是基于 depth buffer 的后处理模糊，而是直接计算散焦圆盘和投影几何的覆盖贡献。

教学手册中建议把 `cap/cap1/ebok/handleCorner` 作为面积积分工具链讲：`project` 把立方体 8 个角点投到屏幕，主循环为每个 cube 选出三组可见面；焦平面由鼠标 y 决定，`scale = 1/(1/(q.z+14)-1/(focus+14.1))` 近似得到相对散焦半径；每个面用 `bokehsquare` 分别处理边和角的覆盖面积，再乘 `shade` 得到颜色和 alpha。这样背景 cube 会变成大面积柔和色块，而焦点附近 cube 仍保留清晰边界。

质量边界：源码未见明确许可证。这个方法适合少量规则几何和算法教学；复杂网格需要大量 polygon 筛选、遮挡排序和透明混合处理，不能直接替代通用游戏/影视 DOF 管线。
