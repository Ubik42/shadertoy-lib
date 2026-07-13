# Copper / Flesh

```yaml
id: WljSWz
name: Copper / Flesh
author: tdhooper
source_url: https://www.shadertoy.com/view/WljSWz
local_folder: assets/love-top-1000/000223-WljSWz-Copper_Flesh
render_sample: artifacts/render-samples/WljSWz-Copper_Flesh.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

## 视觉理解

截图呈现为一大片柔和的铜色、肉色和青绿色云纹表面，没有明显头部轮廓。根据源码功能，这可能是当前视角/模式下的 close material view 或体位移表面局部，而不是完整头像展示。

## 代码理解与教学拆解

### 当前代码阅读

这是一个“把 polymesh/SDF 烘成体数据再做体位移”的复杂实验。Cube A 用 `mHead` 在 cubemap 各面写入头部 SDF 体数据，Common 提供 cubemap face 与 3D 空间之间的 `texToSpace`、`spaceToTex` 和 `mapTex`。Image pass 再通过 `mHead` 从 cubemap 读取头部距离场。

`calcDisplacement` 用 fBm/纹理在模型可见区域制造细节位移，`map` 会在靠近头部表面时把位移叠回距离。`calcNormal` 多步采样位移后的距离场，`softshadow` 和 `calcAO` 增加光照层次。按描述可用 `f` 切换 flesh 版本，`l` 关闭 texture loop，鼠标点击 closeup。这个 shader 的重点是体数据 SDF 与表面位移材质，而不是截图中的抽象色块。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。

学习说明：

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

学习要点：
- cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。
- 体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。
- mapTex 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。
- 按键切换材质/纹理 loop 对材质研究很有价值。
- 完整管线是“程序 SDF 头部 -> cubemap 体缓存 -> 近表面位移 -> 重新求法线/遮蔽/材质”，不是单一抽象纹理。

练习方向：
- 第一阶段先画数据地址图。把 cubemap 的 6 个面、每个面的子块、RGBA 四个通道和 z slice 之间的关系画出来，标注 `texToSpace` 与 `spaceToTex` 的正反映射。这个图比直接看复杂头像 SDF 更重要，因为核心能力是把 cubemap 当伪 3D texture。
- 第二阶段做一个极小测试体缓存。先用球、圆角盒或简单 logo SDF，在 Cube pass 中写入低分辨率距离值，再在 Image pass 中读回并 raymarch。用切片调试图确认写入和读取坐标一致，再进入复杂模型。
- 第三阶段实现 `spaceToTex`/`mapTex` 读回流程。加入 z 向线性插值，专门检查 cubemap face seam、镜像方向、边界 clamp 和采样出血。可以用棋盘体数据或坐标色体数据测试映射错误，而不是直接用头像这种难判断的形体。
- 第四阶段把昂贵 procedural SDF 烘焙成体数据。先计算一次复杂形体距离，再复用上一帧或缓存数据，比较每帧重算与体缓存读回的成本差异。这个练习对应“程序 SDF -> 体数据缓存”的生产思路。
- 第五阶段在近表面叠加 fBM/domain-warp displacement。比较原始体缓存、位移后表面、重新计算法线、AO 和 soft shadow 的差异，记录位移对轮廓、孔洞、遮蔽和材质信号的影响。
- 第六阶段切换 copper/flesh 两套材质，并可视化 `g_disp`、厚度、遮蔽值或粗糙度来源。最终文档应把管线写成“程序 SDF 头部 -> cubemap 体缓存 -> 近表面位移 -> 重新求法线/遮蔽/材质”，而不是按抽象纹理来学。
- 增加 cubemap-as-volume atlas viewer。显示 6 个 face、子块布局、RGBA 通道、z slice、`texToSpace`/`spaceToTex` 正反映射和 seam 风险。
- 做 Cube pass baking 面板。复杂 `mHead` 程序 SDF、四切片 RGBA 写入、上一帧复用、体缓存距离值和单帧重算成本对照。
- 建 `mapTex` 读回调试。3D 点、cubemap 采样方向、通道选择、z 线性插值、face seam、mirror/clamp 和坐标色测试体逐项显示。
- 做 displacement/material pipeline。原始体 SDF、Buffer A fBM/domain-warp、近表面位移、重算法线/AO/soft shadow、copper/flesh 材质和 `g_disp` 信号逐层显示。
- 前端展示建议：提供 cubemap-volume layout diagram、baked-SDF slice viewer、mapTex sampler debugger、displacement-material layer peel、preview-limited badge 和“体数据管线非普通抽象纹理”提示。

## 其他信息

### 可复用技巧

- cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。
- 体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。
- `mapTex` 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。
- 按键切换材质/纹理 loop 对材质研究很有价值。

### 局限

- 源码中未看到明确许可声明。
- 本地截图没有清晰显示完整头部，应补充其他相机/按键状态截图。
- 这个样本应归为 volume-SDF material experiment，而不是普通抽象纹理。

### 二次复查记录

Copper / Flesh 的学习价值在于它绕过了 Shadertoy 没有 3D texture 写入的限制。Common 把 cubemap 的 6 个面、每个面的 8x2 子块、以及 RGBA 四个通道合起来，当成一个单通道体纹理来用。`texToSpace` 负责把 cubemap 像素和通道映射到 3D 体素坐标，`spaceToTex` 反向把 3D 点转换成 cubemap 采样方向和通道，`mapTex` 再做 z 向线性插值。

Cube pass 的职责是“烘焙模型”。源码里 `mHead` 用大量 ellipsoid、capsule、cone、box、smooth min/max 组合出头部、嘴唇、鼻子、眼睑、耳朵等 SDF 结构，然后 `mainCubemap` 把四个体素切片的距离值一次写到 RGBA。写入后如果上一帧已有非零值就复用，避免每帧重新计算复杂头部 SDF。这是把昂贵 procedural model 转成可缓存体数据的典型做法。

Image pass 再把这个体数据当作被 raymarch 的模型。`mHead` 从 cubemap 读取基础 SDF，靠 `calcDisplacement` 把 Buffer A 生成的 fbm/domain-warp 纹理投到可见表面附近，并把位移加回距离场。命中后重新采样法线、AO、soft shadow；铜模式用反射 cubemap 和青铜色混合，flesh 模式则根据全局位移量 `g_disp` 调肉色、暗红和孔洞边缘。

这个 shader 的独特亮点不是“头像长得像不像”，而是完整展示了“程序 SDF -> 体数据缓存 -> 体位移材质 -> 重新光照”的生产链。迁移时可以把 cubemap 体纹理工具单独抽出来，用来缓存任何昂贵 SDF、距离场 logo、扫描体素或低分辨率 collision field；材质层则可以换成岩石、腐蚀金属、皮肤、珊瑚或黏菌表面。

### 质量审计记录

审计结论：这篇应归入 volume-SDF cache / cubemap-as-3D-texture / displaced material pipeline。截图当前像纹理云图，但学习价值在于 Common、Cube A、Buffer A、Image 四段组成的体数据生产链。

教学手册中建议按数据流拆：Common 的 `texToSpace`/`spaceToTex`/`mapTex` 把 6 面 cubemap、子块和 RGBA 通道拼成可读写的伪 3D texture；Cube A 用复杂 `mHead` 程序 SDF 烘焙头部体距离，并通过上一帧复用避免重复计算；Buffer A 生成 fbm domain-warp 纹理；Image 从 cubemap 读取 `mHead`，在近表面用 `calcDisplacement` 叠位移，再重新求法线、AO、soft shadow 和铜/肉材质。

质量边界：源码未见明确许可证，且引用 Arnold volume displacement 文章、bp Turbulence、Morgan McGuire noise、IQ/其他 SDF 工具。前端截图应标注“当前预览不代表完整头部形态”，教学书中要把它放在系统管线章节，而不是按抽象纹理归类。
