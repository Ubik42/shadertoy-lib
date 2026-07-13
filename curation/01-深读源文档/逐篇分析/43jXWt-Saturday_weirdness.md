# Saturday weirdness

```yaml
id: 43jXWt
name: Saturday weirdness
author: mrange
source_url: https://www.shadertoy.com/view/43jXWt
local_folder: assets/love-top-1000/000175-43jXWt-Saturday_weirdness
render_sample: artifacts/render-samples/43jXWt-Saturday_weirdness.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简的旋转 superquadric raymarch 练习。Buffer A 渲染一个圆角立方体及其反射光，Image pass 再套 FXAA，让几何很简单的场景看起来像发光玻璃块。

## 视觉理解

截图是黑底中的一个圆角方块/超椭球体，表面有蓝紫和粉色高光，像透明塑料或霓虹玻璃。背景很简洁，重点放在旋转体的反射、边缘渐变和抗锯齿后的光滑轮廓。

## 代码理解与教学拆解

### 当前代码阅读

三 pass：Common 提供时间、分辨率和旋转宏；Buffer A 渲染主体；Image 对 Buffer A 做 FXAA。主体 SDF 是 `sphere4`，先 `p *= p` 再 `pow(dot(p,p), 0.25) - r`，本质上是 superquadric / rounded cube。`g_rot` 每帧由两组正弦向量构造，给物体一个不断变化的 3D 旋转。

`rayMarch` 最多 80 步，并带 `BACKSTEP`：如果没正式命中，会回退到距离最小的位置，保证轮廓仍有可用法线。`render0` 负责背景平面、顶部盒光和两个点光，`render1` 命中物体后计算法线、反射方向、Fresnel、两盏彩色灯和纹理驱动的内部色带。最终 Image pass 使用 XorDev FXAA，按 luma 梯度沿边缘方向混合，减少 superquadric 边缘锯齿。

### 教学拆解建议

- 标签建议：superquadric、SDF 单体、BACKSTEP、环境反射、ACES tone mapping、FXAA。
- 手册中应把 `sphere4` 和普通 sphere/box SDF 放在同页对比。
- 可作为后处理章节的 FXAA 示例，同时链接到材质章节的 Fresnel/反射案例。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：案例样本。

学习说明：

一个极简的旋转 superquadric raymarch 练习。Buffer A 渲染一个圆角立方体及其反射光，Image pass 再套 FXAA，让几何很简单的场景看起来像发光玻璃块。

学习要点：
- pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。
- raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。
- 把背景光场拆成 render0，物体反射直接复用背景函数，结构很干净。
- 对高反差 SDF 边缘，单独 Image pass 做 FXAA 比在主体 pass 里堆采样更清楚。

练习方向：
- 第一阶段比较基础形体。把 sphere、rounded box 和 `sphere4` 超二次体放到同一屏三栏，在相同半径、相同镜头下比较轮廓、法线过渡和高光形状。
- 第二阶段实现旋转超二次体。写 `sphere4 = pow(dot(p*p,p*p),0.25)-r`，再加入时间驱动旋转矩阵；用法线伪彩色检查旋转是否只影响物体局部空间。
- 第三阶段测试距离连续性。调半径、旋转速度和步进阈值，观察超二次体在边缘处是否出现抖动、穿透或高光断裂。
- 第四阶段实现 `BACKSTEP` fallback。每步记录最小距离位置，未命中时回退到该点作为轮廓 fallback；用开关对比严格未命中、fallback 轮廓和过度 fallback 的伪命中问题。
- 第五阶段复用环境函数。把背景平面、盒形顶光和彩色点光封装进 `render0`，命中物体后用反射方向再次调用它，练习“环境函数同时服务背景和反射材质”的结构。
- 第六阶段拆后处理。主体 pass 只输出未抗锯齿画面，Image pass 再实现 FXAA；对比无 AA、全屏超采样和 FXAA 三种方式在高反差 superquadric 边缘上的效果与成本。
- 第七阶段写许可来源。保留 CC0 描述与内部第三方片段来源说明，避免把整体描述许可和 FXAA/ACES 等代码片段许可混为一谈。
- 做 SDF 对照卡：sphere、box、rounded box、`sphere4` 四种形体分别显示距离场截面、法线伪彩和高光。superquadric 的价值要通过“介于球和方块之间”讲清楚。
- 建立 BACKSTEP 失败表：真正命中、未命中但 fallback 成功、fallback 造成伪命中、最小距离点在背面四种情况截图。它是视觉修补技巧，不是严格求交。
- 拆反射输入：直接背景、反射方向采样背景、Fresnel 权重、彩色灯和纹理色带分开显示。这个案例的玻璃感来自多层合成，而不是几何复杂度。
- 输出 FXAA 调试图：luma 梯度、边缘方向、采样点和混合结果四张图。后处理教学不能只给“开/关”对比，要解释边缘如何被检测。
- 前端学习页建议用“单体几何 -> 反射材质 -> FXAA”三段式展示，适合说明一个简单 SDF 如何通过渲染结构变成精致样张。

- 增加 superquadric 对照卡。显示 sphere、box、rounded box、`sphere4` 的距离截面、法线伪彩、高光形状和旋转后轮廓。
- 做 BACKSTEP 诊断面板。记录每步最小距离点、严格命中、未命中 fallback、伪命中和背面最小点四类情况，说明它是视觉轮廓修补。
- 建环境反射拆层。分别显示 `render0` 背景、反射方向采样背景、Fresnel 权重、彩色灯、纹理色带和 `render1` 合成结果。
- 做 FXAA 调试图。输出 luma 梯度、边缘方向、采样点、混合权重、无 AA/FXAA/超采样对照，把后处理与主体 pass 分清。
- 前端展示建议：提供 sphere4 shape comparison、BACKSTEP fallback debugger、environment-reflection layer view、FXAA edge visualizer、license-fragment note 和“单体 SDF 经材质/后处理变精致”提示。

## 其他信息

### 可复用技巧

- `pow(dot(p*p,p*p), 0.25)` 是快速得到圆角方块感的超二次体写法。
- raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。
- 把背景光场拆成 `render0`，物体反射直接复用背景函数，结构很干净。
- 对高反差 SDF 边缘，单独 Image pass 做 FXAA 比在主体 pass 里堆采样更清楚。

### 局限

- 几何只有一个超二次体，知识点集中但场景扩展性有限。
- 视觉依赖黑底和高饱和灯光，换环境后材质可信度需要重调。
- FXAA 是后处理近似，不能替代真实多采样对细线结构的稳定性。

### 二次复查记录

这条应放进“单体 SDF、反射环境与 FXAA”章节。主体几何只有 `sphere4`：先 `p *= p`，再用 `pow(dot(p,p), 0.25)-r` 得到介于球和圆角方块之间的 superquadric。`g_rot` 由两组随时间变化的方向向量构造旋转矩阵，让一个简单形体保持足够动态。

`BACKSTEP` 是很实用的细节。raymarch 如果 80 步内没有正式命中，会保存距离最小的位置并回退到那里，这样高反差背景上的轮廓不会直接断掉。这个技巧适合抽象展示物体或近似距离场，但需要说明它是视觉 fallback，不代表几何命中真的准确。

材质结构很干净：`render0` 渲背景平面、盒形顶光和点光，`render1` 命中物体后用反射方向再次调用 `render0` 获取环境反射，再叠 Fresnel、两个彩色灯和纹理色带。Image pass 的 FXAA 用中心和四角 luma 估边缘方向，再沿边缘混合采样。它适合教“简单几何如何靠环境函数、反射和后处理变精致”。

### 质量审计记录

审计结论：这条适合放在“SDF 单体如何做得精致”的教学位置。几何并不复杂，主体就是 `sphere4` 超二次体；真正的学习价值来自三个工程层：旋转矩阵让单体持续变化，`render0/render1` 把环境函数复用于反射，Image pass 用 FXAA 把高对比轮廓磨平。

教学顺序建议从 `sphere4` 开始，把它和 sphere、box、rounded box 对照。然后讲 `BACKSTEP`：raymarch 未正式命中时保存最小距离位置作为视觉 fallback，这对抽象物体的轮廓展示有用，但它不是严格几何求交。第三步再讲材质，`render1` 通过反射方向调用 `render0`，再叠 Fresnel、彩色灯和纹理色带，展示“环境函数也是可复用材质输入”。

后处理部分应作为单独小节。FXAA pass 读取 Buffer A，用中心和四角 luma 估计边缘方向，沿边缘混合采样。它适合说明为什么很多 ShaderToy 会把主渲染和显示 pass 拆开：主体代码保持清楚，边缘修正留给最后一层。

复用边界：描述中标注 CC0，但源码里引用了 WTFPL、MIT 和未明确许可的 ACES/FXAA 片段。知识库可以把整体作为可学习案例，同时在源码入口旁保留第三方片段来源，避免把“shader 描述许可”和“内部代码片段许可”混为一谈。
