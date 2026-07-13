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

## 简介

一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。

## 视觉理解

截图是紫蓝色星空万花筒，中轴左右对称，中心有暗三角形/隧道感，两侧布满红蓝星点和紫色 flare。左下角显示 `image:music`，真实动画会受音乐采样影响。

画面很像 The Art of Code 风格的星层教程：多层星点、旋转、镜像和 hue shift。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 music。`Star` 画带十字 flare 的星点，`Hash21` 给 cell 随机，`StarLayer` 在当前格子和邻域格子中放置随机星，按 `size`、`flare` 和音频采样调整色相。

`mainImage` 对 UV 做 kaleidoscope/镜像折叠、多次旋转，并叠加 5 个 star layer。`texture(iChannel0, vec2(0.25,0.))` 读取音乐通道影响 hue shift，使星空随音频闪烁/变色。

### 教学拆解建议

- 标签建议：starfield、kaleidoscope、mirror folding、cell random、flare、music hue modulation。
- 前端索引要保留 `music` 输入，但说明无音乐时主体结构仍可见。
- 可与纯星空 shader 对比，强调折叠坐标先于星层采样会得到万花筒对称。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：星空、星云、行星与宇宙尺度、空间重复、镜像、折叠与分形距离估计。难度 3，定位：核心样本。

学习说明：

一个音乐驱动的星空万花筒。它用网格随机星点和 flare 函数生成 star layer，再对坐标做镜像折叠、旋转和多层缩放，叠加成紫蓝色对称星云图案。

学习要点：
- `Star + StarLayer + Hash21` 是构建程序星空的基础三件套：星核、十字 flare、cell 随机和邻域补点缺一不可。
- 万花筒效果通常先做坐标折叠，再叠多层星点；折叠坐标会把普通星层变成对称图案。
- 音频输入可只控制 hue/亮度，保持无音频时结构仍然可见；本例不是严格节拍同步几何。
- 多层 `scale + depth + fade` 能让平面星点产生深度感，也让中心暗三角/隧道感更明显。

练习方向：
- 先写 `Star` 函数：距离反比星核加两组旋转 45 度的十字 flare，并分别调试星核半径、flare 强度和抗锯齿。星核负责亮点，flare 负责摄影式星芒；如果只保留星核，画面会像普通粒子点阵，缺少万花筒星云的闪耀层次。
- 写 `StarLayer`：当前 cell 和 8 邻域都放随机星，输出 cell id 和随机点位，确认格子边界不会突然缺星。只采当前 cell 会在 cell 边界丢失邻近星点，导致移动或缩放时出现硬切；邻域补点是程序星空、Voronoi 和粒子格子里非常通用的稳定性技巧。
- 在主坐标上做镜像和两组法线反射折叠，把平面限制到三角 wedge。练习时显示折叠前后的 uv 网格，理解万花筒不是后期复制图像，而是先改变采样坐标，再在折叠后的坐标里生成星层。这样星点、flare 和深度层都会天然具有对称结构。
- 叠 5 到 10 层不同 scale、depth、fade 的星层，先不接音乐，调出中心暗三角和远近层次。多层缩放让平面星点产生近大远小的伪深度，fade 用于隐藏层切换和中心过曝。这个阶段要保留无音乐版本，证明主体结构不依赖音频。
- 最后用 music 或 synthetic audio 只调 hue、亮度或闪烁强度，并保留无音乐截图。音频在这里是调色和能量增强，不是几何驱动；本地 viewer 没有真实音乐纹理时，可以用合成低频值替代，但分类应写为 music-modulated starfield kaleidoscope，而不是频谱可视化核心样本。
- 增加坐标折叠网格视图。折叠前 uv、x 镜像后 uv、两组法线反射后的 wedge uv 三栏并排，说明万花筒来自采样坐标而不是屏幕后处理复制。
- 做星层邻域诊断。当前 cell、8 邻域候选星、随机 size、flare、颜色和最终通过阈值的星点同屏显示，帮助学习网格随机星空的边界稳定性。
- 建 depth/fade 层级面板。10 层星层分别显示 scale、depth、fade、旋转角和亮度贡献，解释中心隧道感如何由平面层叠出来。
- 做 music fallback A/B。真实 music 纹理、合成低频、固定值三版并排，标明音频只改变 hue/闪烁，不应影响主体几何可读性。
- 前端展示建议：提供 kaleidoscope UV debugger、star cell inspector、layer stack viewer、music modulation compare 和“音频调色非几何驱动”提示。

## 其他信息

### 可复用技巧

- `Star + StarLayer + Hash21` 是构建程序星空的基础三件套。
- 万花筒效果通常先做坐标折叠，再叠多层星点。
- 音频输入可只控制 hue/亮度，保持无音频时结构仍然可见。
- 多层 `scale + fade` 能让平面星点产生深度感。

### 局限

- 截图只能验证视觉结构，不能验证音乐驱动的时间响应。
- 画面依赖高密度点状细节，压缩后容易损失星点层次。
- 作为教程派生条目，知识库应保留原始学习来源提示。

### 二次复查记录

这条应归入“程序星层与万花筒折叠”章节。`Star` 用 `0.02/d` 做星核，再用 `abs(uv.x*uv.y)` 构造十字 flare，并旋转 45 度叠第二组射线。`StarLayer` 在当前 cell 和 8 个邻近 cell 中放置随机星点，避免 cell 边界处突然缺星。

万花筒结构主要在 `mainImage` 里完成。代码先对 x 做镜像，再用两个法线方向 `N(5/6*pi)`、`N(2/3*pi)` 做多次反射折叠，相当于把平面限制到一个三角 wedge 后重复反射。随后叠加 10 层 star layer，每层根据 depth 在大尺度和小尺度之间变化，并用 fade 控制远近层次。

音乐输入使用得很克制：`texture(iChannel0, vec2(0.25,0.)).rg` 只进入 hueShift，与随机数一起改变星点色相；几何折叠和层级运动仍靠 `iTime`。教学中应明确它是“音频调色/闪烁增强”，不是严格节拍同步或频谱几何驱动。

### 质量审计记录

审计结论：这篇应归入 music-modulated starfield kaleidoscope / mirror-folded coordinate system / cell-random flare layers。它真实采样 `music`，但音乐只调制星点色相，不驱动几何结构。

教学手册中建议先讲星层基础：`Star` 用 `0.02/d` 做星核，再用 `abs(uv.x*uv.y)` 构造十字 flare，并旋转 45 度叠第二组光芒；`StarLayer` 在当前 cell 和 8 邻域中放随机星点，避免 cell 边缘断层。随后讲万花筒坐标：先 `uv.x=abs(uv.x)`，再用两个法线方向做反射折叠，把平面限制到三角 wedge 并重复反射；最后用 10 层 scale/depth/fade 叠出星云纵深。

质量边界：源码未见明确许可证。前端应标 `music` 输入，但分类应写成“音频调色/闪烁增强”，不是节拍同步或频谱驱动；无音乐时主体几何和星层仍然可见。
