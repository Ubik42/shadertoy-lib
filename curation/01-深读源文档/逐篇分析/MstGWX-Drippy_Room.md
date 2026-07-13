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
```

## 简介

一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。

## 视觉理解

画面是木纹房间里的动态水面和旋转立方体：上方有聚光照明，水面反射/折射墙面与盒子，画面整体像一个小型水箱或潮湿房间。重点是“feedback 水面高度 + 光线折反射”的组合。

原始标签包括：water, spotlight, box, feedback, wooden。原始描述说明这是作者看到 Shadertoy 支持 multipass 后做的 3D watery effect。

## 代码理解与教学拆解

### 当前代码阅读

这是 Buffer A + Image 的两 pass shader。Buffer A 保存水面高度状态，`fragColor.rg = texture(iChannel0, fragCoord).gr` 先交换历史 R/G 通道，然后用 8 邻域平均减去上一状态的方式近似波动方程。旋转内盒投影到水面时会向高度场注入扰动，随机位置也会周期性加 drips，最后乘 `density=.9` 做衰减。

Image pass 负责房间和水面渲染。`box1()` / `box2()` 是 axis-aligned box 的 ray intersection，用于外部房间盒和内部旋转盒。`textureBox1()` 采样墙面木纹并加聚光/阴影，`textureBox2()` 给内部盒子采样另一张纹理并计算简化光照。

主渲染先设置固定相机，再随时间绕 y 轴慢慢转动。水面位于 `h0=.1` 到 `h1=-.4` 的层内，代码沿 ray 线性扫描 256 步，找到高度 buffer 与扫描深度的交点。命中水面后用邻近高度估计法线，计算 `refract()` 和 `reflect()`，分别追到房间盒或内部盒，最后用 Fresnel 混合反射/折射并乘水色。末端用简单 tone mapping 和 `sqrt()` gamma。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture `/media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg`<br>2:texture `/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png`<br>1:texture `/media/a/79520a3d3a0f4d3caa440802ef4362e99d54e12b1392973e4ea321840970a88a.jpg`<br>0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 做一张 Buffer A 高度场可视化，帮助理解水面如何驱动 Image。
- 把水面求交替换成更低步数或二分细化版本，比较性能。
- 作为“feedback height water”案例，与纯 2D Foamy water 和大海 raymarch 条目区分。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、相机射线与解析几何求交。难度 4，定位：进阶样本。

学习说明：

一个早期 multipass 水面房间示例。Buffer A 用 self-feedback 维护水面高度波，Image pass 把高度场当作可折反射水面，在盒子房间中追踪反射和折射，组合出木纹房间、旋转内盒、滴水扰动和水面镜像。

学习要点：
- 双通道 ping-pong 状态可在单个 buffer 中近似波动传播。
- 高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。
- 用 buffer 高度差估计法线，可直接接 reflect/refract。
- 房间盒和物体盒都用解析 box intersection，结构简单、成本低。

练习方向：
- 第一阶段显示波动状态。直接显示 Buffer A 的 R/G 双通道：R 是当前高度，G 是上一帧高度，并把高度范围、零线和异常值用颜色标出来。
- 第二阶段实现最小波方程。交换 R/G 后用 8 邻域平均减旧状态得到波动传播，对比 4 邻域、8 邻域和不同网格分辨率下的波纹形状。
- 第三阶段调衰减与稳定性。加入 `density` 衰减并显示能量变化，对比无衰减、轻衰减、强衰减下的波纹寿命、爆炸和过快消失。
- 第四阶段拆扰动来源。分别加入旋转内盒投影注入高度、随机 drip 点周期落下和鼠标/时间扰动，用开关观察“物体搅水”和“滴水”两种波纹。
- 第五阶段先建解析房间。Image pass 只做外房间盒和内盒的解析 box intersection，确认木纹墙面、内部盒、相机路径和反射目标成立。
- 第六阶段接入水面求交。沿 `h0..h1` 线性扫描高度层求水面交点，用邻近高度差估算法线，再追 `reflect` 和 `refract` 到房间/内盒。
- 第七阶段拆折反射贡献。分别显示反射颜色、折射颜色、Fresnel 权重、水面法线和最终合成，观察 2D 波动状态如何进入 3D 光线结果。
- 第八阶段做成本对照。比较 64、128、256 步扫描的精度、成本、抖动和折反射质量，记录它是 2D feedback 水面驱动 3D 光线渲染闭环，并标注外部木纹/噪声贴图依赖。
- 增加 R/G ping-pong 示波器。逐帧显示当前高度、上一帧高度、邻域平均、更新后高度和衰减后结果，帮助读者确认单 buffer 双通道波动方程的时间结构。
- 做扰动源分层。把内盒投影扰动、随机 drip、边界反弹和自然衰减分别开关，观察水波来自物体交互还是持续滴水。
- 建水面扫描调试器。沿一条屏幕 ray 显示 256 层扫描深度、buffer 高度、首次交点和二分细化候选，解释为什么固定步数会影响折射稳定性。
- 做折反射目标图。给房间盒、内盒、反射 ray、折射 ray 和 Fresnel 权重上色，展示 2D 水面命中如何转成 3D 房间采样。
- 前端展示建议：提供 Buffer A 状态、扰动源、surface intersection、normal/Fresnel、reflection/refraction split 和贴图依赖说明。

## 其他信息

### 可复用技巧

- 双通道 ping-pong 状态可在单个 buffer 中近似波动传播。
- 高度场不必 mesh 化；沿视线扫描高度层即可做屏幕内水面求交。
- 用 buffer 高度差估计法线，可直接接 `reflect/refract`。
- 房间盒和物体盒都用解析 box intersection，结构简单、成本低。

### 局限

- 水面求交是固定 256 步线性扫描，不是自适应 raymarch，成本和精度都固定。
- 波动方程是视觉近似，没有真实流体边界、粘性或能量守恒。
- 依赖木纹/噪声等外部 texture；缺资源时材质会显著退化。

### 二次复查记录

这篇适合放在“早期 multipass 水面 / feedback heightfield 折反射”的章节。它是很好的教学桥梁：Buffer A 只维护 2D 高度，Image pass 却把它当成房间里的真实水面去做反射和折射。

Buffer A 的状态压在一个 texture 的 R/G 两通道。每帧先 `fragColor.rg=texture(...).gr` 交换当前/上一状态，再用 8 邻域平均乘 `2/9` 减去上一状态 `g`，得到近似波动方程。最后乘 `density=.9` 衰减。

扰动来源有两个。旋转内盒通过和水面平面相交的局部坐标 `bp2` 检测，如果盒子投影进入当前像素附近就 `fragColor.r+=.03`；随机滴水则用时间生成一个移动点，靠 smoothstep 在局部加高度。这样水面既会被物体搅动，也会持续有水滴。

Image pass 的求交很直接：水面被限制在 `h0=.1` 到 `h1=-.4`，沿 ray 线性扫描 256 层，找到 buffer 高度低于扫描深度的位置。命中后用邻近高度估算法线，分别计算 `refract(rd,norm,1/1.333)` 和 `reflect(rd,norm)`，再追外房间盒和内盒，最后 Fresnel 混合。

手册中应强调它的工程意义：这是把 2D feedback 状态接到 3D 光线追踪的一种朴素但可读的做法，适合初学 multipass；它不追求流体物理准确，而追求“水面能反射/折射房间”的视觉闭环。

### 质量审计记录

- 分类确认：应归入 feedback/水面高度场/折反射房间案例。它不是完整流体模拟，而是 2D 波动状态驱动 3D 水面求交。
- 技术可信度：已有分析准确覆盖 R/G 双状态波动、盒子/水滴扰动、256 层水面扫描、法线估计、反射/折射和解析 box 房间。需要说明外部木纹/噪声贴图依赖。
- 学习价值：适合作为 multipass 入门桥梁。读者能理解一个 buffer 中的 2D 状态如何进入 3D 光线渲染闭环。
- 对照关系：可与 Cell 音频几何、Towers of Life 状态历史、纯海面高度场和流体 feedback 案例对照；本例负责水面 feedback 与折反射。
