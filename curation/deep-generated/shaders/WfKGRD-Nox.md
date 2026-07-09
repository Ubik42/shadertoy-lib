# Nox

```yaml
id: WfKGRD
name: Nox
author: diatribes
source_url: https://www.shadertoy.com/view/WfKGRD
local_folder: assets/love-top-1000/000113-WfKGRD-Nox
thumbnail: assets/love-top-1000/000113-WfKGRD-Nox/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_nox_cloud_tunnel
draft_source: curation/generated/shaders/WfKGRD-Nox.md
```

## 视觉判断

这是一个极短代码云雾/月夜隧道 shader。缩略图是灰白色月亮或亮斑位于画面中心，周围被云、山脊或管状雾场包围。视觉上像从夜色云层或山谷中看向月光，颜色控制非常克制，主要靠明暗和密度层次成立。

它适合归入“短代码体积云”“程序月夜”“隧道式雾场”“code golf shader 注释版”。对学习者来说，它的价值不在工程架构，而在少量表达式如何叠出有空间感的云雾。

原始标签：raymarch, clouds, moon, night。

## 代码理解

这是单 Image pass，没有外部输入。源码注释比代码本身更长，解释了每个压缩表达式的作用。基础几何是一个圆柱/隧道式距离：`s = 5. - length(p.xy)`，`p = vec3(u*d, d+t*4.)` 把屏幕射线、深度和时间组合成前进坐标。

主循环约 100 次。每次先用 `cos(p.z+t+p.yzx*.5)*.5` 给坐标加入湍动，再通过内部噪声循环叠加多尺度细节。内部循环从 `n=.06` 翻倍到 2 左右，旋转 `p.xy`，并用 `abs(dot(sin(...), vec3(.05)))/n` 从距离值里扣出条纹和云洞。march 步长写成 `d += s = .02 + abs(s)*.1`，小距离时慢慢走，大距离时快速推进。

颜色累积 `o += 1./s`，最后用 `tanh(o/d/9e2/length(u))` 压缩动态范围。这里的 `length(u)` 会让画面中心更亮，因此形成月亮或中心光源效果。整体是“短表达式距离扰动 + 密度累积 + 中心高光”的组合。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0: `4dfGRr` |

## 重写简介

Nox 是一个单 pass 短代码月夜云雾 shader。它用圆柱式距离场作为基础空间，通过多尺度 sine 扰动和 `1./s` 密度累积形成隧道状云层，再用中心长度制造月亮/中心光晕。适合作为“短代码体积云”“月夜雾场”“压缩表达式教学”的参考。

## 可复用技巧

- 单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。
- 噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。
- `1./s` 累积适合做简化体积亮度，但需要 `tanh()` 之类压缩。
- 通过屏幕中心长度参与归一化，可以很便宜地得到月亮或中心光晕。
- 注释版短代码适合作为教学材料，能逐行解释压缩 shader 的意图。

## 局限

- 几何和光照都是近似，没有真实云层散射、阴影或地形结构。
- 单色灰白风格强，改成彩色场景需要重新设计色彩和密度映射。
- 代码为短写法，表达式紧凑，二次维护时建议先展开变量。
- 没有 buffer 或纹理输入，动态变化主要依赖时间推进。

## 二次复查记录

这个条目应放在“短代码体积云/雾洞”章节。它和 `Phosphor` 一样用紧凑表达式做密度累积，但视觉更克制：不是金色能量体，而是灰白月夜云洞。教学时可以把它当成“如何从基础距离场叠出云雾空间感”的短例子。

核心结构是圆柱式距离 `5 - length(p.xy)` 加多尺度 sine 扰动，再用 `1./s` 累积亮度。这里没有真正的体积散射，也没有噪声纹理；云洞感来自一条 ray 上反复采样被扰动的距离值。读者如果能把这个循环展开，就能理解很多 code-golf 云雾 shader 的共同骨架。

`tanh(o / d / 9e2 / length(u))` 也值得单独说明。`1./s` 累积会制造巨大亮度，`tanh` 负责压缩；`length(u)` 让中心方向获得更强光斑，于是月亮/洞口自然出现。它适合和 Starship、Phosphor 放在同一小节，讲“距离反比累积 + tone map”这类短代码发光套路。

## 后续复查重点

- 可放入“极短体积云/短代码教学”索引。
- 如果要生成类似效果，先复用“基础距离 + 多尺度扰动 + 亮度累积”的结构，而不是逐字复制压缩表达式。
- 二次深读可对照注释，把每个短变量恢复成可读版本。

## 质量审计记录

- 分类确认：保持在 `natural.clouds-fog-volume` 下合理，教学书里应细分为“短代码雾洞 / 距离扰动密度累积”。它不是完整云层光照模型。
- 技术可信度：现有分析准确说明圆柱式基础距离、多尺度 sine 扰动、`1./s` 亮度累积、`tanh` 动态范围压缩和中心光斑。需要把 code-golf 写法翻译成展开版再教学。
- 学习价值：适合作为短代码体积章节的收尾例子。它能帮助读者识别很多云雾 demo 的共同骨架：基础空间距离、局部扰动、沿 ray 累积、最后 tone map。
- 对照关系：可和 Phosphor、Fur Space、真实体积云和普通雾效对照。它代表“少量表达式制造云洞氛围”，优势是短，限制是物理和可控性都弱。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WfKGRD-Nox.md`
- Local folder: `assets/love-top-1000/000113-WfKGRD-Nox`
- Thumbnail: `assets/love-top-1000/000113-WfKGRD-Nox/thumbnail.jpg`
