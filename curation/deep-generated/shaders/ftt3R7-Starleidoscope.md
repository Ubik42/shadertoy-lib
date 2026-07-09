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

## 二次复查记录

这条应归入“程序星层与万花筒折叠”章节。`Star` 用 `0.02/d` 做星核，再用 `abs(uv.x*uv.y)` 构造十字 flare，并旋转 45 度叠第二组射线。`StarLayer` 在当前 cell 和 8 个邻近 cell 中放置随机星点，避免 cell 边界处突然缺星。

万花筒结构主要在 `mainImage` 里完成。代码先对 x 做镜像，再用两个法线方向 `N(5/6*pi)`、`N(2/3*pi)` 做多次反射折叠，相当于把平面限制到一个三角 wedge 后重复反射。随后叠加 10 层 star layer，每层根据 depth 在大尺度和小尺度之间变化，并用 fade 控制远近层次。

音乐输入使用得很克制：`texture(iChannel0, vec2(0.25,0.)).rg` 只进入 hueShift，与随机数一起改变星点色相；几何折叠和层级运动仍靠 `iTime`。教学中应明确它是“音频调色/闪烁增强”，不是严格节拍同步或频谱几何驱动。

## 后续复查重点

- 标签建议：starfield、kaleidoscope、mirror folding、cell random、flare、music hue modulation。
- 前端索引要保留 `music` 输入，但说明无音乐时主体结构仍可见。
- 可与纯星空 shader 对比，强调折叠坐标先于星层采样会得到万花筒对称。

## 质量审计记录

审计结论：这篇应归入 music-modulated starfield kaleidoscope / mirror-folded coordinate system / cell-random flare layers。它真实采样 `music`，但音乐只调制星点色相，不驱动几何结构。

教学手册中建议先讲星层基础：`Star` 用 `0.02/d` 做星核，再用 `abs(uv.x*uv.y)` 构造十字 flare，并旋转 45 度叠第二组光芒；`StarLayer` 在当前 cell 和 8 邻域中放随机星点，避免 cell 边缘断层。随后讲万花筒坐标：先 `uv.x=abs(uv.x)`，再用两个法线方向做反射折叠，把平面限制到三角 wedge 并重复反射；最后用 10 层 scale/depth/fade 叠出星云纵深。

质量边界：源码未见明确许可证。前端应标 `music` 输入，但分类应写成“音频调色/闪烁增强”，不是节拍同步或频谱驱动；无音乐时主体几何和星层仍然可见。
