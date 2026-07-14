# Rain Screen

```yaml
id: 4ljXDy
name: Rain Screen
author: jt
source_url: https://www.shadertoy.com/view/4ljXDy
local_folder: assets/love-top-1000/000144-4ljXDy-Rain_Screen
thumbnail: assets/love-top-1000/000144-4ljXDy-Rain_Screen/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

## 视觉理解

Rain Screen 是一个单 pass 雨窗折射效果：背景照片被密集水滴法线扰动，形成像隔着湿玻璃看城市/街景的碎裂折射；水滴沿竖直方向随时间缓慢滑动。

原始标签包括：distortion, particles。

原始描述线索：First try to let water-drops slide down the window.

它不是海面或流体模拟，而是 procedural droplet normal + background texture distortion。适合作为低成本“雨天玻璃 / wet screen / refraction filter”参考。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维标量场差分法线与曲率
引用 公共逻辑::屏幕高度场法线驱动的背景折射
函数 f最近雨滴距离(时间, 雨滴坐标):
    格编号 = f向下取整(雨滴坐标); 格内坐标 = f取小数(雨滴坐标); 最近距离 = 正无穷
    [1] 对 邻格偏移.y 从 -1 到 1, 对 邻格偏移.x 从 -1 到 1:
        随机相位 = f哈希(格编号 + 邻格偏移)
        滴中心 = 0.5 + 0.5 * f余弦(2π * (0.1 * 时间 + 随机相位) + (0, 1.6))
        最近距离 = f最小(最近距离, f长度(滴中心 + 邻格偏移 - 格内坐标))
    返回 最近距离
函数 f三层雨滴高度(时间, 坐标):
    高度和 = 0
    [2] 对 层号 从 0 到 2:
        层坐标 = 坐标 + (0, 时间 * (层号 + 1) / 3)
        距离 = f最近雨滴距离(时间, 层坐标 * (层号 + 1))
        高度和 += f幂(0.5 + 0.5 * f余弦(π * f截断(2 * 距离, 0, 1)), 1)
    返回 高度和 / 3
函数 f图像输出(像素坐标):
    背景坐标 = 像素坐标 / 分辨率
    雨滴坐标 = 25 * 背景坐标 * (1, 分辨率.y / 分辨率.x)
    [3] 左高右高下高上高 = f四次调用三层雨滴高度(时间, 雨滴坐标, 差分间距0.01)
    雨滴法线 = f归一化((右高 - 左高, 上高 - 下高, 0.01))
    [4] 折射坐标 = 背景坐标 + 0.05 * 雨滴法线.xy
    输出颜色 = f采样重复背景纹理0(折射坐标, mipmap)
```

### 逻辑梳理

1. Image 是唯一 Pass，`iChannel0` 是一张开启 repeat、mipmap 和垂直翻转的背景照片；没有 Buffer，也没有上一帧状态。
2. 像素先归一化到背景 UV，再乘 `(1,height/width)` 和 25 进入雨滴程序坐标，使横纵密度按画面宽高比校正。
3. 每个雨滴查询把坐标拆成整数格和格内位置，遍历当前格及 8 个邻格；每格用 hash 生成随时间做余弦运动的中心，取最近中心距离，因此格边界附近仍能看到邻格水滴。
4. `blob_noises` 固定叠加 3 层；第 `i` 层的频率是 `i+1`，竖直时间位移也是 `(i+1)/3`，距离再经截断余弦变成圆滑高度。
5. `blob_noises_normal` 在雨滴坐标的左右上下各重算一次三层高度，以中心差分构造 `(dx,dy,0.01)` 并归一化；完整链路是 4 次高度、12 次最近滴查询、108 次 hash。
6. 最后只采样一次背景纹理，UV 偏移为 `0.05*n.xy`；画面中的湿玻璃扭曲来自二维法线改写采样地址，不存在三维入射、出口或当前/上一帧水滴模拟。

### 关键算法

**1. 3×3 邻格最近中心搜索。** `grid_noise` 对 `floor(v)` 周围 9 格逐一求候选中心，中心由 `hash(cell)` 和时间相位控制。只查当前格会让邻格水滴在边界处明显截断；3×3 用固定 9 个候选换取大多数边界连续，但对中心可在整格内移动的配置，它不是严格的全局最近点保证，极端情况下两格外候选可能更近。时间同时进入中心的周期运动，但 `float s=1.0/256.0` 完全未使用，不影响输出。

**2. 三层距离到高度的映射。** 每层先得到最近距离 `d`，再计算 `0.5+0.5*cos(π*clamp(2d,0,1))`。当 `d=0` 时高度为 1，`d>=0.5` 后恒为 0，形成半径约 0.5 格的圆滑凸起；三层频率 1、2、3 和不同下落速度叠加后，水滴尺寸与运动不再单一。这里的指数参数实际传入 1，`pow` 没有改变曲线。

