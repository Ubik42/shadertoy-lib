# Pixel Art Aesthetics

```yaml
id: tt3yR2
name: Pixel Art Aesthetics
author: ChrisK
source_url: https://www.shadertoy.com/view/tt3yR2
local_folder: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics
thumbnail: assets/love-top-1000/000122-tt3yR2-Pixel_Art_Aesthetics/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_3d_to_pixel_art_crt_deep
```

## 简介

Pixel Art Aesthetics 是一个把 3D 解析几何转译成手绘像素艺术的多 pass shader。Buffer A 只负责求交并输出材质、亮度、抖动和高光数据；Buffer B 根据邻域和调色板规则生成像素描边、离散明暗和 Bayer 抖动；Image pass 再叠加扫描线和 RGB 荫罩。它是学习“风格化不是降分辨率，而是规则化美术判断”的好案例。

## 视觉理解

画面显示四个简单 3D 几何体：立方体、圆锥、圆柱/盒状体和球体。它们不是普通低分辨率渲染，而是被处理成手绘像素美术：颜色被限制在小调色板中，边缘有深色描边，曲面用 Bayer 抖动表现明暗，最后叠加 CRT 扫描线和 slot mask。

这个 shader 的价值在于它不是“把画面缩小再放大”这么简单，而是把像素艺术的美术规则显式编码：少色调色板、平面少渐变、曲面用抖动、轮廓优先、显示器质感独立处理。

原始标签包括：3d, retro, pixelart。

原始描述线索：Attempting to render 3d geometry in the style of hand-drawn pixel art. Rotate the shapes with the mouse.

## 代码理解与教学拆解

### 当前代码阅读

这是 common + Buffer A + Buffer B + Image 的多 pass 管线。它没有外部媒体依赖，所有几何和像素风格都由程序生成。

- GLSL 行数：428
- GLSL 字节数：14686
- 主要函数名：`IntersectUnitCube`, `IntersectSphere`, `IntersectXUnitCylinder`, `IntersectCone`, `getrendersample`, `SlotMask_PixelPerfect`, `getScreenColour`, `getScanline`, `ACESFilm`, `curveScreen`
- 关键技术：解析几何求交、低分辨率 G-buffer、调色板量化、Bayer dithering、像素描边、CRT 扫描线/荫罩

### Common：固定低分辨率画布

Common 里定义 `IRES = vec2(16, 9) * 5.0`，也就是一个很低的内部渲染分辨率；`TILES = 2.0` 让四个形体以 2x2 方式排布。这个分辨率选择是像素风格的根基：后续每一步都围绕“低分辨率像素格”工作。

### Buffer A：不是输出颜色，而是输出几何信息

Buffer A 做真正的 3D 解析求交。它为四种形体分别写了交点函数：

- 单位立方体。
- 球体。
- x 方向圆柱。
- 圆锥。

鼠标控制旋转，射线命中后不直接输出最终颜色，而是输出一个四通道数据包：

- x：材质 ID，决定走橙色系还是蓝色系。
- y：漫反射亮度。
- z：曲面是否需要抖动的强度。
- w：高光强度。

这一步很重要：它把 3D 渲染结果变成低分辨率的“美术决策输入”，而不是过早做成最终图像。

### Buffer B：把几何信息翻译成像素美术

Buffer B 读取 Buffer A 的当前像素和上下左右邻居，用邻域关系做描边和抗锯齿判断。它内置两套 5 色调色板：橙色材质、蓝色材质，共用深色轮廓和高光色。

它的规则很像人画 pixel art：

- 背景用斜向条纹。
- 空像素如果邻近形体，就变成轮廓线。
- 平面表面保持大块纯色，不做连续渐变。
- 曲面用 4x4 Bayer matrix 把漫反射亮度离散成抖动图案。
- 高光也通过 Bayer 阈值控制，避免光斑太平滑。
- 亮区边缘会额外变暗，模拟手工像素抗锯齿。

这比普通 posterize 更接近像素美术，因为它关心“边缘、材质、曲率、明暗”这些结构信息。

### Image：CRT 显示器后处理

最终 Image pass 读取 Buffer B，并模拟 CRT：

- 按低分辨率像素中心采样。
- 横向 3 tap Gaussian 做像素内扩散。
- 纵向 scanline 做扫描线衰减。
- slot mask 按 RGB 子像素排列调制颜色。
- 可选屏幕曲面、暗角和 ACES tone mapping。

所以最终画面有两层复古感：对象本身是像素艺术，显示输出又像老式 CRT。

### 教学拆解

1. 用低分辨率内部画布固定像素网格。
2. 先做 3D 求交，但输出结构信息而不是最终颜色。
3. 用小调色板映射材质和亮度，避免连续渐变。
4. 用邻域检测生成外轮廓和边缘抗锯齿。
5. 曲面用 Bayer dithering 表现体积感，平面保持干净色块。
6. 最后单独做 CRT 显示效果，不把显示器质感混进美术规则里。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：风格化插画、海报、笔触与非真实感渲染、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。

学习说明：

Pixel Art Aesthetics 是一个把 3D 解析几何转译成手绘像素艺术的多 pass shader。Buffer A 只负责求交并输出材质、亮度、抖动和高光数据；Buffer B 根据邻域和调色板规则生成像素描边、离散明暗和 Bayer 抖动；Image pass 再叠加扫描线和 RGB 荫罩。它是学习“风格化不是降分辨率，而是规则化美术判断”的好案例。

