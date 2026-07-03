# Drippy Room

```yaml
id: MstGWX
name: Drippy Room
author: fizzer
source_url: https://www.shadertoy.com/view/MstGWX
local_folder: assets/love-top-1000/000118-MstGWX-Drippy_Room
thumbnail: assets/love-top-1000/000118-MstGWX-Drippy_Room/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_water_room
draft_source: curation/generated/shaders/MstGWX-Drippy_Room.md
```

## 视觉判断

画面是木纹房间里的动态水面和旋转立方体：上方有聚光照明，水面反射/折射墙面与盒子，画面整体像一个小型水箱或潮湿房间。重点是“feedback 水面高度 + 光线折反射”的组合。

原始标签包括：water, spotlight, box, feedback, wooden。原始描述说明这是作者看到 Shadertoy 支持 multipass 后做的 3D watery effect。

## 代码理解

这是 Buffer A + Image 的两 pass shader。Buffer A 保存水面高度状态，`fragColor.rg = texture(iChannel0, fragCoord).gr` 先交换历史 R/G 通道，然后用 8 邻域平均减去上一状态的方式近似波动方程。旋转内盒投影到水面时会向高度场注入扰动，随机位置也会周期性加 drips，最后乘 `density=.9` 做衰减。

Image pass 负责房间和水面渲染。`box1()` / `box2()` 是 axis-aligned box 的 ray intersection，用于外部房间盒和内部旋转盒。`textureBox1()` 采样墙面木纹并加聚光/阴影，`textureBox2()` 给内部盒子采样另一张纹理并计算简化光照。

主渲染先设置固定相机，再随时间绕 y 轴慢慢转动。水面位于 `h0=.1` 到 `h1=-.4` 的层内，代码沿 ray 线性扫描 256 步，找到高度 buffer 与扫描深度的交点。命中水面后用邻近高度估计法线，计算 `refract()` 和 `reflect()`，分别追到房间盒或内部盒，最后用 Fresnel 混合反射/折射并乘水色。末端用简单 tone mapping 和 `sqrt()` gamma。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg`<br>2:texture `/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png`<br>1:texture `/media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg`<br>0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

## 重写简介

一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。

## 可复用技巧

- 双通道 ping-pong 状态可在单个 buffer 中近似波动传播。
- 高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。
- 用 buffer 高度差估计法线，可直接接 `reflect/refract`。
- 房间盒和物体盒都用解析 box intersection，结构简单、成本低。

## 局限

- 水面求交是固定 256 步线性扫描，不是自适应 raymarch，成本和精度都固定。
- 波动方程是视觉近似，没有真实流体边界、粘性或能量守恒。
- 依赖木纹/噪声等外部 texture；缺资源时材质会显著退化。

## 后续复查重点

- 做一张 Buffer A 高度场可视化，帮助理解水面如何驱动 Image。
- 把水面求交替换成更低步数或二分细化版本，比较性能。
- 作为“feedback height water”案例，与纯 2D Foamy water 和大海 raymarch 条目区分。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MstGWX-Drippy_Room.md`
- Local folder: `assets/love-top-1000/000118-MstGWX-Drippy_Room`
- Thumbnail: `assets/love-top-1000/000118-MstGWX-Drippy_Room/thumbnail.jpg`
