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

## 二次复查记录

这条要明确归入“伪透明体积 / 近表面积累”，而不是传统透明材质。源码注释已经说明它没有真实折射、没有 ray bending，也没有对所有交点做排序。视觉上的玻璃/云雾感来自另一套近似：ray 每一步检查自己离 SDF 表面有多近，落入阈值壳层时就累积一次颜色和 alpha；穿过很多圆角立方体后，这些壳层贡献叠在一起，形成半透明体积感。

圆角立方体的写法也有教学价值。`map` 先把空间重复到 cell 内，再用 `max(abs(p).x, abs(p).y, abs(p).z)` 形成 cube 主体，同时混入 `dot(p,p)` 的球面项，让边缘和角更凸。作者注释里提到凸面更容易捕捉光，这正是画面能成立的原因：完全平的透明格子在这种粗糙 march 下会显得死板，微凸表面能提供方向变化和亮度变化。

这条适合讲“艺术近似”与“物理透明”的差别。它不是正确的玻璃算法，却很适合实时 shader：没有多重交点排序，没有复杂折射，只用 SDF 距离和阈值厚度制造可控的空间层次。jitter 会带来颗粒和模糊，但同时也削弱固定步长导致的条纹。

## 后续复查重点

- 标签建议：透明近似、近表面积累、重复圆角立方体、ray jitter、体积壳层、demoscene。
- 教学中应明确：这不是 physically correct transparency，不能直接替代折射玻璃。
- 可与真实透明排序、SDF fog、volume raymarch 放在同一章对比。

## 质量审计记录

审计结论：这篇应归入 pseudo-transparent volume / near-surface shell accumulation / demoscene approximation。作者注释明确说这不是真正透明，因为没有 ray bending、交点排序或真实折射。

教学手册中建议讲“为什么不像玻璃却有透明感”：`map` 用 `fract(p+hash33(floor(p))*.2)-.5` 生成带 cell offset 的重复空间，再用 `max(abs(p))` 混合 `dot(p,p)` 做微凸圆角 cube；主循环 56 步不追求命中停下，而是当 `abs(d)` 落入阈值壳层 `thD` 时累积 `aD*aD*(3.-2.*aD)/(1.+t*t*.25)`，穿过多层壳后形成半透明堆叠。`rd *= 0.985 + hash33(rd)*.03` 的 ray jitter 则隐藏层状伪影。

质量边界：源码未见明确许可证，并有 Fabrice Neyret、Duke/Las 等灵感来源说明。学习书应把它放在艺术透明近似章节，与物理折射、排序透明和体积 fog 明确区分。
