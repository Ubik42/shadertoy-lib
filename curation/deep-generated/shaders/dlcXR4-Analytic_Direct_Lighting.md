# Analytic Direct Lighting

```yaml
id: dlcXR4
name: Analytic Direct Lighting
author: fad
source_url: https://www.shadertoy.com/view/dlcXR4
local_folder: assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting
thumbnail: assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_analytic_2d_lighting
draft_source: curation/generated/shaders/dlcXR4-Analytic_Direct_Lighting.md
```

## 视觉判断

画面是 2D 房间/墙段中的解析直接光照示例：黑色墙线遮挡外部天空光和两段彩色发光线，墙后出现清晰的软阴影、半影和局部彩色照明。它更像 lighting 技术可视化，而不是完整场景。

原始标签包括：2d, lighting, shadows, area, penumbra, soft, analytic, direct。原始描述说明端点可拖动，并且不正确处理相交线段。

## 代码理解

这是 Common + Buffer A + Image 的交互式 2D 光照 shader。Common 定义 26 个点，也就是 13 条线段的端点，并提供从 Buffer A 读取点数据的函数。Buffer A 负责交互几何：首帧初始化所有端点；鼠标按下时查找距离鼠标最近的控制点并跟随拖动；第 25 个点还会随时间围绕第 24 个点做圆弧动画。

Image pass 在每个像素局部坐标下把所有端点转成相对向量，`sortAngles()` 对所有端点角度排序，把 0..2PI 切成若干角区间。每个区间取中间角，用 `findIndex()` 判断该方向首先命中的线段；如果没有命中线段，就对天空辐射做解析积分 `integrateSkyRadiance()`，否则对命中的 emissive line segment 做 `integrateRadiance()`。最终 `calculateFluence()` 累加整圈角域的可见辐射，输出 `1 - 1/(1+fluence)^3` 的显示映射，并用 SDF 把线段本体画在上层。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。

## 可复用技巧

- 2D 可见性可以转成角域分段问题，而不是每个方向大量采样。
- 发光线段、墙体线段和天空光可共用同一套 angular visibility。
- Buffer 存控制点状态，是实现 Shadertoy 拖拽编辑器的轻量方式。
- 用 SDF 叠加线段可视化，能同时展示几何和光照结果。

## 局限

- 作者明确说明不处理相交线段，几何拓扑复杂时结果会不正确。
- 该方法是 2D 解析模型，不能直接泛化成 3D 场景全局光照。
- 端点数量固定为 26，扩展更多线段需要改常量和初始化数据。

## 后续复查重点

- 做一张角域排序和首交线段判定示意图。
- 给前端预览加“拖动端点”的交互说明。
- 与 shadow casting、area light、visibility polygon 类条目交叉引用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dlcXR4-Analytic_Direct_Lighting.md`
- Local folder: `assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting`
- Thumbnail: `assets/love-top-1000/000132-dlcXR4-Analytic_Direct_Lighting/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“2D 角域可见性 / 解析直接光照”这一类。它不是 raymarch shadow，也不是采样式 soft shadow，而是把每个像素看到的世界转成一圈角度区间：端点排序后，每个角区间只需要判断中间方向首先命中哪条线段，再解析积分天空或发光线段。

### 源码确认

Image pass 中，所有线段端点先减去当前 `fragCoord`，转成以像素为原点的相对向量。`sortAngles` 把 13 条线段的 26 个端点角度插入排序。`calculateFluence` 遍历相邻角度组成的区间，对每个区间取中角调用 `findIndex`。`findIndex` 通过 2x2 矩阵求当前射线与每条线段的参数，选择最近首交线段。

如果某个角区间没有命中线段，就用 `integrateSkyRadiance` 对天空光和太阳方向函数做解析积分；如果命中的是发光线段，就用 `integrateRadiance` 按角宽乘 emissive color。最后颜色映射为 `1 - 1/(1+fluence)^3`，并用线段 SDF 把几何本体画在上层。Buffer A 负责端点初始化、鼠标拖拽和一个自动运动端点。

### 和相邻案例的区别

它和常见 2D shadow map 或多方向采样不同，不是“采很多 ray 求平均”，而是利用线段端点把可见性精确分段。它适合学习 area light 与 visibility polygon 的关系，但作者也说明不处理相交线段，所以拓扑复杂时不能直接当通用解。

### 学习建议

读它时先画一张“当前像素 -> 所有端点角度 -> 相邻角区间 -> 中角首交”的示意图，再看代码会清楚很多。复用时要把线段数量、相交线段处理、端点排序成本和交互状态管理一起考虑。

## 质量审计记录

审计结论：这是 2D 解析直接光照与角域可见性的高质量教学样本，应放在 material.normals-shadows-ao / 2d analytic visibility 节点。它不是采样式 soft shadow，而是把像素周围所有线段端点排序成角区间，再对每个区间解析积分天空光或发光线段。

教学拆解应以“当前像素为原点”重画流程：把 13 条线段的 26 个端点转成相对向量，`sortAngles()` 建立角度环；相邻角度中点调用 `findIndex()` 找首交线段；无首交时调用 `integrateSkyRadiance()`，命中 emissive segment 时调用 `integrateRadiance()`；Buffer A 保存端点状态并支持拖拽编辑。这个案例能把 visibility polygon、area light 和 penumbra 统一到一个可交互 2D 模型里。

质量边界：作者明确说明不处理相交线段，线段数量也是固定常量。手册中应强调它的优势是解析可见性思路清晰，扩展到复杂几何需要处理拓扑、排序成本和交互状态。