学习要点：
- 风格化 pipeline 可以拆成三层：Buffer A 输出低分辨率几何信息，Buffer B 执行像素美术规则，Image pass 模拟 CRT 显示。
- Buffer A 不急着出最终颜色，而是输出材质 ID、漫反射亮度、dither 强度和高光强度，供美术映射阶段决策。
- 像素艺术的关键是调色板、轮廓、离散明暗和 Bayer 抖动，不只是降低分辨率。
- 曲面用抖动表现体积，平面保持干净色块；不同几何类型应使用不同像素规则。
- CRT scanline/slot mask 是最终显示层，应能独立关闭，避免把显示器效果误当像素美术主体。

练习方向：
- 先做低分辨率 Buffer A，只输出材质 ID、亮度、曲面标记和高光，不做最终颜色；确认像素网格、相机投影和几何语义已经固定，避免后面调色时掩盖 G-buffer 错误。
- 在 Buffer A 中把平面、曲面、边缘、高光分别编码到不同通道，单独截图记录。这个 shader 的关键不是“把画面降分辨率”，而是先把几何信息变成可供像素画规则使用的离散语义。
- Buffer B 用小调色板、四邻域描边和 Bayer matrix 把几何信息转成像素画；建议分别输出轮廓层、填色层、抖动层和高光层，观察每一层对最终像素风格的贡献。
- 平面和曲面要使用不同策略：平面保持干净色块和少量边线，曲面用 dithering 表现明暗层次；如果所有表面都做平滑渐变，会变成低清 3D，而不是像素画。
- 练习调色板替换：固定几何和亮度，只换 4 色、8 色、16 色 palette，观察画面风格如何变化；再反过来固定 palette 替换几何体，验证管线学到的是风格规则而不是固定 demo 画面。
- CRT scanline、slot mask、屏幕曲面和暗角必须作为最后的显示器后处理层单独加入，并提供关闭开关；评估像素画规则时先关闭 CRT，否则 scanline 会遮蔽轮廓和 dithering 的真实效果。
- 做一次分辨率扫描：低分辨率网格从 80、120、160、240 像素宽逐步变化，记录轮廓可读性和图案细节的临界点；像素画 shader 的关键参数往往是逻辑分辨率而不是屏幕分辨率。
- 最后把文档结论写成“几何 G-buffer 到像素画规则再到 CRT 显示”的三段式管线。它不是简单 posterize，也不是只靠 CRT 滤镜制造复古感，而是用离散语义约束颜色、边线和抖动。

## 其他信息

### 可复用技巧

- 风格化 pipeline 可以把“几何信息”和“美术映射”拆成两个 buffer。
- 像素艺术的关键是调色板、轮廓和明暗离散，不只是 low-res。
- 曲面和硬平面的着色规则应该不同。
- 邻域采样是做像素描边、内线和抗锯齿的核心工具。
- CRT 后处理应放在最终 pass，便于独立开关和调参。

### 局限

- 只处理孤立简单几何体，重叠物体、深度排序和内部轮廓还很有限。
- 没有真实纹理或复杂材质，调色板规则较固定。
- Bayer 抖动适合干净 demo，复杂表面可能需要噪声图案或手绘 normal map。
- CRT 质感会改变颜色判断，做美术评估时应能单独关闭。

### 二次复查记录

### 学习定位

这个案例适合放在“风格化渲染流水线”。它不是把画面降分辨率后套滤镜，而是把 3D 几何信息、像素美术规则和 CRT 显示效果拆成三个阶段，清楚展示风格化应该在哪些信息层做判断。

### 源码确认

`common.glsl` 用 `IRES=(16,9)*5` 固定低分辨率内部画布，`TILES=2` 做布局。Buffer A 用 `IntersectUnitCube`、`IntersectSphere`、`IntersectXUnitCylinder`、`IntersectCone` 做解析求交，输出材质、亮度、dither 和 spec。Buffer B 读取四邻域，使用两组 palette、Bayer matrix、outline 和亮部边缘规则生成像素画。Image pass 再做 scanline、slot mask、屏幕曲率和 ACES 选项。

### 和相邻案例的区别

和普通后处理像素化相比，它在像素化之前保留了材质、光照和邻域语义；和完整 NPR 管线相比，它的几何很简单，但规则非常清晰。它特别适合说明“像素艺术风格来自离散调色、轮廓和图案化明暗，而不是分辨率本身”。

### 学习建议

建议按 pass 学：先只显示 Buffer A，看每个通道表示什么；再打开 Buffer B，观察 outline 和 Bayer 如何改变读形；最后再加 CRT。做前端预览时最好提供关闭 CRT 的开关，否则学习者容易把显示器效果误认为像素画主体规则。

### 质量审计记录

- 分类确认：应放入材质/后处理/风格化渲染的核心案例。它不是简单 pixelate，而是低分辨率 G-buffer、像素美术规则和 CRT 显示三个阶段。
- 技术可信度：现有分析准确拆出了 Buffer A 结构信息、Buffer B 调色板/描边/Bayer、Image CRT 扫描线和 slot mask。需要在手册中强调 CRT 是显示层，不是像素画主体规则。
- 学习价值：适合讲“风格化渲染需要信息分层”。学习者可从几何语义到美术映射，再到显示器模拟，理解每层负责不同判断。
- 对照关系：可与普通低分辨率后处理、Gameboy 屏幕、CRT shader 和 NPR 轮廓案例并排；本例的优势是管线边界清楚。
