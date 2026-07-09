# Tileable Perlin-Worley 3D

```yaml
id: 3dVXDc
name: Tileable Perlin-Worley 3D
author: piyushslayer
source_url: https://www.shadertoy.com/view/3dVXDc
local_folder: assets/love-top-1000/000180-3dVXDc-Tileable_Perlin-Worley_3D
render_sample: artifacts/render-samples/3dVXDc-Tileable_Perlin-Worley_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个噪声诊断面板，被蓝色竖线分成五列。左侧是 Perlin-Worley，后面三列是不同频率的 Worley FBM，最右列是通过重映射得到的云形状遮罩。它不是完整云景，而是体积云纹理生成流程的可视化。

## 代码理解

Common 是核心，包含 tileable 版本的 `gradientNoise`、`worleyNoise`、`perlinfbm`、`worleyFbm` 和 `remap`。tileable 的关键是对网格点和 neighbor id 使用 `mod(..., freq)`，让三维噪声在频率周期处闭合。

Buffer A 把 3D 噪声的一个切片写进 RGBA：`r` 是 Perlin-Worley，`g/b/a` 是三档 Worley FBM。鼠标 y 方向选择 `128` 层切片之一。Image pass 读取 Buffer A，把五种结果横向排列：第一列显示 `r`，中间三列显示 `g/b/a`，最后用 `wfbm` 重映射 `perlinWorley` 并加 coverage 阈值，模拟 GPU Pro / Horizon Zero Dawn 风格的体积云 shape texture。

## 重写简介

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

## 可复用技巧

- 3D 噪声要可平铺，哈希取样点必须按频率周期 `mod`。
- 体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。
- 诊断 shader 应直接并排展示中间通道，方便调参。
- 鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

## 局限

- 这里展示的是噪声切片，不包含真实体积 raymarch 和光照。
- Shadertoy 只有 2D buffer，不能直接替代生产管线中的 3D texture asset。
- 频率、coverage 和 remap 阈值固定，作为云系统还需要天气图、高度剖面和光照模型。

## 二次复查记录

这条应放进“体积云形状纹理资产”章节。它的价值不是最终云景，而是把生产管线里常见的 3D cloud shape texture 拆成可观察的中间结果：Buffer A 把当前 z 切片的低频 Perlin-Worley 和三档 Worley FBM 打包到 RGBA，Image pass 再把这些通道横向展开成五列诊断视图。

可平铺性来自两个层面。`gradientNoise` 对八个角点 hash 前使用 `mod(p + offset, freq)`，`worleyNoise` 对 neighbor cell id 也使用 `mod(id + offset, freq)`，所以噪声在频率周期边界能闭合。`floor(m.y*slices)/slices` 让鼠标 y 选择 128 层中的离散 z 切片，便于检查整张 3D texture 在不同深度下是否连续。

教学上要强调 `col.r` 的生成方式：先把 Perlin fBm 变成 billowy noise，再用低频 Worley 作为重映射下界，得到内部有泡状空洞的主体云形。最后一列的 cloud mask 又用 Worley FBM 做 erosion，并用 `.85` coverage 阈值压出云团边界。它适合讲“云不是直接渲出来的，而是先设计密度场资产，再由体积 marcher 消费”。

## 后续复查重点

- 标签建议：体积云资产、tileable 3D noise、Perlin-Worley、Worley erosion、RGBA 打包、切片诊断。
- 手册中应画出 `3D noise slice -> RGBA shape texture -> 预览列 -> 云体 raymarch 输入` 的资产链路。
- 应与完整云渲染区分：本条只负责密度纹理，不负责散射、阴影和高度天气模型。

## 质量审计记录

审计结论：这篇应归入 tileable 3D cloud-shape texture generation / Perlin-Worley RGBA packing / slice diagnostic view。它是体积云密度资产生成器，不是云体光照 renderer。

教学手册中建议强调可平铺性：`gradientNoise` 和 `worleyNoise` 都在 hash/neighbor cell 前对网格点做 `mod(..., freq)`，保证 3D 噪声在周期边界闭合；Buffer A 写当前 z slice，`r` 为 Perlin-Worley 主形，`g/b/a` 为三档 Worley FBM erosion。Image pass 横向展示 r/g/b/a 和最终 coverage mask，让读者看到云 shape texture 的每个通道如何参与。

质量边界：源码未见明确许可证。Shadertoy 里只是用 2D buffer 模拟 3D texture 切片，生产中仍需真正 3D texture、weather map、高度剖面、散射和阴影；这篇只负责密度场资产思路。
