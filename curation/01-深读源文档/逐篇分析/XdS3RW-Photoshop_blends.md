# Photoshop blends

```yaml
id: XdS3RW
name: Photoshop blends
author: ben
source_url: https://www.shadertoy.com/view/XdS3RW
local_folder: assets/love-top-1000/000150-XdS3RW-Photoshop_blends
thumbnail: assets/love-top-1000/000150-XdS3RW-Photoshop_blends/thumbnail.jpg
render_sample: artifacts/render-samples/XdS3RW-Photoshop_blends.png
deep_status: reviewed_visual_and_code_cc0
```

## 简介

Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。

## 视觉理解

本地截图确认这是一个 5x5 的 Photoshop blending mode 对照表。每个格子使用同一组 source / destination 纹理，但套用不同混合公式，因此会出现变暗、变亮、对比增强、差值、色相/饱和度/明度替换等效果。两张 texture 都已经本地镜像，预览状态可用。

它不是程序图案生成，而是图像合成公式库。知识库主题应侧重 texture-media、postprocessing、shader-fundamentals 和 visual-composition，可作为 WebGL/GLSL 中复刻设计软件图层混合模式的参考。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，采样 `iChannel0` 作为上层 source，采样 `iChannel1` 作为下层 destination。`uv` 被映射为 5x5 网格，`id = floor(uv.x*5) + floor(uv.y*5)*5` 决定当前像素使用哪一个 blending mode。

源码实现了 25 种混合模式：darken、multiply、colorBurn、linearBurn、darkerColor、lighten、screen、colorDodge、linearDodge、lighterColor、overlay、softLight、hardLight、vividLight、linearLight、pinLight、hardMix、difference、exclusion、subtract、divide、hue、color、saturation、luminosity。

暗/亮类公式大多是 RGB 分量级操作；overlay、softLight、hardLight 这类对比模式会根据 source 或 destination 的亮度分段；hue/color/saturation/luminosity 先用 `rgb2hsv` / `hsv2rgb` 或亮度估计拆分颜色属性，再把某一属性从 source 迁移到 destination。

### 教学拆解建议

- 在 texture-media 章节增加 blend mode 家族表，并标出 source/destination。
- 补 alpha、premultiplied alpha、linear/gamma space 的注意事项。
- 前端索引可给工具库类 shader 增加“函数库/公式库”提示。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：参考样本。

学习说明：

Photoshop blends 是一个 GLSL 图层混合公式库，把两张输入纹理按 25 种 Photoshop 类混合模式组合，并用 5x5 网格一次性展示差异。它适合在后处理、纹理合成、UI 特效和工具型 shader 中复用，重点学习每种混合模式的数学表达，而不是学习场景建模。

学习要点：
- 把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。
- 用网格 id 驱动 blend(s,d,id)，可以在一个 shader 中做公式对照和调试。
- 对颜色属性类混合，先转换到 HSV 或显式计算 luminance，再替换目标属性。
- screen = s + d

练习方向：
- 第一阶段固定 source/destination 语义。准备两张测试纹理或程序图案，明确哪个是 source、哪个是 destination，并用同一签名实现 multiply、screen、overlay、difference 四个基础模式。
- 第二阶段搭 5x5 对照网格。用 grid id 驱动 `blend(s, d, id)`，每个格子显示模式名、source/destination 小预览和结果；让公式差异能在同一帧内比较。
- 第三阶段按模式家族扩展。把变暗、变亮、对比、差值、算术、色相/饱和度/明度替换分组实现，避免把 25 个函数当无序列表背诵。
- 第四阶段做极端输入测试。为每个模式加入全黑、全白、接近 0、接近 1、负值/超 1 值测试，专门检查 color dodge、color burn、divide 的除零、过曝和 clamp 策略。
- 第五阶段补 alpha 与预乘 alpha。增加一列普通 alpha、一列 premultiplied alpha，与 Photoshop 风格 RGB blend 对比；明确图层混合公式和实时渲染合成管线不是同一件事。
- 第六阶段比较颜色空间。在线性空间和 gamma 空间各跑一遍 screen、overlay、soft light、color dodge，记录亮度差别和设计软件迁移到引擎时的偏差。
- 第七阶段拆 HSV/luminance 模式。单独实现 hue、saturation、color、luminosity，显示 RGB、HSV/luma 和替换后的结果；理解“替换颜色属性”类混合和逐通道算术类模式不同。
- 最后把它整理成 CC0 工具函数页：每个公式附极端测试、alpha 注意事项、颜色空间注意事项，服务后处理、纹理合成、UI 特效和编辑器工具。

## 其他信息

### 可复用技巧

- 把 source / destination 语义固定下来，所有 blend 函数都用同一签名，便于切换模式。
- 用网格 id 驱动 `blend(s,d,id)`，可以在一个 shader 中做公式对照和调试。
- 对颜色属性类混合，先转换到 HSV 或显式计算 luminance，再替换目标属性。
- `screen = s + d - s*d`、`multiply = s*d`、`difference = abs(d-s)` 这类公式可直接作为后处理工具函数保存。
- 本地纹理镜像让它成为可离线复查的 texture-media 样本。

### 局限

- 没有抗除零保护，`colorBurn`、`colorDodge`、`divide` 等公式在极端输入下可能溢出或产生过曝。
- 预览图没有标注每个格子的模式名称，学习时需要结合源码中的 id 顺序。
- 只展示 RGB 纹理合成，不处理 alpha、预乘 alpha 或线性/伽马空间差异。
- 本条目已完成源码、纹理输入和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/XdS3RW-Photoshop_blends.png`
- 本地源码：`assets/love-top-1000/000150-XdS3RW-Photoshop_blends/image.glsl`
- 输入资源：`texture` x2，均已在 `assets/love-top-1000/_media/` 镜像。

### 二次复查记录

这篇应放在“图像合成/后处理工具函数”的章节，而不是视觉效果案例。它提供的是一组可复查的 Photoshop 类 blend mode 公式，并用 5x5 网格把同一 source/destination 组合下的差异并排展示。学习它的正确方式是按模式家族理解：变暗、变亮、对比、差值、算术、颜色属性替换。

最值得教学的是 source/destination 语义。许多 blend bug 来自把上下层弄反，或者在伽马空间/线性空间、预乘 alpha/非预乘 alpha 间混用。这个 shader 只处理 RGB，不处理 alpha 和颜色空间，因此适合当公式索引，但不能直接代表完整合成管线。手册里应把“公式”和“实际引擎集成注意事项”分开。

它也适合作为工具型 shader 的样本：画面本身只是表格，但知识价值在函数库。我们的前端如果能按源码章节或函数名索引，这类 shader 会比按视觉缩略图更容易被找到。

### 质量审计记录

审计结论：这是 Photoshop 类图层混合模式的 GLSL 公式库，源码标注 CC0。它应放在图像合成/后处理工具函数章节，而不是场景或材质效果章节。

教学拆解应按模式家族组织：变暗、变亮、对比、差值、算术、色相/饱和度/明度替换。重点是固定 source/destination 语义，并说明 RGB 分量操作、HSV/亮度属性替换、以及 5x5 网格如何帮助同屏比较。

质量边界：没有 alpha、预乘 alpha、颜色空间和除零保护，不能直接代表完整引擎合成管线。手册中应把它作为公式索引，并补充集成注意事项。
