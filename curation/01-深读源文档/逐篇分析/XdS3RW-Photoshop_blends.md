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

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    iChannel0：采样器，上层 source，mipmap + repeat + 非sRGB
    iChannel1：采样器，下层 destination，mipmap + repeat + 非sRGB
输出
    最终颜色：RGBA，RGB为所选混合公式结果，Alpha=1
核心数据
    模式编号：标识，0..24对应25种Photoshop式RGB混合公式
    上层颜色、下层颜色：纹理存储RGB，忽略输入Alpha

顶层流程
函数 f主图像(输出颜色, 像素坐标):
    网格坐标 = 像素坐标 / 屏幕分辨率
    网格坐标.y = 1.0 - 网格坐标.y
    [1] 模式编号 = f向下取整(5 * 网格坐标.x) + 5 * f向下取整(5 * 网格坐标.y)
    上层坐标 = 像素坐标 / 通道0分辨率
    下层坐标 = 像素坐标 / 通道1分辨率
    上层颜色 = f纹理采样(通道0, 上层坐标).rgb
    下层颜色 = f纹理采样(通道1, 下层坐标).rgb
    [2] 混合颜色 = f按编号混合(上层颜色, 下层颜色, 模式编号)
    输出颜色 = (混合颜色, 1.0)
函数 f按编号混合(上层颜色, 下层颜色, 模式编号):
    [3] 如果 模式编号 属于 0..9: 返回 f变暗或变亮家族(上层颜色, 下层颜色, 模式编号)
    如果 模式编号 属于 10..16: 返回 f对比家族(上层颜色, 下层颜色, 模式编号)
    如果 模式编号 属于 17..20: 返回 f差值与算术家族(上层颜色, 下层颜色, 模式编号)
    [4] 如果 模式编号 属于 21..24: 返回 f颜色属性家族(上层颜色, 下层颜色, 模式编号)
    返回 (0.0, 0.0, 0.0)
```

### 逻辑梳理

一句话心智模型：把屏幕分成25格，让每格对同一对上下层像素执行一种RGB混合公式，从而并排比较各模式。

1. **选择比较格。** 输出坐标划入翻转纵轴的 `5×5` 网格，产出0..24模式编号；格内坐标不会重新映射。
2. **读取同一对颜色。** 当前像素分别按两张纹理自身分辨率采样 source 与 destination，产出忽略Alpha的上下层RGB。
3. **分派公式家族。** 模式编号依次选择变暗/变亮、对比、差值/算术或颜色属性家族，产出对应分支。
4. **执行逐通道混合。** 大多数模式直接处理RGB分量，overlay等按0.5分段，产出每通道结果。
5. **执行颜色属性替换。** hue、color、saturation通过HSV替换属性，luminosity使用加权亮度和越界回缩，产出非逐通道模式结果。
6. **直接写出显示值。** 结果不做clamp、曝光或gamma，Alpha固定为1，因此展示的是颜色公式而非完整图层Alpha合成。
7. **保留数值边界。** 正常坐标只到24，异常编号返回黑色；除法模式对0或1没有保护，可能产出无穷或NaN。

### 关键算法

**1. 网格只选择公式，不切分输入图像。** `uv=fragCoord/iResolution*vec2(1,-1)+vec2(0,1)` 让顶行编号为 0..4、底行为 20..24。纹理采样却使用 `fragCoord/iChannelResolution[n]`，没有减去格子原点或乘 5；因此每格不是一张缩略图，而是在同一个像素位置换用另一混合函数。若输出分辨率不同于输入纹理，repeat sampler 会按纹理尺寸决定覆盖与重复范围。

**2. 固定 source/destination 后的动态分派。** `s` 明确是通道 0 上层，`d` 是通道 1 下层，`blend(s,d,id)` 源码以 25 个顺序 `if` 返回。每像素固定执行 2 次纹理采样和 1 次 blend 分派，最多测试 25 个编号条件；选中的模式函数执行 1 次。overlay、softLight、hardLight、vividLight、pinLight 的向量包装还分别调用标量版本 3 次；颜色属性模式最多再调用 2 次 `rgb2hsv` 和 1 次 `hsv2rgb`。没有循环、邻域核、场查询或提前终止之外的迭代，也没有显式 `dFdx/dFdy`；两次 mipmap `texture` 由纹理坐标的屏幕导数隐式选择 LOD。

**3. 四类逐通道公式的数学边界。** 0..9 包含 `min`、`s*d`、burn、`s+d-1`、通道和比较、`max`、`s+d-s*d`、dodge、`s+d`；10..16 用 0.5 分段组合乘法/屏幕、soft-light 曲线、pin 和 `floor(s+d)`；17..20 是 `abs(d-s)`、`s+d-2sd`、`s-d`、`s/d`。这些公式默认输入约在 `[0,1]`，但源码不钳制。`colorBurn` 在 `s=0`、`colorDodge` 在 `s=1`、`vividLight` 在分支端点、`divide` 在 `d=0` 都可能除零；linear dodge/light、subtract 等也可输出范围外值。

**4. 颜色属性替换不等于现代感知空间混合。** hue、color、saturation 把输入转到 HSV，替换 H、SV 或 S 后再转回 RGB；转换内部用 `1e-10` 保护灰色附近的除法。luminosity 另用 `dot(rgb,(0.3,0.59,0.11))` 计算上下层亮度差，加到 destination 后再按最小/最大分量把越界颜色拉回。整个 Shader 没有线性 RGB、gamma RGB 或 Oklab 的显式转换，sampler 还声明 `srgb:false`，所以结果只是对输入代码值执行公式；不能保证与 Photoshop 在具体色彩管理、精度或透明图层设置下逐像素一致。

### 难点效果怎样形成

这个作品的难点不是滤镜卷积，而是“同一对 source/destination + 稳定的 5x5 编号 + 25 个公式家族 + 极端输入时的分段与越界行为”。不同格子的明暗、反差和色相变化全来自局部 RGB 代数或 HSV/亮度属性迁移，没有 blur、motion blur、景深、空间邻域或跨帧积分。

删除网格编号、把 `id` 固定为 6 时，两张输入及采样路径完全保留，但 25 格差异会消失，整屏只剩 screen 模式；把 `s` 与 `d` 对调后，multiply、screen、difference 等交换律模式不变，color burn/dodge、overlay、soft light 和属性替换模式会明显变化。若只删掉最终 `alpha=1` 并改用输入 alpha 而不补预乘/非预乘合成，RGB 公式仍执行，却不会自动成为正确的透明图层管线。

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
