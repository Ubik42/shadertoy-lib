# Branching Paths

```yaml
id: ts33DS
name: Branching Paths
author: wyatt
source_url: https://www.shadertoy.com/view/ts33DS
local_folder: assets/love-top-1000/000202-ts33DS-Branching_Paths
render_sample: artifacts/render-samples/ts33DS-Branching_Paths.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张灰色表面上长出的蓝黑分叉路径网络。细线像河网、裂缝、电路走线或黏菌路径，许多分支从中心区域向外扩散，局部有蓝色高光和阴影。它明显是反馈模拟的某个时间截面，而不是直接画出的静态线稿。

## 代码理解

这个 shader 使用 Image + Buffer A/B/C/D。四个 buffer 代码基本相同，形成多级反馈链：A 读 D，B 读 A，C 读 B，D 读 C。每个像素保存四个值：`xy` 是该像素附近路径中心/最近源点，`z` 和 `w` 是两层强度或高度场。

每帧每个 buffer 会检查八邻域，通过 `X` 找到让 `length(u+r-n.xy)` 最小的邻居中心，并累积邻域 `z`。随后 `g = vec2(e.z-w.z,n.z-s.z)` 当作局部梯度，`Q.xy -= 0.25*g` 让中心位置沿梯度漂移；`Q.z` 做邻域扩散、由 `Q.w` 注入再缓慢衰减；`Q.w` 在靠近当前中心的位置被抬高并逐渐衰减。Image pass 用 `z/w` 的差分构造法线、高光和颜色，因此结果看起来像有凹凸的分叉纹路。

## 重写简介

一个多 buffer 反馈式分叉路径模拟。它让每个像素携带最近路径中心和两层强度场，在四个缓冲区间反复扩散、衰减和沿梯度漂移，最后把这些场解释为法线与颜色，生成类似河网、裂缝或黏菌路径的蓝黑分叉结构。

## 可复用技巧

- 多个 buffer 串联相同迭代，可以用低成本方式增加模拟的传播深度和时间滞后。
- 在像素中保存“最近中心点”比只保存标量密度更容易生成清晰分支骨架。
- 将模拟场的差分当作法线渲染，能把 2D 反馈图案变成有表面质感的纹理。

## 局限

- 含义比较抽象，具体像河网、裂纹还是黏菌取决于配色和解释。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
