# Gargantua With HDR Bloom

```yaml
id: lstSRS
name: Gargantua With HDR Bloom
author: sonicether
source_url: https://www.shadertoy.com/view/lstSRS
local_folder: assets/love-top-1000/000489-lstSRS-Gargantua_With_HDR_Bloom
render_sample: artifacts/render-samples/lstSRS-Gargantua_With_HDR_Bloom.png
deep_status: reviewed_visual_and_code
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
