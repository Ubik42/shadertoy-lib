# Whack-A-Mole Pistons

```yaml
id: WtXcWB
name: Whack-A-Mole Pistons
author: blackle
source_url: https://www.shadertoy.com/view/WtXcWB
local_folder: assets/love-top-1000/000198-WtXcWB-Whack-A-Mole_Pistons
render_sample: artifacts/render-samples/WtXcWB-Whack-A-Mole_Pistons.png
deep_status: reviewed_code_preview_failed_cc0
```

## 简介

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。

## 视觉理解

历史本地截图是黑屏，渲染日志显示 `texture(...)` 重载不匹配。结合源码和输入结构看，它使用 volume/texture 通道；当前索引层已识别这些输入，但仍需重新跑实际渲染确认，所以这次旧截图不能代表原作效果。

## 代码理解与教学拆解

### 当前代码阅读

源码声明为 CC0 1.0。核心想法是“把 rhombic dodecahedron tessellation 做 2D 切片”，从而得到不同大小圆形孔洞和活塞阵列。`grid` 在 3D 中求当前 cell 和最近相邻 cell 的圆距离，同时返回 cell ID。`scene` 把二维位置扩成 `vec3(p.xy, ds1)`，其中 `ds1` 随空间缓慢变化，因此切片出来的圆大小不同。

每个 cell 用 hash 得到独立相位，`spring` 把正弦时间转成弹簧式弹出/回落高度。当前活塞的距离来自 `corner(crd, 0)`，地面孔洞来自 `gnd`，相邻活塞用最大伸出高度参与避免穿帮。材质上，命中后根据是否地面/活塞顶部改变局部坐标；顶部用角度坐标做拉丝金属纹，侧面还有小孔。粗糙度和反射来自 volume/texture 多次采样，AO 用沿 normal/reflection 的 `smpl` 场景采样近似。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。

学习说明：

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。

学习要点：
- `grid()` 利用 rhombic dodecahedron 3D 镶嵌，`scene()` 改变切片高度 `ds1`，把规则空间结构切成大小变化的圆孔阵列。
- cell ID 是重复机械结构的控制核心：相位、旋转、颜色、高度和材质变化都可以从同一个 id hash 派生。
- `spring()` 把周期时间转成弹出/回落曲线，比普通 `sin` 更像机械活塞的冲击和回弹。
- 地面孔洞、当前活塞和相邻最大活塞三层距离一起参与，避免活塞阵列在交界处穿帮。
- volume/texture 采样用于粗糙度、反射遮蔽和抖动，说明程序机械结构也需要材质噪声支撑可信度。

练习方向：
- 先可视化 rhombic dodecahedron 3D 镶嵌的 2D 切片，显示 cell id、当前圆距离、最近相邻圆距离如何随 `ds1` 切片高度变化。这个网格不是普通正方格或六边形格，而是从三维镶嵌中切出二维圆孔分布；理解切片来源后，大小不一的孔洞阵列才不会显得像魔法常量。
- 把 `ds1` 做成缓慢空间变化或滑条参数，观察规则 3D 镶嵌如何被切成大小不同的圆孔阵列。`ds1` 变化时，平面穿过三维 cell 的高度改变，于是二维截面的圆大小和邻接关系变化。这个练习适合配调试图放进教学手册。
- 为每个 cell 用 hash 分配相位、旋转和颜色，并把普通 `sin` 动画替换成 `spring` 弹出曲线，比较机械活塞的冲击和回弹质感。普通正弦太平滑，像浮动装饰；弹簧曲线会有快速弹出、回落和余震，更接近金属活塞或打地鼠机关。
- 复刻地面孔洞、当前活塞、最大相邻活塞三层距离，重点验证相邻活塞高度如何避免孔洞边界穿帮。机械阵列最容易在 cell 交界处露出错误，尤其是相邻活塞高度不同的时候；把三层距离分别输出，有助于定位是孔洞、当前柱体还是邻居遮挡出了问题。
- 最后加入拉丝金属顶面、volume 粗糙度采样、Bayer 抖动和 `smpl` 反射/AO 近似；若本地预览失败，单独保留结构调试图用于教学。材质层能显著提升可信度，但核心教学价值仍是 CC0 的程序机械阵列、cell id 控制和弹簧时序。
- 增加 rhombic dodecahedron slice viewer。显示 3D cell、当前 2D 切片高度 `ds1`、圆孔半径、当前/相邻 cell id，让大小变化的孔洞来源可见。
- 做 piston state panel。每个 cell 的 hash、spring phase、高度、旋转、颜色和相邻最大高度并排显示，解释重复机械阵列如何避免穿帮。
- 建材质/粗糙度诊断。拉丝金属坐标、volume 粗糙度采样、Bayer 抖动、`smpl` AO/反射遮蔽分层输出。
- 做兼容性 fallback。无 volume、替代 3D noise、关闭 `floatBitsToInt` 路径三版，帮助本地 viewer 排查历史黑屏。
- 前端展示建议：提供 slice grid、spring timeline、neighbor-height guard、material roughness layers、CC0 badge 和重渲染待补图提示。

