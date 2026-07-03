# Over the Moon

```yaml
id: 4s33zf
name: Over the Moon
author: BigWIngs
source_url: https://www.shadertoy.com/view/4s33zf
local_folder: assets/love-top-1000/000152-4s33zf-Over_the_Moon
render_sample: artifacts/render-samples/4s33zf-Over_the_Moon.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是月夜冬季树林。远处有白色月亮和雾状山林，前景是深色树影，整体冷蓝灰色、层次清晰。

## 代码理解

单 Image pass，外部有 SoundCloud musicstream 输入但图像逻辑不依赖采样。画面完全由 2D SDF/shape composition 构成。`skewbox` 用四条 smoothstep 组成倾斜矩形，`pine` 叠多个 skewbox 画松树树冠和树干，并额外画几段 shadow。

`landscape` 是层级森林生成器。它用 `getheight` 的多频 sin 得到地平线高度，再按 x 分段 hash 生成树的位置和高度，在每一层中把地形 silhouette 与松树 alpha 合成。主函数循环 10 层，从远到近逐步改变 `dist` 和 `height`，每层颜色按月光和深度混合，形成雪林纵深。

背景由 `gradient`、`moon`、`moonglow` 和 `stars` 组成。月亮用两个圆相减做缺口，星星用高次 hash 亮点和 twinkle。最后加前景大 silhouettes，把月夜场景压出景深。

## 重写简介

一个纯 2D 月夜冬林 shader。它用倾斜矩形拼松树，用多层正弦地形和 hash 树高堆出森林深度，再叠加月亮、星星和月光雾。

## 可复用技巧

- 2D 树可由几层 skewed box 构成，比贴图更轻。
- 多层 `landscape` 从远到近 alpha 合成，是快速做森林纵深的有效方式。
- 月亮缺口可以通过两个圆形 mask 相减完成。
- 星星用高幂 hash 值能得到稀疏亮点。

## 局限

- 树和山都是平面剪影，没有真实透视或体积。
- 音乐输入只作为作品附带素材，图像没有音频响应。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用外部音乐，复用需核对两类授权。

## 二次复查记录

复查日期：2026-07-03

复查确认：这是纯 2D shape composition 月夜树林，不依赖音频。metadata 中的 SoundCloud `musicstream` 只是页面配乐；源码没有使用 `iChannel0`、FFT 或 `iChannelTime[0]` 控制画面。

补充源码依据：

- `skewbox()` 用 smoothstep 拼倾斜矩形，是松树构件的基础。
- `pine()` 叠多段 skewbox 画树冠、树干和阴影。
- `getheight()` 用多频正弦生成地形高度。
- `landscape()` 按 x 分段 hash 出树的位置和高度，再把地形 silhouette 与松树 alpha 合成。
- 主函数循环 10 层 landscape，逐层降低 `dist` 和 `height`，从远到近叠出森林纵深。
- `moon()` 用两个圆 mask 相减做月亮缺口，`stars()` 用高次 hash 和 twinkle 生成稀疏星点。

学习价值：

- 这是 2D 场景构图的高性价比参考：剪影、分层、月光渐变和前景压暗都很清晰。
- 可作为“无贴图森林/雪夜/月夜”生成的基础模板。
- 复用时同样要保留 CC BY-NC-SA 3.0 授权注意。
