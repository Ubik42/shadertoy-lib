# Base warp fBM

```yaml
id: tdG3Rd
name: Base warp fBM
author: trinketMage
source_url: https://www.shadertoy.com/view/tdG3Rd
local_folder: assets/love-top-1000/000401-tdG3Rd-Base_warp_fBM
render_sample: artifacts/render-samples/tdG3Rd-Base_warp_fBM.png
deep_status: reviewed_visual_and_code_domain_warp_fbm_texture_foundation_quality
```

## 视觉判断

截图是粉紫色的软噪声纹理，大块亮粉和暗紫互相扭曲，边界像液体或云雾。它是一个纯纹理/噪声基础样本，没有具象场景。

## 代码理解

单 Image pass。前半段是 rose 风格 colormap，把 0..1 标量映射为粉紫色。`noise` 是普通 value noise，`fbm` 用旋转矩阵 `mtx` 叠加多层噪声，其中第一层和最后一层随时间变化。

核心 `pattern(p)` 是 IQ warp fBM 的基本形式：`fbm(p + fbm(p + fbm(p)))`，也就是用 fbm 的结果继续偏移下一层 fbm 的采样坐标。最终 shade 直接进 colormap。

## 重写简介

一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。

## 可复用技巧

- `fbm(p + fbm(p + fbm(p)))` 是生成柔软有机纹理的经典结构。
- 噪声坐标每层旋转能减少轴向网格感。
- 先输出标量 shade，再独立套 colormap，便于复用到不同主题。

## 局限

- 只生成 2D 纹理，不含几何、光照或材质法线。
- 配色强烈，作为数据库样本应归到“warp noise texture”，不要误判为具体物体。
- 代码来自教学/基础模板，价值在技巧而非成品场景。

## 二次复查记录

这篇应放在“domain-warp fBM 基础纹理”的章节，作为很多高级效果的前置概念。它没有场景、没有 raymarch、没有光照；价值在于把普通 value noise 通过嵌套采样变成流动、有机、液体感的标量场。手册里应该把它当作基础积木，而不是成品作品。

`noise()` 是普通二维 value noise，`fbm()` 用旋转矩阵 `mtx` 累加多层 octave，降低网格轴向感。关键的 `pattern(p)` 是 IQ 风格 warp：先算一个 fBM 偏移，再把它加到下一层采样坐标，形成 `fbm(p + fbm(p + fbm(p)))`。坐标被自己的噪声结果扭曲后，普通云状噪声会出现拉丝、卷曲和液态边界。

最终 shader 先得到 scalar `shade`，再经过 rose/purple colormap。这个分离很重要：同一套 warp fBM 可以给火焰、云、液体、能量场提供基础结构，只要换调色和后续法线/亮度映射即可。当前强粉紫只是展示主题，不是技术本身。

复用时可以把它和 `Noise animation - Electric` 对照：本篇是基础 2D warp fBM，后者在此基础上增加双向 fbm 位移、log 圆环和倒数高光，变成电场。学习路径上应先理解本篇，再看电噪声、云纹、星云和屏幕能量特效。

## 质量审计记录

这篇应归到“domain warp fBM 基础纹理”。它没有几何、材质、光照或场景语义；本地样张只是粉紫色流动噪声场。学习标签应围绕 `noise`、`fbm`、嵌套采样和 colormap，不应按液体、云、火焰等具体对象分类。

源码实现很直接：`noise()` 是二维 value noise，`fbm()` 用旋转矩阵 `mtx` 累加多层 octave，第一层和最后一层加入时间变化；`pattern(p)` 使用 `fbm(p + fbm(p + fbm(p)))`，让噪声结果继续扭曲下一层采样坐标。最终 `shade` 进入 rose/purple `colormap()`，并把 shade 同时写到 alpha。

教学上它是很多高级视觉的前置积木：换调色可变云雾，叠倒数高光可变电场，加法线可变液体/材质扰动。源码引用 IQ warp 文章和 colormap-shaders，但未见标准许可证声明；适合学习技术结构，不宜直接作为开源基础库复制。