**3. 四次高度重算得到扰动法线。** 本例接入[公共逻辑：二维标量场差分法线与曲率](../公共逻辑/二维标量场差分法线与曲率.md)，但采用左右、上下四点中心差分，不采中心值：`n=normalize(h(+x)-h(-x),h(+y)-h(-y),0.01)`。一次高度有 3 次 `grid_noise`，一次 `grid_noise` 有 9 次 hash，所以每像素精确执行 12 次 `grid_noise` 和 108 次 hash；差值没有除以 `2d`，其比例被法线 z 分量 `d=0.01` 吸收。

**4. 屏幕空间折射近似。** 对应[屏幕高度场法线驱动的背景折射](../公共逻辑/屏幕高度场法线驱动的背景折射.md)。`p+0.05*n.xy` 把雨滴坡度直接当背景 UV 位移，背景 sampler 的 repeat 让越界坐标环绕，mipmap 由硬件按导数选级。`0.05` 越大，照片扭曲越强，也越容易出现边缘环绕和拉裂；它没有使用 IOR、Fresnel、玻璃厚度或真实折射方向，因此是折射滤镜而非透明几何。

### 难点效果怎样形成

第一层是空间覆盖：邻格搜索保证水滴跨 cell 连续；第二层是形状：截断余弦把最近点距离变成可差分凸起；第三层是丰富度：三种频率和竖直速度让大小与滑动不同步；第四层是可见性：高度差法线扰动有细节的背景照片，观众才读到湿玻璃。

稳定性主要来自固定成本的 3×3 搜索和四点对称差分；前者通常掩盖 cell 边界，但保留上述有限邻域近似。它没有维护粒子身份，因此不会发生合并、质量守恒或长拖尾；源码末尾的 10000 粒子方案整体位于块注释中，`drop`、随机纹理 `iChannel1` 和第二个 `mainImage` 都不是当前程序的一部分。活动代码里的 `blob_noise` 与 `blob_noise_normal` 也未被调用，实际只走复数版本 `blob_noises*`。

可验证删层：删除 `blob_noises` 循环中 `i=1,2` 两层后，单层圆滴、竖直运动、差分法线和背景折射都会保留；细小水滴、多尺度重叠和更密集的破碎折射会消失。若进一步把最终采样地址改回 `p`，背景照片本身仍保留，所有雨滴轮廓、滑动感与湿玻璃扭曲都会完全消失，直接证明本例没有独立水滴颜色层。

## 其他信息

### 可复用技巧

- 用邻格 hash 生成 droplet center，比显式维护大量水滴粒子便宜很多。
- `blob_noise` 把距离转为圆滑高度凸起，适合做湿玻璃上的局部水滴。
- 多层不同尺度和下落速度的 blob noise 能模拟大小水滴叠加和下滑感。
- 高度场中心差分得到法线后偏移背景 UV，是雨窗折射最直接的做法。
- 单 pass 纹理折射适合做前端背景滤镜或 post effect 原型。

### 局限

- 依赖外部背景 texture；没有背景图时只剩折射采样逻辑，视觉信息会很弱。
- 水滴没有真实合并、拖尾和表面张力，只是噪声高度场近似。
- 只有折射，没有玻璃反射、焦散或景深；要做高级雨窗还需增加 streak、blur 和高光。

### 当前代码阅读

代码结构是单 image pass 的程序化雨滴法线折射，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：109
- GLSL 字节数：3095
- 主要函数名：`blob_noise`, `blob_noise_normal`, `blob_noises`, `blob_noises_normal`, `drop`, `grid_noise`, `hash`, `mainImage`

- bufferReads: 0
- textureSamples: 3
- loops: 4
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg | 0:4dfGRr |

核心链路：

- `grid_noise` 把空间分格，遍历当前格和 8 个邻格，用 hash 生成每个格内随时间摆动的圆形 droplet center，再返回当前点到最近 droplet 的距离。
- `blob_noise` 把距离转换成余弦凸起，`blob_noises` 叠加 3 个不同下落速度/尺度的 droplet layer。
- `blob_noises_normal` 通过中心差分估计高度场法线，输出 `n.xy` 作为折射偏移。
- `mainImage` 用 `25.0 * p * aspect` 控制雨滴密度，然后采样 `texture(iChannel0, p + 0.05 * n.xy)`，即背景图被雨滴法线扭曲。
- 文件末尾保留了一个被注释掉的“10000 个粒子 droplet”慢版本，说明当前实现是用噪声场近似大量水滴，而不是逐滴模拟。

### 教学拆解建议

- 前端源码入口应标出 `grid_noise`、`blob_noises_normal`、最终 `texture(iChannel0, p + 0.05*n.xy)`。
- 可作为“rainy glass filter”组件的简化参考。
- 如果后续做本地实验，可替换 `iChannel0` 为任意网页/照片截图验证通用性。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

