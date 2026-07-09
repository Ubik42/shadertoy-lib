# Cross-Galactic Ocean

```yaml
id: 4l2XWh
name: Cross-Galactic Ocean
author: Klems
source_url: https://www.shadertoy.com/view/4l2XWh
local_folder: assets/love-top-1000/000153-4l2XWh-Cross-Galactic_Ocean
render_sample: artifacts/render-samples/4l2XWh-Cross-Galactic_Ocean.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是复古科幻海面：蓝色网格海浪一直延伸到地平线，远处有粉橙色条纹太阳和星空，整体像 80 年代 synthwave 海洋。

## 代码理解

Image pass 的海面来自“畸变网格的 Voronoi 图”。`grid` 对当前平面坐标周围 3x3 cell 找最近和次近中心，每个中心会随时间用 sin/noise 轻微漂移。`de` 把最近 cell 的距离变成波面高度，返回当前点到这个高度场的距离。

相机先构造一个低视角射线，并支持鼠标旋转。朝上射线直接走 `getBackgroundColor`，它由星空、扫描线、太阳盘和地平线混合构成。朝下射线先投影到 z=0 平面附近，减少 march 次数，再迭代 `de` 命中海面。

命中后 `getWaveColor` 用最近和次近 Voronoi 距离差表示“离 cell 边界多近”。边界附近更偏蓝白，远处逐步混入反射天空，并叠加屏幕空间扫描线，所以海面既像波浪也像发光网格。

Sound pass 分两层：`getWaveSound` 对白噪声做 41 点低通卷积，得到海浪噪声；`getSynth` 用简易音阶、分段包络和左右声道 panning 生成合成器底色。

## 重写简介

一个把 Voronoi cell 边界当成海面网格的复古海洋 shader。它用漂移网格构造高度场，用最近/次近距离差着色边缘，再用星空、太阳和低通白噪声补出完整音画氛围。

## 可复用技巧

- 最近点和次近点的距离差可以直接当 Voronoi 边缘强度。
- 从相机到 z=0 的预投影能减少低视角高度场 march 的空跑。
- 非物理海面可以用反射天空和扫描线提升“发光网格”风格。
- 海浪声可用白噪声加低通窗口快速近似。

## 局限

- 海浪是 Voronoi/网格造型，不是连续物理波谱。
- 法线由 cell 中心到当前点的关系近似，边界处风格化强于真实反射。
- Sound pass 与画面共享风格但没有严格按视觉波形同步。

## 二次复查记录

这篇应归到“风格化海面/复古网格空间”的路径，而不是物理海洋。它的海不是 Gerstner 波、FFT 波谱或真实水面散射，而是把会漂移的 Voronoi cell 边界变成发光网格，再通过低视角相机和星空太阳建立 synthwave 空间感。学习时要先接受它的目标是风格成立，不是水体物理正确。

核心技巧是最近/次近 Voronoi 距离的双重使用。`grid` 找到最近中心和次近中心，`de` 用最近距离生成高度场，`getWaveColor` 用两者的距离差强化 cell 边界。也就是说，几何和着色都来自同一套 cell 查询：高度决定 raymarch 命中，边界距离决定发光线条。这比单独贴一张网格纹理更统一，也更容易随时间漂移。

Sound pass 让它成为一个完整氛围 demo。海浪声来自白噪声低通卷积，合成器来自按时间分段的音阶和谐波叠加。它和画面没有严格物理同步，但在学习上很有用：同一个 shader 项目可以同时写视觉系统和音频系统，二者共享主题节奏，而不是只把声音当背景资源。

## 后续复查重点

- 和 Seascape/Malmousque 区分：一个讲风格化网格海，一个讲物理感海面近似。
- 补一个最近点/次近点 Voronoi 距离差如何变成网格线的示意。
- 在音频章节里记录 `getWaveSound` 的白噪声低通结构和 `getSynth` 的简易合成器结构。

## 质量审计记录

审计结论：这是风格化 Voronoi 网格海与 synthwave 音画氛围案例，源码没有明确统一许可证。它应与物理感海面案例分开，作为“非物理水体如何靠构图和边界发光成立”的样本。

教学拆解应从 Voronoi 最近点/次近点开始：最近点驱动高度场，次近距离差强化 cell 边界，低视角 raymarch 让网格边界延伸成海平面。背景太阳、星空、扫描线和反射天空共同服务于复古风格，而不是真实水面光学。

质量边界：海浪是 cell 边界造型，不是波谱；声音与画面主题一致但没有严格同步。手册中应把视觉和 Sound pass 都记录下来，作为“主题一致的音画 shader”案例。
