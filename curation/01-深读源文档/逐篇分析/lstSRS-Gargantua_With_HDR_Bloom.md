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

## 简介

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

## 视觉理解

本地截图可信。画面明显是在复现 Interstellar 的 Gargantua 黑洞：中心暗圆，吸积盘被引力弯曲成上下环，横向亮带穿过黑洞，整体强 HDR bloom 发白。

## 代码理解与教学拆解

### 当前代码阅读

多 pass 结构。Buffer A 是主黑洞渲染，定义 `ITERATIONS 200` 和 `TEMPORAL_AA`。`WarpSpace` 在每一步把 ray direction 拉向奇点，近似引力透镜；`GasDisc` 用 torus/噪声定义吸积盘密度与颜色；`Haze` 给盘周围加发光雾。主循环逐步 `WarpSpace`、前进、采样 GasDisc/Haze，形成弯曲盘面。

Buffer B 做多 octave bloom 抓取；Buffer C/D 做横向和纵向高斯模糊；Image 用 bicubic 读取 bloom，`GetBloom` 分多尺度叠加，再加回主色。作者描述也强调高质量 bloom 是正确观感的关键。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个四 pass 的 Gargantua 黑洞复刻 shader。它用迭代引力透镜近似弯曲射线，采样噪声吸积盘和 haze，再通过 temporal AA、分层 HDR bloom、横纵向模糊和 bicubic 合成得到强烈发光的电影式黑洞。适合学习黑洞视觉近似、吸积盘体积采样和多 pass bloom 管线。

学习要点：
- 黑洞视觉可用每步向奇点偏折 ray direction 近似实现；它不是严格广义相对论模拟，但足以产生强烈的引力透镜观感。
- 吸积盘由 torus 距离、噪声密度和径向颜色共同塑形，Haze 负责补足黑洞周围的体积辉光。
- 主渲染和后处理同等重要：没有多尺度 bloom，吸积盘的 HDR 亮度不会形成电影感的外溢光。
- temporal AA 和迭代采样配合使用，能降低高步数体积/盘面采样的颗粒和闪烁。

练习方向：
- 第一阶段建立直线 raymarch 基线。先写背景网格或简单星空，再在每一步把 ray direction 轻微拉向中心，对比弯曲前后的背景、盘面和黑洞轮廓。
- 第二阶段说明透镜近似。输出每步方向偏折量、离中心距离和最终 ray 方向，明确这是视觉近似引力透镜，不是严格广义相对论求解。
- 第三阶段搭吸积盘密度。用 torus 距离生成薄盘，再叠加噪声、径向颜色、速度/角度调制和薄雾层，分开显示薄盘、haze、黑洞遮挡和 HDR 亮部。
- 第四阶段加入 temporal 稳定。添加 temporal jitter 或帧间累积，观察高亮细节、盘面噪声、黑洞边缘和 bloom 输入的稳定性变化。
- 第五阶段实现 bloom 链路。单独做亮部提取、降采样、多尺度横纵向模糊、bicubic/普通采样合成和 tone mapping，每个 mip/尺度都输出预览。
- 第六阶段做主渲染/后期对照。分屏比较只有透镜无 bloom、只有 bloom 无透镜、两者都有、只有 tone mapping 四种版本。
- 第七阶段调 HDR 亮度。测试吸积盘亮度、haze 强度、bloom 阈值和 tone mapping 参数，观察电影感如何来自 HDR 输入和多尺度后期共同作用。
- 第八阶段写边界说明。它不是严格广义相对论光线追踪，也没有背景星场；核心价值是透镜近似、吸积盘体积密度和 HDR bloom 后期链路。
- 增加 ray bending inspector。沿一个像素记录每步到奇点距离、方向偏折量、raypos、命中/遮挡状态和最终方向，解释视觉近似透镜如何弯出上下吸积盘。
- 做吸积盘密度分解。单独显示 torus 几何距离、噪声密度、颜色温度、alpha、haze 和黑洞遮挡，避免把 bloom 误认为盘面结构本身。
- 建 bloom octave 面板。显示 Buffer B 多尺度亮部、Buffer C 横向模糊、Buffer D 纵向模糊、Image `GetBloom()` 各 octave 贡献和最终加回强度。
- 做 temporal AA 稳定性对照。关闭/开启 TAA、不同 jitter 和不同历史权重下比较盘面颗粒、边缘闪烁和 bloom 输入噪声。
- 前端展示建议：提供 ray bending trace、disc/haze layers、HDR threshold、bloom octave stack、TAA compare、tone mapping controls 和“非严格物理”提示。