学习要点：
- `grid_noise` 在 3x3 邻格中查找最近 droplet center，是雨滴分布的低成本核心。
- `blob_noise` 把距离转成圆滑高度凸起，负责把离散水滴中心变成可差分的玻璃高度场。
- 高度场中心差分得到法线，再偏移背景 UV，是雨窗折射最直接的做法。
- 多层不同速度的 blob noise 能模拟大小水滴叠加和下滑感。

练习方向：
- 先实现 `grid_noise`：在当前格和 8 个邻格里用 hash 生成 droplet center，分别显示 cell id、随机中心点和最近水滴距离；这一步要确认水滴不会在格子边界断裂。
- 用 `blob_noise` 把距离场转成圆滑高度凸起，单独输出高度曲线和阈值 mask；调半径、边缘 smoothstep 和峰值高度，观察水滴从硬圆点变成玻璃凸起的过程。
- 叠加 3 层不同尺度和下落速度的水滴高度场：大滴数量少、位移慢，小滴数量多、扰动细。建议分别开关每一层，记录它们对折射丰富度和噪声感的贡献。
- 通过中心差分从高度场得到 `n.xy` 法线偏移，先显示法线，再采样 `texture(iChannel0, p + 0.05*n.xy)`；确认这个雨窗效果只依赖背景图和水滴高度场，没有真实透明材质求交。
- 做一次偏移强度扫描：0、0.01、0.05、0.1 四档对比。偏移过低像贴图，过高会让背景撕裂；雨窗 shader 的可信度主要靠法线幅度和背景细节共同决定。
- 与注释中的“10000 个粒子”思路对照，写清本例用程序噪声近似大量雨滴，缺少真实合并、拖尾、表面张力和水滴质量守恒；它是滤镜，不是流体模拟。
- 扩展时按顺序加入 streak、背景 blur、玻璃反射和小高光。每一项都做可开关版本，避免把雨窗效果混成不可调的单层滤镜。
- 最后整理成“背景纹理 + 高度场 + 法线差分 + UV 折射”的最小模板，适合在任意已有画面上叠雨窗，但视觉信息量高度依赖输入背景。
- 增加 droplet-grid inspector。显示当前 cell、8 个邻格、hash 生成的水滴中心、最近距离和随时间下滑的中心位置。
- 做 height-to-refraction 面板。分别展示 blob height、高度叠层、中心差分法线、`n.xy` 偏移量、背景 UV 和折射后采样结果。
- 建多层雨滴对照。单独开关大滴、中滴、小滴、不同比例下落速度、偏移强度和背景图，说明折射效果高度依赖背景细节。
- 做滤镜边界说明。对照程序水滴噪声场、显式粒子方案、真实合并拖尾、玻璃反射、背景 blur 和高光扩展路线。
- 前端展示建议：提供 droplet-cell/hash viewer、height/normal/refraction split、offset-strength sweep、background replacement test、extension toggles 和“雨窗折射滤镜非真实水滴流体模拟”提示。

### 二次复查记录

这条是雨窗/湿玻璃效果的最小可学版本。它没有模拟真实水滴粒子，而是把水滴看作高度场：`grid_noise` 在邻近 3x3 格中用 hash 生成随时间摆动的 droplet center，返回当前点到最近水滴的距离；`blob_noise` 把距离转为圆滑凸起；`blob_noises` 叠加多层不同尺度/速度的水滴。最终 `blob_noises_normal` 用中心差分把高度场转换成法线。

`mainImage` 的核心就一行思路：用 `n.xy` 偏移背景纹理坐标，采样 `texture(iChannel0, p + 0.05*n.xy)`。所以它不是水体渲染，而是背景折射滤镜。源码后半段还保留了被注释的显式粒子 droplet 方案，刚好说明作者选择了更便宜的噪声场近似，避免维护大量水滴状态。

教学手册里可以把它作为“折射类屏幕滤镜”的入门模板：先做高度函数，再差分法线，最后偏移背景。要做更高级雨窗，可以在这个基础上加竖向拖尾、合并流痕、玻璃反射、背景 blur 和高光。局限是外部背景纹理决定视觉内容，水滴没有真实表面张力或合并行为；但作为前端网页/照片的 rainy glass filter 原型非常实用。

### 质量审计记录

审计结论：这是单 pass 雨窗/湿玻璃折射滤镜案例，源码没有明确统一许可证且依赖背景纹理。它应放在 material.reflection-refraction-fresnel 与 postprocess 的交叉位置，重点是高度场法线扰动背景 UV。

教学拆解应按最小滤镜流程讲：`grid_noise` 在邻近格中用 hash 生成 droplet center，`blob_noise` 把距离转为圆滑高度凸起，`blob_noises` 叠加多层不同尺度/下落速度的水滴，`blob_noises_normal` 用中心差分得到法线，最后 `texture(iChannel0, p + 0.05*n.xy)` 完成背景折射。

质量边界：没有真实水滴合并、拖尾、表面张力、玻璃反射或景深；外部背景图决定视觉信息量。手册中应把它作为 rainy glass filter 的入门模板，再向 streak/blur/highlight 扩展。
