# Colored lines

```yaml
id: tsBSWD
name: Colored lines
author: hamtarodeluxe
source_url: https://www.shadertoy.com/view/tsBSWD
local_folder: assets/love-top-1000/000221-tsBSWD-Colored_lines
render_sample: artifacts/render-samples/tsBSWD-Colored_lines.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。

## 视觉理解

截图是黑底上的彩色线束，主体像一条被扭转的发光带，黄绿、橙红、紫粉平行线沿着空间弯曲。它不是普通 2D 线条后处理，而是把二维 IFS 距离场放进三维相机里做 raymarch，所以画面会有深度、遮挡和柔焦感。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 负责主体渲染。`sd2d` 对平面坐标反复做折叠、旋转、缩放和平移，`p.x < 0`、`p.y < 0`、`p.x - p.y < 0` 这些折叠分支同时累积 RGB 颜色计数，最后用 `length(p)-RADIUS` 得到距离。`map` 把三维点的 `xz` 输入这个 2D IFS，并用 `p.y` 作为时间/偏移参数，让图案沿高度方向变化。

主循环从绕 Y 轴旋转的相机出发做 sphere tracing，命中后按最近距离记录颜色，并用二次 march 做软阴影。Image pass 只采样 Buffer A，做一个二维卷积模糊，再用 buffer 的深度值混合清晰图和模糊图，形成 bloom 与景深。

### 教学拆解建议

- 教学书中与 Apollian with a twist 对照：2D 距离场可做平面发光，也可嵌入 3D raymarch。
- 可补 alpha 存深度后做 DOF 的简图。
- 前端标签建议补 2d-ifs-in-3d、fold-count-coloring、buffer-depth-dof、bloom-postprocess。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个把 2D IFS 折叠图案转成空间线束的 raymarch shader。它用折叠次数生成颜色，用距离场命中和软阴影塑造体积感，再在 image pass 中通过模糊和深度混合做出发光与景深。

学习要点：
- `sd2d` 的 2D IFS 折叠不只生成平面图案，`map(vec3)` 把三维 `p.xz` 送入它，`p.y` 作为相位偏移，让图案沿空间变化。
- x/y/diagonal 三类折叠分支同时累积 RGB 计数，颜色来自“经历过哪些折叠”，比外部调色板更贴合几何结构。
- 最终距离按 `pow(SCALE,-i)` 还原缩放层级，是 IFS 距离估计中容易被忽略的关键。
- Buffer A 做 raymarch、软阴影和颜色输出，并把 ray distance 存到 alpha，为 Image pass 的景深窗口提供数据。
- Image pass 的 13x13 blur、depth smoothstep 和 bloom 展示了“少量 buffer 数据 + 后期”如何把线束变成发光空间图像。

练习方向：
- 先单独实现 `sd2d`：做 x/y/diagonal 折叠、旋转、缩放和平移，并输出距离值和 RGB 折叠计数颜色；颜色来自经历过哪些折叠。
- 把 2D 距离场嵌入 3D：用 `p.xz` 采样，`p.y` 驱动时间/相位，完成一个空间线束 raymarch；先显示灰色线束，再接折叠计数颜色。
- 在 IFS 距离估计中保留 `pow(SCALE,-i)` 缩放还原，对比有无还原时距离场稳定性和线宽变化；这是很多折叠距离场容易漏掉的细节。
- 在 raymarch 中加入软阴影和命中距离记录，把 Buffer A 输出设计为 `rgb=color, a=rayDistance`，为后期准备深度信息。
- 在 Image pass 做 13x13 或更小核模糊，用 alpha 深度 smoothstep 做清晰窗口，再叠加 bloom；把几何输出和摄影化输出分成两层。
- 关闭/开启 bloom、景深和软阴影，对比“几何线束”“发光线束”和“摄影感空间线束”的差异。
- 与纯 2D IFS 图案做对照：同一个折叠距离场嵌进 3D 后，深度、阴影和 DOF 会改变读感。
- 文档中标注它是多 pass buffer shader，源码许可未明；学习重点是 2D IFS embedded in 3D 与深度后期配合。
- 做折叠路径调试：选几个像素或采样点，记录每轮 x/y/diagonal 折叠是否触发、当前 scale、距离估计和 RGB 计数。IFS 线束的颜色不是随便调出来的，而是折叠历史的可视化。
- 做 DOF 焦点曲线：把 alpha 中的 ray distance 映射成灰度，再显示 near/far smoothstep 形成的清晰窗口。这样能说明 Image pass 为什么知道哪里该模糊，哪里该保留锐利线条。
- 抽成多 pass 教学模板：Buffer 输出颜色和深度，Image 负责 blur、depth mix、bloom、tonemap。后续很多 shader 都可以沿这个模板把几何渲染和摄影化后期分离。

## 其他信息

### 可复用技巧

- 2D IFS 不一定只当平面图案，可以作为三维距离场的一层切片来 march。
- 折叠分支计数可以直接变成结构颜色，比外部调色板更贴合形体。
- 在 buffer alpha 里保存 ray distance，后处理就能做轻量景深。

### 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 静帧已经能看出结构，但动画里折叠旋转和景深变化更关键。

### 二次复查记录

Colored lines 是“2D IFS 距离场切片放进 3D raymarch，再用后期做 bloom/DOF”的清晰案例。它适合教学一个很实用的思路：复杂空间线束不一定要先设计 3D 函数，可以从 2D 折叠图案出发，把第三维当作时间/偏移参数，让图案沿空间变化。

Buffer A 的 `sd2d(vec2 p,float o)` 是核心。它先用 `time=.2*o+.6*iTime`，因此三维点的 `p.y` 会改变局部 2D 图案的相位；然后循环 `NIFS=6` 次做三种折叠：`p.x<0` 翻 x 并累积 red，`p.y<0` 翻 y 并累积 green，`p.x-p.y<0` 交换 xy 并累积 blue。每轮还旋转、缩放 `SCALE=2.3`、平移 `TRANSLATE=3.5`。折叠次数自然变成颜色统计，几何和调色绑定得很紧。

距离值 `d=0.425*(length(p)-RADIUS)*pow(SCALE,-i)/s` 是把最终 IFS 点到半径的距离按缩放层级还原，`map(vec3 p)` 只把三维 `p.xz` 交给这个 2D 距离函数。Buffer A 做 AA=2 的 raymarch，记录最近距离点、颜色、软阴影，并把最终 ray distance 存在 alpha `fragColor=vec4(col,t)`。

Image pass 只做后期：一个 13x13 权重 blur 得到 `blr`，用 alpha 深度 `buf.w` 通过 `smoothstep(0,near)*smoothstep(far,mid)` 计算清晰区间，再在模糊图和原图之间混合，最后加 `0.5*blr` 作为 bloom。独特亮点是它用很少的 buffer 数据实现“发光线束 + 景深”，非常适合作为前端预览多 pass 示例。

### 质量审计记录

审计结论：这篇应归入 2D IFS embedded in 3D / fold-count coloring / buffer DOF postprocess。它不是平面线条后处理，而是把二维折叠距离场作为三维空间切片来 raymarch。

教学手册中建议突出两个技巧：`sd2d(vec2 p,float o)` 循环 `NIFS=6` 次做 x/y/diagonal 折叠，并把触发折叠的次数累积到 RGB，几何和颜色天然绑定；`map(vec3 p)` 只把 `p.xz` 送进这个 2D 距离函数，`p.y` 作为相位 offset，让图案沿空间变化。Buffer A 把 ray distance 写到 alpha，Image pass 再用 13x13 blur 和 `smoothstep` 深度窗口做 DOF/bloom。

质量边界：源码未见明确许可证。前端应把它标为多 pass buffer shader，并在教学书中和“纯平面距离场发光图案”区分开。
