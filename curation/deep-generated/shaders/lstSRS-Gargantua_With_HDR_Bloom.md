# Gargantua With HDR Bloom

```yaml
id: lstSRS
name: Gargantua With HDR Bloom
author: sonicether
source_url: https://www.shadertoy.com/view/lstSRS
local_folder: assets/love-top-1000/000489-lstSRS-Gargantua_With_HDR_Bloom
render_sample: artifacts/render-samples/lstSRS-Gargantua_With_HDR_Bloom.png
deep_status: reviewed_visual_and_code_gargantua_lensing_hdr_bloom_quality
```

## 视觉判断

本地截图可信。画面明显是在复现 Interstellar 的 Gargantua 黑洞：中心暗圆，吸积盘被引力弯曲成上下环，横向亮带穿过黑洞，整体强 HDR bloom 发白。

## 代码理解

多 pass 结构。Buffer A 是主黑洞渲染，定义 `ITERATIONS 200` 和 `TEMPORAL_AA`。`WarpSpace` 在每一步把 ray direction 拉向奇点，近似引力透镜；`GasDisc` 用 torus/噪声定义吸积盘密度与颜色；`Haze` 给盘周围加发光雾。主循环逐步 `WarpSpace`、前进、采样 GasDisc/Haze，形成弯曲盘面。

Buffer B 做多 octave bloom 抓取；Buffer C/D 做横向和纵向高斯模糊；Image 用 bicubic 读取 bloom，`GetBloom` 分多尺度叠加，再加回主色。作者描述也强调高质量 bloom 是正确观感的关键。

## 重写简介

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

## 可复用技巧

- 黑洞视觉可用每步向奇点偏折 ray direction 近似实现。
- 吸积盘用 torus 距离和噪声密度组合即可建立基础形态。
- 高亮天体效果需要多尺度 bloom，不只是提高曝光。
- temporal AA 能降低高迭代采样的颗粒感。

## 局限

- 引力透镜是视觉近似，不是严格相对论光线追踪。
- 没有背景星场，作者也在描述中提到未来可加。
- 多 pass bloom 对本地渲染顺序和精度较敏感。

## 二次复查记录

这篇应该放在“视觉近似光线弯曲 + HDR bloom”的章节，而不是严格物理黑洞模拟。它的结构很清楚：Buffer A 负责生成高动态范围的黑洞和吸积盘，Buffer B/C/D 把亮部整理成多尺度模糊，Image 再把 bloom 加回并 tone map。电影感主要来自主渲染和 bloom 的配合，缺一边都会失真。

Buffer A 中 `ITERATIONS=200`，主循环每步先 `WarpSpace(eyevec, raypos)`，把 ray direction 朝奇点方向轻微偏折，再推进 `raypos`。这是一种逐步弯曲射线的视觉近似：不解广义相对论测地线，但足以让吸积盘在黑洞上下方被拉成环。`GasDisc()` 用环状坐标和噪声纹理定义盘面覆盖率、颜色和 alpha，`Haze()` 在盘周围加额外发光雾，让高亮不只来自薄盘。

Temporal AA 也不能忽略。Buffer A 会用 jitter/dither 采样，并在开启 `TEMPORAL_AA` 时读取历史帧缓解 200 步采样仍然存在的颗粒感。这个逻辑让它更像一个持续收敛的电影镜头，而不是单帧解析图。

Bloom 是它的第二主角。Buffer B 把亮部打包成多 octave bloom 图，Buffer C/D 做横向/纵向模糊，Image 用 `GetBloom()` 从多个 octave 重建光晕，再 `color += GetBloom(uv) * 0.08` 加回主色。随后曝光乘到很高，再做压缩式 tone mapping 和调色。手册中应明确：黑洞主体的几何弯曲提供识别度，HDR bloom 提供“Interstellar 式发白、过曝、发光盘”的观感；只调 raymarch 不调 bloom，很难得到同类效果。

## 质量审计记录

本轮复核把它稳定归入“视觉近似引力透镜 / HDR bloom 天体”。本地样张完整呈现 Gargantua 式黑洞和过曝吸积盘；源码结构是 Buffer A 主渲染、Buffer B 多尺度 bloom 降采样、Buffer C/D 横纵向模糊、Image bicubic 重建与 tone mapping。

学习价值要同时看主渲染和后期。Buffer A 用 `ITERATIONS=200`，每步 `WarpSpace()` 把 ray direction 拉向奇点，随后采样 `GasDisc()` 与 `Haze()`；这不是严格相对论求解，但足以形成上下弯曲的吸积盘。Bloom 链路再把亮部做成多 octave 光晕，否则黑洞识别度有了，电影式发白发光感会不足。

本地源码未见明确开源许可文本；知识库中按技术分析归档。分类时应标注为视觉近似和多 pass 后期案例，而不是物理正确黑洞模拟。
