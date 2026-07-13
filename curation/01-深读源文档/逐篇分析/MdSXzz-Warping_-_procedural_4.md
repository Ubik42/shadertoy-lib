# Warping - procedural 4

```yaml
id: MdSXzz
name: Warping - procedural 4
author: iq
source_url: https://www.shadertoy.com/view/MdSXzz
local_folder: assets/love-top-1000/000188-MdSXzz-Warping_-_procedural_4
render_sample: artifacts/render-samples/MdSXzz-Warping_-_procedural_4.png
deep_status: reviewed_visual_and_code
```

## 简介

一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。

## 视觉理解

截图是一张红铜色、岩浆/金属氧化层般的程序纹理。明亮边缘沿着弯曲细线流动，中心偏红，左侧偏金橙，整体像被多层噪声扭曲后的流体地图。

它没有三维几何，重点是 2D FBM domain warping 形成的复杂纹理和伪凹凸高光。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。`hash`、`noise` 和 `fbm` 构建基础 value noise，`fbm2` 返回两个相关噪声通道。`map` 的核心是嵌套 domain warp：`p + fbm2(2.0*(p + fbm2(4.0*p)))` 一类结构让坐标被多级噪声场反复扭曲。

`mainImage` 对当前点和两个偏移点分别调用 `map`，用灰度差近似梯度/高光，从而让 2D 纹理有类似浮雕的边缘亮线。

### 教学拆解建议

- 标签建议：domain warping、fbm2、value noise、程序纹理、伪法线、版权受限学习材料。
- 手册中应把“噪声值作为颜色”和“噪声值作为坐标偏移”分开讲。
- 可补一组层级示意：base fbm、一次 warp、嵌套 warp、差分高光。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个经典 2D FBM domain warping 示例。它用多层噪声向量扭曲采样坐标，再通过邻域差分生成高光边缘，得到红铜色的流动程序纹理。

学习要点：
- 嵌套 `fbm2` 是生成复杂有机纹理的核心模板：噪声不只取色，更作为坐标位移反复扭曲采样空间。
- `hash -> noise -> fbm -> fbm2 -> nested warp` 是完整学习链路，不能只看最后的红铜调色。
- 只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。
- 调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、云图或金属氧化层。
- 这条是受限源码的概念拆解材料，适合重写同类结构，不适合直接复制作为工程片段。

练习方向：
- 第一阶段先实现基础 value noise。输出 hash、插值 noise 和 4 octave `fbm` 灰度图，确认连续性、频率、振幅衰减和 tile/非 tile 行为。
- 第二阶段写 `fbm2` 位移场。用 `fbm2(p)=vec2(fbm(p.xy), fbm(p.yx))` 或原创等价形式，输出方向色、向量长度和流线；理解噪声可以作为坐标位移，而不只是颜色。
- 第三阶段做一次 domain warp。采样 `fbm(p + fbm2(k*p))`，和未 warp 的 fBM 并排对比，记录结构被拉扯但仍连续的参数范围。
- 第四阶段做嵌套 warp。用 `p + fbm2(2.0*(p + fbm2(4.0*p)))` 一类结构逐层增加复杂度，分别显示第一层位移、第二层位移和最终纹理；观察参数耦合如何放大。
- 第五阶段加入图像梯度高光。对 `p`、`p+dx`、`p+dy` 三次采样，用灰度差构造伪法线/边缘高光；比较只有纹理、梯度高光、完整调色三版。
- 第六阶段换材质叙事。保持 warp 结构不变，改成岩浆、木纹、云图、金属氧化层四套调色，验证结构和颜色解耦。
- 第七阶段写原创安全版本。源码受限，仅保留概念；另写自己的 base fBM、warp field、nested warp、gradient highlight 管线，不迁移原代码。
- 最后把它作为 2D domain warping classic：学习链路是 hash -> noise -> fBM -> vector warp -> nested warp -> gradient highlight。

### 学习拆解与前端展示补充

- 这篇应作为 2D domain warping 经典概念页。前端要把“噪声直接取色”和“噪声作为坐标位移”分成两个入口。
- 中间层必须显示：base value noise、4 octave fBM、`fbm2` 向量场、一次 warp、嵌套 warp、最终标量场、调色后结果。
- 伪凹凸高光要拆：`p`、`p+dx`、`p+dy` 三次采样、灰度差、近似法线/边缘强度、最终高光。用户要知道这里没有真实几何深度。
- 风格迁移应独立于结构：同一 nested warp 分别套岩浆、木纹、云图、金属氧化四套调色，展示结构和 palette 的解耦。
- 前端展示建议：做成“Domain Warping 分层实验台”，包含 hash/noise/fBM 链路、向量场流线、嵌套 warp 层级、梯度高光开关、材质调色迁移和受限源码提示。

## 其他信息

### 可复用技巧

- 嵌套 `fbm2` 是生成复杂有机纹理的核心模板。
- 只要多采样两次邻域，就能给纯 2D 噪声加出类似法线/浮雕的方向感。
- 调色应独立于 warp 结构，便于把同一纹理换成岩浆、木纹、云图或金属。
- 低行数 shader 适合沉淀为“domain warping 最小范式”。

### 局限

- 没有真实几何深度，所有凹凸都来自图像梯度错觉。
- 版权标记含再分发限制，训练/公开素材要过滤。
- 参数高度耦合，轻微缩放或时间速度变化会改变整体纹理尺度。

### 二次复查记录

这条应作为“domain warping 最小经典案例”。它的结构很适合教学：`noise` 是二维 value noise，`fbm` 用旋转矩阵和四个 octave 叠加出标量场，`fbm2` 再用 `fbm(p.xy)` 与 `fbm(p.yx)` 组成二维位移。真正的复杂性来自 `p + fbm2(2.0*(p + fbm2(4.0*p)))` 这种嵌套坐标扰动。

`map` 返回的不是高度，而是已经调色后的 RGB。它先用双通道 warping 得到标量 `f`，再用 `bl` 和 `ti` 在暗蓝、深红、金橙之间混合。`mainImage` 额外对 p、p+dx、p+dy 采样三次，把灰度差构造成近似法线和边缘强度，于是纯 2D 纹理获得类似浮雕高光的方向性。

教学时要说明它的强项是“少量噪声生成复杂有机纹理”，不是物理材质。相同 warping 骨架可以换成木纹、岩浆、金属氧化、云图或流体图案，但参数高度耦合。源码版权限制明确，手册中适合作为概念拆解和文章导读，不作为可复用代码库片段。

### 质量审计记录

审计结论：这篇应归入 restricted-source 2D domain warping classic / fbm2 vector displacement / procedural texture shading。它是学习噪声从“直接取色”升级到“扭曲坐标”的核心案例。

教学手册中建议把 `hash -> noise -> fbm -> fbm2 -> nested warp` 分层讲清楚：`fbm2` 用两个相关标量 fbm 组成二维位移，`map` 中的 `p + fbm2(2.0*(p + fbm2(4.0*p)))` 让坐标被多级噪声场反复拉扯，从而产生有机纹理。`mainImage` 额外采样 `p`、`p+dx`、`p+dy` 三个位置，用灰度差构造近似法线和边缘强度，所以画面虽然是 2D 纹理，却有浮雕高光错觉。

质量边界：源码头部是 IQ 的严格限制授权，禁止托管、分发、项目使用、NFT 和神经网络训练。知识库中只做教学拆解和链接导读，不把代码归入可复用片段。技术上它没有真实几何深度，所有凹凸都来自图像梯度。
