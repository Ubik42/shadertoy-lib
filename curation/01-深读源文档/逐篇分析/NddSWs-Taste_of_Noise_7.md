# Taste of Noise 7

```yaml
id: NddSWs
name: Taste of Noise 7
author: leon
source_url: https://www.shadertoy.com/view/NddSWs
local_folder: assets/love-top-1000/000474-NddSWs-Taste_of_Noise_7
render_sample: artifacts/render-samples/NddSWs-Taste_of_Noise_7.png
deep_status: reviewed_visual_and_code_organic_sdf_noise_feedback_quality
```

## 简介

一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。

## 视觉理解

截图是高密度的有机彩色图案，中心有黄绿色羽状/花蕊形结构，周围布满类似珊瑚、花瓣、菌丝和火焰边缘的重复纹理。它不是在画具体物体，而是在展示“噪声 + 折叠 + SDF”的有机形态生成能力。

画面复杂但不混乱，原因是中心射线方向、调色板和重复空间把图案压回一个统一构图。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 只负责显示 Buffer A。Common 放 hash、平滑最小值和旋转矩阵。真正内容在 Buffer A。

`map(vec3 p)` 先做 5 单位网格重复，再用 `cell` 的 hash 给每个格子不同相位。循环里反复对 `p.xz` 折叠、平移、旋转，用球体距离和平滑混合积累出一个 kaleidoscopic SDF。`material` 全局变量随局部形状更新，最后用 IQ cosine palette 按 material 和位置染色。主函数只走 30 步 raymarch，并用每像素 white noise 做 dithering，避免带状硬边。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：进阶样本。

学习说明：

一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。

学习要点：
- 复杂度来自重复网格、`abs` 折叠、旋转、球体 SDF 和 `smin` 的组合，而不是某个具体植物或生物模型。
- 每个 cell 的 hash 相位让局部结构有差异，重复空间提供数量，折叠和 smooth min 提供分枝与柔软融合。
- 全局 `material` 在 `map()` 内随 shape/scene 的混合更新，把几何生成过程直接转化为调色依据。
- 30 步左右的 raymarch 加 white-noise dithering，把低步数误差和细碎结构柔化成颗粒感。
- 上一帧反馈和余弦 palette 提供残影与颜色秩序，让抽象有机图案复杂但不完全随机。

练习方向：
- 第一阶段在重复 cell 内放一个球体 SDF。用 hash 给每个 cell 不同相位、局部旋转、尺度和颜色，输出 cell id、局部坐标和球体距离，确认重复空间不是机械复制。
- 第二阶段加入折叠循环。逐步添加 `abs(p.xz)` 折叠、旋转、平移和缩放，从 1 次循环增加到多次循环，观察单个球体如何变成花状、菌丝状或珊瑚状分枝。每个迭代数都保存切片图。
- 第三阶段用 `smin` 柔和融合。把多个 shape 通过 smooth min 合并，同时显示原始 min、smin 权重和融合后距离。柔和融合是硬几何变成有机形态的关键。
- 第四阶段同步更新 `material`。在距离场混合过程中同步更新材质值，让 palette 颜色跟着几何层级变化；对比“材质随几何更新”和“最终按位置查色”两种方法。几何和颜色要共享层级。
- 第五阶段降低 raymarch 步数并加 dithering。比较无抖动 banding、弱 white-noise 颗粒、强抖动糊化和稳定多采样四种状态。这个案例能说明低步数误差也可以被风格化成颗粒质感。
- 第六阶段加入上一帧反馈。做无反馈、短残影、长残影三版，记录复杂抽象有机图案如何靠重复、折叠、材质秩序和时域柔化保持可读。
- 第七阶段输出调试图。至少保存 cell id、fold iteration、shape distance、smin 权重、material、ray step 和最终 palette 六张图，帮助读者理解复杂度从哪里来。
- 第八阶段做参数族。制作花簇、珊瑚、菌丝、羽状生物四组参数，验证它不是具体生物模拟，而是有机 SDF 形态生成。源码许可表述不是标准开源许可证，知识库中学习结构，复用整段代码需谨慎。

### 学习拆解与前端展示补充

