# MetaHexaBalls

```yaml
id: Mss3WN
name: MetaHexaBalls
author: mu6k
source_url: https://www.shadertoy.com/view/Mss3WN
local_folder: assets/love-top-1000/000182-Mss3WN-MetaHexaBalls
render_sample: artifacts/render-samples/Mss3WN-MetaHexaBalls.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝灰背景中的一组三团粉红/紫红色 glossy blobs，像许多圆润球体融在一起形成的 metaball 雕塑。背景有柔和高光带，物体表面带反射、遮蔽和轻微噪声。

## 代码理解

单 Image pass。代码声明 `object_count = 9`，每帧用不同频率的 sin 把 9 个 metaball 位置写入 `bpos`。`dist` 对每个位置同时计算近似 box 形和 sphere 形，使用 `smoothstep(-1, 1, d-nd)` 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。

渲染是 33 步 raymarch。命中后 `normal` 差分法线，`object_material` 计算环境、漫反射和反射：`occlusion` 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。

## 重写简介

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

## 可复用技巧

- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

## 局限

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- `dist` 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。
