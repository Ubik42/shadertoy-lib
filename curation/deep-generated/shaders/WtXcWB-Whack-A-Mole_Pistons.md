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

## 视觉判断

本地截图是黑屏，渲染日志显示 `texture(...)` 重载不匹配。结合源码和输入结构看，它使用 volume/texture 通道，本地预览器对此支持不完整，所以这次截图不能代表原作效果。

## 代码理解

源码声明为 CC0 1.0。核心想法是“把 rhombic dodecahedron tessellation 做 2D 切片”，从而得到不同大小圆形孔洞和活塞阵列。`grid` 在 3D 中求当前 cell 和最近相邻 cell 的圆距离，同时返回 cell ID。`scene` 把二维位置扩成 `vec3(p.xy, ds1)`，其中 `ds1` 随空间缓慢变化，因此切片出来的圆大小不同。

每个 cell 用 hash 得到独立相位，`spring` 把正弦时间转成弹簧式弹出/回落高度。当前活塞的距离来自 `corner(crd, 0)`，地面孔洞来自 `gnd`，相邻活塞用最大伸出高度参与避免穿帮。材质上，命中后根据是否地面/活塞顶部改变局部坐标；顶部用角度坐标做拉丝金属纹，侧面还有小孔。粗糙度和反射来自 volume/texture 多次采样，AO 用沿 normal/reflection 的 `smpl` 场景采样近似。

## 重写简介

一个 CC0 的程序化活塞阵列。它用 rhombic dodecahedron 3D 镶嵌的二维切片生成大小变化的圆孔，再为每个 cell 分配弹簧相位，让金属活塞像打地鼠一样随机上下弹出；材质使用拉丝金属、伪反射遮蔽和噪声粗糙度。

## 可复用技巧

- 通过改变 3D 镶嵌的切片高度，可以把规则空间结构变成丰富的 2D 圆阵列。
- `spring` 型时间曲线比普通 sin 更适合机械弹跳。
- cell ID 同时驱动相位、旋转、颜色和高度，是大规模重复机械结构的基础。

## 局限

- 本地预览失败，原因是当前渲染器对它的 volume/texture 组合支持不完整。
- CC0 允许复用，但仍建议保留作者和来源以便追溯。