- 推荐学习定位：这是有机 SDF 折叠和噪声形态样本，适合放在空间重复、折叠、smooth min 和 palette 之后学习。
- 前端调试通道：cell id、fold iteration、shape distance、smin 权重、material、ray step、dithering 和 feedback 残影都应能切换。
- 教学重点：不要追问它模拟什么生物，重点看重复提供数量、折叠提供分枝、smin 提供柔软融合、material 提供颜色秩序。
- 参数族建议：花簇、珊瑚、菌丝、羽状生物四套 preset 能说明同一结构如何生成不同有机语汇。
- 前端展示建议：做成“Organic SDF Noise Lab”，用分步开关和参数族展示抽象有机图案如何从折叠距离场生成。

## 其他信息

### 可复用技巧

- 对 SDF 空间做重复和折叠，可以快速生成“自然但非具体”的有机花纹。
- 用全局 `material` 记录距离场内部状态，可把几何生成过程转化成颜色。
- 少步数 raymarch 加随机距离扰动，能让复杂纹理更柔和。

### 局限

- 语义非常抽象，难以从代码直接映射到明确物体。
- 图案依赖随机和折叠参数，改动小参数会大幅改变视觉。
- 适合作为风格/纹理样本，不适合作为可控场景样本。

### 二次复查记录

这篇适合放在“有机抽象 SDF/噪声形态”的章节。它不是在模拟真实生物，而是用空间重复、折叠和 smooth min 生成一种“像花、像菌丝、像珊瑚”的视觉语法。学习时不要急着追问它画的是什么，应该关注它如何让抽象形态保持中心构图、层次和颜色秩序。

Buffer A 是实际画面，Image 只显示 Buffer A。`map()` 先把空间放进重复网格，格子 ID 经 hash 后给每个 cell 不同相位；循环中反复折叠 `p.xz`、旋转、平移，并用球体距离/局部 shape 和当前 `scene` 做 `smin`。这些操作会产生类似万花筒的重复枝杈，但 smooth min 又让形体边界互相融合，所以不是硬几何拼接。

全局 `material` 是很值得学的小技巧。它不是单独的材质 ID，而是在 `map()` 内部随着 shape 和 scene 的混合程度更新：`material = mix(material, float(index), smoothing(...))`。最终着色时用 `material`、`length(pos)` 和余弦 palette 生成颜色，于是颜色和几何生成过程绑定，复杂纹理不会完全随机。

raymarch 只有约 30 步，并且在 march 中加入 white-noise dithering，让细碎结构和低步数误差变成柔和颗粒，而不是明显 banding。最后还把当前结果和上一帧 `texture(iChannel0) - 0.01` 做 max，形成轻微残影。教学中可把它作为“抽象程序纹理如何保持审美控制”的案例：重复/折叠提供复杂度，中心射线和 palette 提供秩序，dither/反馈提供柔化。

### 质量审计记录

这篇可以进入“有机 SDF 折叠与噪声形态”章节。它的画面像花簇、珊瑚、菌丝和羽状生物，但源码没有在模拟具体生物结构，而是在重复空间里用 SDF 球体、折叠、旋转和平滑并集制造大量近自然形态。学习标签应偏向“抽象有机纹理 / SDF 形态生成 / 程序审美控制”，而不是植物、海底或粒子。

源码结构很清楚：Common 只提供 `hash13`、`smin`、`smoothing`、`rot` 和重复宏；Buffer A 才是主体；Image pass 只是显示 Buffer A。`map()` 先按 5 单位网格重复空间，`cell` 和 `hash13(cell)` 给每个格子不同时间相位；循环内反复 `abs(p.xz)` 折叠、旋转三组平面，再用球体距离和 `smin(scene, shape, 1.*a)` 合成。`material` 在距离场混合过程中同步更新，最终颜色通过余弦 palette 绑定到几何层级。

它很适合教学“复杂度从哪里来”：空间重复提供数量，折叠提供分枝，smooth min 让硬几何变成柔软有机形，white-noise dithering 和上一帧反馈让低步数 raymarch 变得柔和。源码注明“licensed under hippie love conspiracy”，不是标准开源许可证；知识库中可学习技术结构，但复用整段代码时需要谨慎。