## 其他信息

### 可复用技巧

- 通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。
- `spring` 型时间曲线比普通 sin 更适合机械弹跳。
- cell ID 同时驱动相位、旋转、颜色和高度，是大规模重复机械结构的基础。

### 局限

- 历史本地预览失败，原因是旧渲染器对 volume/texture 组合支持不完整；当前需要重渲染确认。
- CC0 允许复用，但仍建议保留作者和来源以便追溯。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧预览失败、volume 输入和 CC0 可复用样本价值；静态能力为 `complete`。
- Pass / 输入：单 Image pass；`iChannel0` 是 volume 纹理，`iChannel1` 是 8x8 Bayer/噪声 texture。没有 video、sound 或 mesh/model 资源。
- 源码确认：`grid()` 返回 rhombic dodecahedron tessellation 的当前圆、相邻圆和 cell ID；`scene()` 通过 `ds1` 改变 3D 切片高度，让 2D 圆洞大小变化；`spring()` 控制每个活塞弹出；`smpl()` 沿法线/反射方向近似 AO 和反射遮蔽；粗糙度多次采样 volume 纹理。
- 预览判断：这条是很适合入库复用的 CC0 机械阵列样本；若重渲染失败，问题大概率仍是 volume sampler 或 `floatBitsToInt`/GLSL 版本兼容。
- 教学补充：重渲染后补一张有效截图；知识库可拆“rhombic dodecahedron slice grid”“spring impulse animation”“procedural piston metal shading”。

### 质量审计记录

审计结论：这篇应归入 CC0 procedural mechanical array / rhombic-dodecahedron slice grid / spring-driven piston metal shader。它的预览曾失败，但源码结构清楚，且是很有复用价值的 CC0 机械阵列样本。

教学手册中建议先讲网格来源：`grid` 在 3D rhombic dodecahedron tessellation 中返回当前 cell 圆距离、最近相邻圆距离和 cell id；`scene` 把 2D 位置扩成 `vec3(p.xy, ds1)`，通过缓慢变化的 `ds1` 改变切片高度，因此平面上出现大小不同的圆孔。每个 cell 用 `hash(gid)` 得到独立相位，`spring(gt)` 把正弦时间变成弹簧式弹出高度；`gnd` 是地面孔洞，`corner(crd,0)` 是当前活塞，`corner(crd2,maxheight)` 用最大相邻高度避免穿帮。着色阶段用角度坐标做拉丝金属顶面，volume 纹理 多次采样出粗糙度，`smpl` 沿 normal/reflection 近似 AO 和反射遮蔽，Bayer 纹理用于采样抖动。

质量边界：源码明确 CC0 1.0 Universal，可复用但建议保留来源追溯。当前历史预览失败主要与 volume sampler、`texture(...)` 重载或 `floatBitsToInt`/GLSL 版本兼容有关；学习书中应把它标为“代码已审计、需重渲染补图”的机械程序结构案例。
