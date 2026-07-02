# Starleidoscope

```yaml
id: ftt3R7
name: Starleidoscope
author: DanielXMoore
source_url: https://www.shadertoy.com/view/ftt3R7
local_folder: assets/love-top-1000/000185-ftt3R7-Starleidoscope
render_sample: artifacts/render-samples/ftt3R7-Starleidoscope.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫蓝色星空万花筒，中轴左右对称，中心有暗三角形/隧道感，两侧布满红蓝星点和紫色 flare。左下角显示 `image:music`，真实动画会受音乐采样影响。

画面很像 The Art of Code 风格的星层教程：多层星点、旋转、镜像和 hue shift。

## 代码理解

单 Image pass，输入 music。`Star` 画带十字 flare 的星点，`Hash21` 给 cell 随机，`StarLayer` 在当前格子和邻域格子中放置随机星，按 `size`、`flare` 和音频采样调整色相。

`mainImage` 对 UV 做 kaleidoscope/镜像折叠、多次旋转，并叠加 5 个 star layer。`texture(iChannel0, vec2(0.25,0.))` 读取音乐通道影响 hue shift，使星空随音频闪烁/变色。

## 重写简介

一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。

## 可复用技巧

- `Star + StarLayer + Hash21` 是构建程序星空的基础三件套。
- 万花筒效果通常先做坐标折叠，再叠多层星点。
- 音频输入可只控制 hue/亮度，保持无音频时结构仍然可见。
- 多层 `scale + fade` 能让平面星点产生深度感。

## 局限

- 截图只能验证视觉结构，不能验证音乐驱动的时间响应。
- 画面依赖高密度点状细节，压缩后容易损失星点层次。
- 作为教程派生条目，知识库应保留原始学习来源提示。