## 其他信息

### 可复用技巧

- 黑洞视觉可用每步向奇点偏折 ray direction 近似实现。
- 吸积盘用 torus 距离和噪声密度组合即可建立基础形态。
- 高亮天体效果需要多尺度 bloom，不只是提高曝光。
- temporal AA 能降低高迭代采样的颗粒感。

### 局限

- 引力透镜是视觉近似，不是严格相对论光线追踪。
- 没有背景星场，作者也在描述中提到未来可加。
- 多 pass bloom 对本地渲染顺序和精度较敏感。

### 二次复查记录

这篇应该放在“视觉近似光线弯曲 + HDR bloom”的章节，而不是严格物理黑洞模拟。它的结构很清楚：Buffer A 负责生成高动态范围的黑洞和吸积盘，Buffer B/C/D 把亮部整理成多尺度模糊，Image 再把 bloom 加回并 tone map。电影感主要来自主渲染和 bloom 的配合，缺一边都会失真。

Buffer A 中 `ITERATIONS=200`，主循环每步先 `WarpSpace(eyevec, raypos)`，把 ray direction 朝奇点方向轻微偏折，再推进 `raypos`。这是一种逐步弯曲射线的视觉近似：不解广义相对论测地线，但足以让吸积盘在黑洞上下方被拉成环。`GasDisc()` 用环状坐标和噪声纹理定义盘面覆盖率、颜色和 alpha，`Haze()` 在盘周围加额外发光雾，让高亮不只来自薄盘。

Temporal AA 也不能忽略。Buffer A 会用 jitter/dither 采样，并在开启 `TEMPORAL_AA` 时读取历史帧缓解 200 步采样仍然存在的颗粒感。这个逻辑让它更像一个持续收敛的电影镜头，而不是单帧解析图。

Bloom 是它的第二主角。Buffer B 把亮部打包成多 octave bloom 图，Buffer C/D 做横向/纵向模糊，Image 用 `GetBloom()` 从多个 octave 重建光晕，再 `color += GetBloom(uv) * 0.08` 加回主色。随后曝光乘到很高，再做压缩式 tone mapping 和调色。手册中应明确：黑洞主体的几何弯曲提供识别度，HDR bloom 提供“Interstellar 式发白、过曝、发光盘”的观感；只调 raymarch 不调 bloom，很难得到同类效果。

### 质量审计记录

本轮复核把它稳定归入“视觉近似引力透镜 / HDR bloom 天体”。本地样张完整呈现 Gargantua 式黑洞和过曝吸积盘；源码结构是 Buffer A 主渲染、Buffer B 多尺度 bloom 降采样、Buffer C/D 横纵向模糊、Image bicubic 重建与 tone mapping。

学习价值要同时看主渲染和后期。Buffer A 用 `ITERATIONS=200`，每步 `WarpSpace()` 把 ray direction 拉向奇点，随后采样 `GasDisc()` 与 `Haze()`；这不是严格相对论求解，但足以形成上下弯曲的吸积盘。Bloom 链路再把亮部做成多 octave 光晕，否则黑洞识别度有了，电影式发白发光感会不足。

本地源码未见明确开源许可文本；知识库中按技术分析归档。分类时应标注为视觉近似和多 pass 后期案例，而不是物理正确黑洞模拟。
