# 8.2 Gaussian Splat、点基重构与椭圆核

[返回教学手册目录](../说明.md)

所属阶段：08 纹理采样与屏幕空间处理

理解点/椭圆基元、协方差或轴向参数、排序近似和加权重构。

## 学习定位

### 要掌握的概念

- Gaussian Splat、点基重构与椭圆核
- 理解点/椭圆基元、协方差或轴向参数、排序近似和加权重构。

### 练习目标

- 在源码中定位“Gaussian Splat、点基重构与椭圆核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #261 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。 | [doc](../../../01-深读源文档/逐篇分析/dtSfDD-Gaussian_Splatting_3.md) |

### 横向比较顺序

- 外部媒体与紧凑数据解码：1 个。先读 #261 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。

本章学习目标：理解点/椭圆基元、协方差或轴向参数、排序近似和加权重构。

## 本章技术分布

- Shader 数量：1
- 难度范围：4-4
- 角色结构：参考 1
- 预览能力：完整可预览 1
- 整理质量：初次深读 1，二次复查 1，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 外部媒体与紧凑数据解码（1）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 本章目标仍然是：理解点/椭圆基元、协方差或轴向参数、排序近似和加权重构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #261 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo | 4 | 参考 | 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。；各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。；用时间控… |

## 案例详解

### #261 Gaussian Splatting 3 / 2D 各向异性 Gaussian splat 图像重构 demo

- 原站：https://www.shadertoy.com/view/dtSfDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/dtSfDD-Gaussian_Splatting_3.md)
- 学习位置：08 纹理采样与屏幕空间处理 / Gaussian Splat、点基重构与椭圆核
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

**做法拆解**

### 当前代码阅读 单 Image pass。开头的大型 uint data[] 保存 500 个 splat，每个 splat 用 2 个 uint、共 8 字节编码。第一个 uint 保存 width、height、angle、green；第二个保存 x、y、red-green、blue-green。clamp8 负责处理颜色差值的 under/overflow。 gaussian(p,c,r,a,anim) 先把像素坐标减去 splat 中心，动画阶段还会按中心坐标给一点余弦扰动；随后按 8 bit angle 旋转坐标，再除以宽高半径，返回 exp(-4*dot(p,p)) 的各向异性 gaussian 权重。 主函数把屏幕映射到 512x512 图像坐标。时间 t 控制 splat 出现顺序：base=max(0,500-125*t)，前几秒从少量 splat 逐渐补齐到 500 个；anim 在 t 接近 8 时触发扰动。循环从 base 到 499 解包每个 splat，把背景白色按 gaussian 权重 mix 到 splat 颜色。最后在图像外侧加黑边。 ### 教学拆解建议 - 标签建议：2D Gaussian splat、image fitting、bit packing、anisotropic kernel、progressive reveal、data-driven shader。 - 手册中需要明确写“非 3DGS”，避免用户按游戏捕获/模型重建方向误解。 - 可补充一张单个 splat 的解包字段表：center、radius、angle、color delta。 ### 学习拆解…

**独特亮点**

图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。；各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。；用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程。

**学习动作**

- 在源码中定位“Gaussian Splat、点基重构与椭圆核”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**边界与注意**

- 这是 2D image fitting，不包含 3D 相机、深度排序或现代 3DGS 的协方差投影。
- 500 splat 全量循环对 fragment shader 来说仍有固定成本，适合 demo 和压缩研究。
