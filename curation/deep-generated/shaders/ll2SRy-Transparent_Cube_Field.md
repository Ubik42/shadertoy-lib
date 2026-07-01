# Transparent Cube Field

```yaml
id: ll2SRy
name: Transparent Cube Field
author: Shane
source_url: https://www.shadertoy.com/view/ll2SRy
local_folder: assets/love-top-1000/000218-ll2SRy-Transparent_Cube_Field
render_sample: artifacts/render-samples/ll2SRy-Transparent_Cube_Field.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个透明、颗粒化的立方体峡谷，方块表面像半透明玻璃或磨砂铜色体素墙，中间有一个反射球悬在空间里。画面有明显噪点和模糊，这是作者刻意用 jitter 和累积近表面值做出的 demo-art 风格。

## 代码理解

这是单 image pass，无外部输入。`hash33` 根据格子坐标给每个立方体一点偏移，`map` 在重复空间里生成圆角立方体距离，注释明确说圆角/凸面比完全平面更能捕捉光。主循环沿 ray 前进 56 步，不是传统“命中就停”的 SDF 渲染，而是在接近表面阈值时累积颜色和距离。

这种做法模拟了透明体积：ray 会穿过多个近表面层，颜色按距离、表面接近度和雾化衰减不断叠加。单位 ray 还被 hash jitter 扰动，用来隐藏层状伪影，并让透明场更柔软。场景中的反射球主要作为视觉焦点，让透明 cube field 有尺度参照。

## 重写简介

一个低成本透明立方体体积场。shader 在重复空间生成带轻微随机偏移的圆角立方体，raymarch 时不只找最近命中，而是在靠近表面时持续累积颜色和雾化，从而得到穿透多个透明方块的效果。

## 可复用技巧

- 透明/体积感可以通过“近表面累积”近似，不必真正排序所有交点。
- 对 ray 加少量 jitter 能减少层状伪影，也会带来艺术化颗粒感。
- 重复立方体场要加 cell offset，否则画面会太机械。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 作者注释提到多处灵感来源和相关 shader，整理分类时应保留“demoscene/透明体积近似”脉络。
