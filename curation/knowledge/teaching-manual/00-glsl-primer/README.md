# 0. GLSL 零基础前置课

[返回教学手册目录](../README.md)

这组文档是手写前置课，不从 1000 个 shader 自动生成。它服务真正 0 基础的读者：先建立 fragment shader 的心智模型，再进入坐标、颜色、形状、纹理、输入和调试。

读完这组文档后，再进入自动生成的 6 阶段教学手册：

1. [每个像素都在独立算什么](01-fragment-mental-model.md)
2. [GLSL 类型、函数和 swizzle](02-types-functions-swizzle.md)
3. [坐标、颜色和时间](03-coordinates-color.md)
4. [形状、mask 和抗锯齿](04-shaping-masks-aa.md)
5. [纹理、音频、鼠标和键盘输入](05-texture-inputs.md)
6. [读代码、调试和拆 pass](06-debugging-reading.md)

## 推荐配套案例

| 主题 | 先看案例 | 深入案例 |
|---|---|---|
| 坐标和第一张 shader | `Shader Art Coding Introduction` | `GLSL 2D Tutorials` |
| 调色 | `Palettes` | `Will it blend`、`Smooth HSV` |
| 形状和 mask | `GLSL 2D Tutorials` | `Smoothsteps` |
| 输入 | `Input - Sound` | `Basic Color Picker` |
| Raymarching 入门 | `RayMarching starting point` | `HOWTO: Ray Marching` |

## 学习方式

每一章都按这个顺序读：

1. 先理解这章解决的问题。
2. 复制最小代码片段，在前端或 Shadertoy 中改一个参数。
3. 打开对应案例，找 `mainImage`、坐标转换、颜色输出和输入采样。
4. 用颜色显示一个中间变量，确认自己真的读懂了数据流。

## 与 1000 shader 手册的关系

这组文档解释“怎么看懂 shader”。后面的 1000 shader 教学手册解释“各种效果是怎么组合出来的”。不要跳过前置课直接背复杂案例，否则会把很多公式当成黑盒。
