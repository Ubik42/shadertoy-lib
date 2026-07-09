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

## 视觉判断

截图呈现为一大片柔和的铜色、肉色和青绿色云纹表面，没有明显头部轮廓。根据源码功能，这可能是当前视角/模式下的 close material view 或体位移表面局部，而不是完整头像展示。

## 代码理解

这是一个“把 polymesh/SDF 烘成体数据再做体位移”的复杂实验。Cube A 用 `mHead` 在 cubemap 各面写入头部 SDF 体数据，Common 提供 cubemap face 与 3D 空间之间的 `texToSpace`、`spaceToTex` 和 `mapTex`。Image pass 再通过 `mHead` 从 cubemap 读取头部距离场。

`calcDisplacement` 用 fBm/纹理在模型可见区域制造细节位移，`map` 会在靠近头部表面时把位移叠回距离。`calcNormal` 多步采样位移后的距离场，`softshadow` 和 `calcAO` 增加光照层次。按描述可用 `f` 切换 flesh 版本，`l` 关闭 texture loop，鼠标点击 closeup。这个 shader 的重点是体数据 SDF 与表面位移材质，而不是截图中的抽象色块。

## 重写简介

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

## 可复用技巧

- cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。
- 体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。
- `mapTex` 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。
- 按键切换材质/纹理 loop 对材质研究很有价值。

## 局限

- 源码中未看到明确许可声明。
- 本地截图没有清晰显示完整头部，应补充其他相机/按键状态截图。
- 这个样本应归为 volume-SDF material experiment，而不是普通抽象纹理。

## 二次复查记录

Copper / Flesh 的学习价值在于它绕过了 Shadertoy 没有 3D texture 写入的限制。Common 把 cubemap 的 6 个面、每个面的 8x2 子块、以及 RGBA 四个通道合起来，当成一个单通道体纹理来用。`texToSpace` 负责把 cubemap 像素和通道映射到 3D 体素坐标，`spaceToTex` 反向把 3D 点转换成 cubemap 采样方向和通道，`mapTex` 再做 z 向线性插值。

Cube pass 的职责是“烘焙模型”。源码里 `mHead` 用大量 ellipsoid、capsule、cone、box、smooth min/max 组合出头部、嘴唇、鼻子、眼睑、耳朵等 SDF 结构，然后 `mainCubemap` 把四个体素切片的距离值一次写到 RGBA。写入后如果上一帧已有非零值就复用，避免每帧重新计算复杂头部 SDF。这是把昂贵 procedural model 转成可缓存体数据的典型做法。

Image pass 再把这个体数据当作被 raymarch 的模型。`mHead` 从 cubemap 读取基础 SDF，靠 `calcDisplacement` 把 Buffer A 生成的 fbm/domain-warp 纹理投到可见表面附近，并把位移加回距离场。命中后重新采样法线、AO、soft shadow；铜模式用反射 cubemap 和青铜色混合，flesh 模式则根据全局位移量 `g_disp` 调肉色、暗红和孔洞边缘。

这个 shader 的独特亮点不是“头像长得像不像”，而是完整展示了“程序 SDF -> 体数据缓存 -> 体位移材质 -> 重新光照”的生产链。迁移时可以把 cubemap 体纹理工具单独抽出来，用来缓存任何昂贵 SDF、距离场 logo、扫描体素或低分辨率 collision field；材质层则可以换成岩石、腐蚀金属、皮肤、珊瑚或黏菌表面。

## 质量审计记录

审计结论：这篇应归入 volume-SDF cache / cubemap-as-3D-texture / displaced material pipeline。截图当前像纹理云图，但学习价值在于 Common、Cube A、Buffer A、Image 四段组成的体数据生产链。

教学手册中建议按数据流拆：Common 的 `texToSpace`/`spaceToTex`/`mapTex` 把 6 面 cubemap、子块和 RGBA 通道拼成可读写的伪 3D texture；Cube A 用复杂 `mHead` 程序 SDF 烘焙头部体距离，并通过上一帧复用避免重复计算；Buffer A 生成 fbm domain-warp 纹理；Image 从 cubemap 读取 `mHead`，在近表面用 `calcDisplacement` 叠位移，再重新求法线、AO、soft shadow 和铜/肉材质。

质量边界：源码未见明确许可证，且引用 Arnold volume displacement 文章、bp Turbulence、Morgan McGuire noise、IQ/其他 SDF 工具。前端截图应标注“当前预览不代表完整头部形态”，教学书中要把它放在系统管线章节，而不是按抽象纹理归类。
