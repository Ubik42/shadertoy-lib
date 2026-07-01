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
