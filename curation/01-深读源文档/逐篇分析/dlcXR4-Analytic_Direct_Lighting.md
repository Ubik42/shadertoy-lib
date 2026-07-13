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
```

## 简介

一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。

## 视觉理解

画面是 2D 房间/墙段中的解析直接光照示例：黑色墙线遮挡外部天空光和两段彩色发光线，墙后出现清晰的软阴影、半影和局部彩色照明。它更像 lighting 技术可视化，而不是完整场景。

原始标签包括：2d, lighting, shadows, area, penumbra, soft, analytic, direct。原始描述说明端点可拖动，并且不正确处理相交线段。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的交互式 2D 光照 shader。Common 定义 26 个点，也就是 13 条线段的端点，并提供从 Buffer A 读取点数据的函数。Buffer A 负责交互几何：首帧初始化所有端点；鼠标按下时查找距离鼠标最近的控制点并跟随拖动；第 25 个点还会随时间围绕第 24 个点做圆弧动画。

Image pass 在每个像素局部坐标下把所有端点转成相对向量，`sortAngles()` 对所有端点角度排序，把 0..2PI 切成若干角区间。每个区间取中间角，用 `findIndex()` 判断该方向首先命中的线段；如果没有命中线段，就对天空辐射做解析积分 `integrateSkyRadiance()`，否则对命中的 emissive line segment 做 `integrateRadiance()`。最终 `calculateFluence()` 累加整圈角域的可见辐射，输出 `1 - 1/(1+fluence)^3` 的显示映射，并用 SDF 把线段本体画在上层。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 做一张角域排序和首交线段判定示意图。
- 给前端预览加“拖动端点”的交互说明。
- 与 shadow casting、area light、visibility polygon 类条目交叉引用。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 5，定位：进阶样本。

学习说明：

一个 2D 解析直接光照和软阴影 demo。它把所有线段端点按角度排序，对每个角区间判断首个遮挡/发光线段，再解析积分天空光和 area line light，Buffer A 让线段端点可拖动。

学习要点：
- 这条是 2D 解析直接光照/角域可见性案例，不是采样式 soft shadow。
- 每个像素把所有线段端点转为相对向量并排序，整圈视野被切成端点之间的角区间。
- 每个角区间只取中角找首交线段，再解析积分天空光或 emissive line segment。
- 墙体、发光线段和天空光共享同一套 angular visibility，因此软阴影/半影来自可见角宽变化。
- Buffer A 保存端点位置并支持拖拽，让解析光照算法变成可交互教学工具。

练习方向：
- 第一阶段为一个像素画出所有端点角度排序图，标记相邻角区间、区间中角和端点对应的线段编号，先从几何图理解 angular visibility。
- 第二阶段实现射线与线段首交测试，并在每个角区间用中角判断可见对象；用颜色显示“看到天空、看到墙、看到发光线段”的区间分布。
- 第三阶段分别实现天空光积分和发光线段积分，对比单条 hard shadow ray、多方向采样 soft shadow 和解析角宽积分在半影边缘上的差异。
- 第四阶段把每个角区间的 radiance 贡献做成环形 histogram，可视化哪个方向贡献了光、哪个方向被墙遮挡。这个视图能把解析积分从黑盒变成可解释数据。
- 第五阶段用 Buffer A 保存 4 到 8 个可拖动端点，做最小 2D 灯光编辑器，重点练习初始化、自反馈保存、最近控制点选择和鼠标拖拽。
- 第六阶段移动发光线段和遮挡墙，记录半影如何随着可见角宽变化，而不是随着采样数变化。可交互端点能让解析光照变成教学工具。
- 第七阶段构造相交线段、重合端点、非常短线段和端点贴近像素的案例，验证作者提到的拓扑限制并写出失败边界，避免误当通用 2D GI。
- 第八阶段总结边界：优势是解析可见性思路清晰，扩展到复杂几何需要处理排序、拓扑、固定线段数量和交互状态。
- 第九阶段做复杂度表。统计线段数 N、端点排序成本、每像素首交查询次数和固定上限，说明解析法的成本如何随场景几何增长。
- 第十阶段做编辑器原型。用 Buffer A 的可拖端点保存一个小房间、一个灯条和两个遮挡墙，输出当前线段表和光照结果，形成可交互教学 demo。
- 第十一阶段和采样软阴影对照。固定同一场景，用 8/32/128 方向采样 soft shadow 与解析角域积分并排，比较噪声、半影稳定性和拓扑限制。

### 学习拆解与前端展示补充

- 增加 angular-visibility diagram。以当前像素为原点显示 26 个端点角度、排序顺序、相邻角区间、中角方向和对应线段编号。
- 做 first-hit segment debugger。展示中角 ray 与所有线段的 2x2 求交参数、最近首交、天空可见区间、墙体遮挡和 emissive line 命中。
- 建 radiance-integration panel。分别输出 `integrateSkyRadiance`、`integrateRadiance`、每个角区间贡献、环形 histogram、最终 fluence 和显示映射。
- 做 interactive-buffer editor view。显示 Buffer A 端点初始化、自反馈、最近控制点选择、鼠标拖拽、第 25 点自动动画和相交线段失败案例。
- 前端展示建议：提供 endpoint-angle sorter view、visibility interval ring、line-light/sky contribution toggles、fluence histogram、drag-control-point overlay、sampling-vs-analytic comparison、topology-limit warning 和“2D 解析角域直接光照非采样式 soft shadow/通用 3D GI”提示。

## 其他信息

### 可复用技巧

- 2D 可见性可以转成角域分段问题，而不是每个方向大量采样。
- 发光线段、墙体线段和天空光可共用同一套 angular visibility。
- Buffer 存控制点状态，是实现 Shadertoy 拖拽编辑器的轻量方式。
- 用 SDF 叠加线段可视化，能同时展示几何和光照结果。

### 局限

- 作者明确说明不处理相交线段，几何拓扑复杂时结果会不正确。
- 该方法是 2D 解析模型，不能直接泛化成 3D 场景全局光照。
- 端点数量固定为 26，扩展更多线段需要改常量和初始化数据。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D 角域可见性 / 解析直接光照”这一类。它不是 raymarch shadow，也不是采样式 soft shadow，而是把每个像素看到的世界转成一圈角度区间：端点排序后，每个角区间只需要判断中间方向首先命中哪条线段，再解析积分天空或发光线段。

### 源码确认

Image pass 中，所有线段端点先减去当前 `fragCoord`，转成以像素为原点的相对向量。`sortAngles` 把 13 条线段的 26 个端点角度插入排序。`calculateFluence` 遍历相邻角度组成的区间，对每个区间取中角调用 `findIndex`。`findIndex` 通过 2x2 矩阵求当前射线与每条线段的参数，选择最近首交线段。

如果某个角区间没有命中线段，就用 `integrateSkyRadiance` 对天空光和太阳方向函数做解析积分；如果命中的是发光线段，就用 `integrateRadiance` 按角宽乘 emissive color。最后颜色映射为 `1 - 1/(1+fluence)^3`，并用线段 SDF 把几何本体画在上层。Buffer A 负责端点初始化、鼠标拖拽和一个自动运动端点。

### 和相邻案例的区别

它和常见 2D shadow map 或多方向采样不同，不是“采很多 ray 求平均”，而是利用线段端点把可见性精确分段。它适合学习 area light 与 visibility polygon 的关系，但作者也说明不处理相交线段，所以拓扑复杂时不能直接当通用解。

### 学习建议

读它时先画一张“当前像素 -> 所有端点角度 -> 相邻角区间 -> 中角首交”的示意图，再看代码会清楚很多。复用时要把线段数量、相交线段处理、端点排序成本和交互状态管理一起考虑。

### 质量审计记录

审计结论：这是 2D 解析直接光照与角域可见性的高质量教学样本，应放在 material.normals-shadows-ao / 2d analytic visibility 节点。它不是采样式 soft shadow，而是把像素周围所有线段端点排序成角区间，再对每个区间解析积分天空光或发光线段。

教学拆解应以“当前像素为原点”重画流程：把 13 条线段的 26 个端点转成相对向量，`sortAngles()` 建立角度环；相邻角度中点调用 `findIndex()` 找首交线段；无首交时调用 `integrateSkyRadiance()`，命中 emissive segment 时调用 `integrateRadiance()`；Buffer A 保存端点状态并支持拖拽编辑。这个案例能把 visibility polygon、area light 和 penumbra 统一到一个可交互 2D 模型里。

质量边界：作者明确说明不处理相交线段，线段数量也是固定常量。手册中应强调它的优势是解析可见性思路清晰，扩展到复杂几何需要处理拓扑、排序成本和交互状态。
